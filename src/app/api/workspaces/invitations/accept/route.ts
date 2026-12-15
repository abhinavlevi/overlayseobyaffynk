import { NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseAdminClient, isSupabaseAdminConfigured } from '@/lib/supabase/admin';
import { ACTIVE_WORKSPACE_COOKIE } from '@/lib/supabase/workspace';
import { recordWorkspaceActivity } from '@/lib/saas/auditLog';

export async function POST(req: Request) {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user || !user.email) {
      return NextResponse.json({ ok: false, error: 'Sign in with your invited email to accept.' }, { status: 401 });
    }

    const body = await req.json();
    const rawToken = String(body?.token || '').trim();
    if (!rawToken) {
      return NextResponse.json({ ok: false, error: 'Invitation token is required.' }, { status: 400 });
    }

    if (!isSupabaseAdminConfigured()) {
      return NextResponse.json({ ok: false, error: 'Invitation service is unavailable.' }, { status: 503 });
    }

    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    const admin = createSupabaseAdminClient();

    const { data: inv } = await admin
      .from('workspace_invitations')
      .select('*')
      .eq('token_hash', tokenHash)
      .maybeSingle();

    if (!inv) {
      return NextResponse.json({ ok: false, error: 'Invitation not found or invalid.' }, { status: 404 });
    }
    if (inv.status !== 'pending') {
      return NextResponse.json({ ok: false, error: `Invitation is already ${inv.status}.` }, { status: 409 });
    }
    if (new Date(inv.expires_at).getTime() < Date.now()) {
      await admin.from('workspace_invitations').update({ status: 'expired' }).eq('id', inv.id);
      return NextResponse.json({ ok: false, error: 'This invitation has expired.' }, { status: 410 });
    }
    if (String(inv.email).toLowerCase() !== user.email.toLowerCase()) {
      return NextResponse.json(
        { ok: false, error: `This invitation is bound to ${inv.email}. Sign in with that email address.` },
        { status: 403 }
      );
    }

    await admin.from('workspace_members').upsert(
      {
        workspace_id: inv.workspace_id,
        user_id: user.id,
        role: inv.role,
        status: 'active',
        custom_permissions: inv.custom_permissions || {},
      },
      { onConflict: 'workspace_id,user_id' }
    );

    await admin
      .from('workspace_invitations')
      .update({
        status: 'accepted',
        accepted_at: new Date().toISOString(),
        accepted_by: user.id,
      })
      .eq('id', inv.id);

    await recordWorkspaceActivity({
      workspaceId: inv.workspace_id,
      actorUserId: user.id,
      eventType: 'invitation.accepted',
      summary: `${user.email} accepted invitation as ${inv.role}`,
    });

    const res = NextResponse.json({ ok: true, workspaceId: inv.workspace_id, role: inv.role });
    res.cookies.set(ACTIVE_WORKSPACE_COOKIE, inv.workspace_id, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });
    return res;
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Failed to accept invitation' },
      { status: 500 }
    );
  }
}

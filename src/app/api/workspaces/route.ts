import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { ACTIVE_WORKSPACE_COOKIE, getActiveWorkspace } from '@/lib/supabase/workspace';
import { checkRateLimit, getClientScopeKey } from '@/lib/security/rateLimit';
import { checkCanCreateWorkspace, checkEntitlement } from '@/lib/saas/entitlements';
import { assertWorkspacePermission } from '@/lib/saas/rbac';

export async function GET() {
  try {
    const ctx = await getActiveWorkspace();
    if (!ctx) {
      return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
    }

    const supabase = await createSupabaseServerClient();
    const [{ data: memberships }, { data: websites }, workspaceEntitlement, aiEntitlement, memberEntitlement] =
      await Promise.all([
        supabase
          .from('workspace_members')
          .select(
            'workspace_id, role, workspaces(id, name, slug, primary_root_domain, basic_onboarding_completed, created_at)'
          )
          .eq('user_id', ctx.userId)
          .order('created_at', { ascending: true }),
        supabase
          .from('websites')
          .select('id, domain, root_domain, root_url, name, verified, onboarding_completed, last_crawled_at')
          .eq('workspace_id', ctx.workspaceId)
          .order('updated_at', { ascending: false }),
        checkCanCreateWorkspace(ctx.userId),
        checkEntitlement(ctx.workspaceId, 'ai_requests'),
        checkEntitlement(ctx.workspaceId, 'members'),
      ]);

    return NextResponse.json({
      ok: true,
      activeWorkspaceId: ctx.workspaceId,
      activeRole: ctx.role,
      workspaces: (memberships || []).map((m: Record<string, unknown>) => {
        const ws = Array.isArray(m.workspaces) ? m.workspaces[0] : m.workspaces;
        return {
          id: m.workspace_id,
          role: m.role,
          ...(typeof ws === 'object' && ws ? ws : {}),
        };
      }),
      websites: websites || [],
      entitlements: {
        workspaces: workspaceEntitlement,
        aiRequests: aiEntitlement,
        members: memberEntitlement,
      },
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Failed to load workspaces' },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const ctx = await getActiveWorkspace();
    if (!ctx) {
      return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
    }

    const rl = await checkRateLimit({
      scopeKey: getClientScopeKey(req, ctx.userId),
      endpoint: '/api/workspaces',
      limit: 15,
      windowSeconds: 60,
    });
    if (!rl.allowed) {
      return NextResponse.json({ ok: false, error: 'Too many workspace requests.' }, { status: 429 });
    }

    // Enforce subscription workspace allowance server-side
    const entitlement = await checkCanCreateWorkspace(ctx.userId);
    if (!entitlement.allowed) {
      return NextResponse.json(
        {
          ok: false,
          code: 'WORKSPACE_LIMIT_REACHED',
          error: entitlement.reason,
          entitlement,
        },
        { status: 403 }
      );
    }

    const body = await req.json();
    const name = String(body?.name || '').trim().slice(0, 60);
    if (!name || name.length < 2) {
      return NextResponse.json({ ok: false, error: 'Workspace name must be at least 2 characters.' }, { status: 400 });
    }

    const slug = `${
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'ws'
    }-${Date.now().toString(36)}`;
    const supabase = await createSupabaseServerClient();

    const { data: ws, error: wsErr } = await supabase
      .from('workspaces')
      .insert({ name, slug, owner_id: ctx.userId, basic_onboarding_completed: false })
      .select('id, name, slug')
      .single();

    if (wsErr) throw wsErr;

    const { error: memErr } = await supabase
      .from('workspace_members')
      .insert({ workspace_id: ws.id, user_id: ctx.userId, role: 'owner' });

    if (memErr) throw memErr;

    await supabase
      .from('subscriptions')
      .upsert({ workspace_id: ws.id, plan_id: 'free', status: 'active' }, { onConflict: 'workspace_id' });

    const res = NextResponse.json({ ok: true, workspace: ws });
    res.cookies.set(ACTIVE_WORKSPACE_COOKIE, ws.id, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });
    return res;
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Failed to create workspace' },
      { status: 500 }
    );
  }
}

export async function PUT(req: Request) {
  try {
    const ctx = await getActiveWorkspace();
    if (!ctx) {
      return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const targetWorkspaceId = String(body?.workspaceId || '').trim();
    if (!targetWorkspaceId) {
      return NextResponse.json({ ok: false, error: 'workspaceId is required.' }, { status: 400 });
    }

    const supabase = await createSupabaseServerClient();
    const { data: membership } = await supabase
      .from('workspace_members')
      .select('workspace_id, role')
      .eq('workspace_id', targetWorkspaceId)
      .eq('user_id', ctx.userId)
      .maybeSingle();

    if (!membership) {
      return NextResponse.json(
        { ok: false, error: 'Forbidden: you are not a member of that workspace.' },
        { status: 403 }
      );
    }

    await supabase
      .from('user_preferences')
      .upsert(
        { user_id: ctx.userId, active_workspace_id: targetWorkspaceId },
        { onConflict: 'user_id' }
      );

    const res = NextResponse.json({
      ok: true,
      activeWorkspaceId: targetWorkspaceId,
      role: membership.role,
    });
    res.cookies.set(ACTIVE_WORKSPACE_COOKIE, targetWorkspaceId, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });
    return res;
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Failed to switch workspace' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const ctx = await getActiveWorkspace();
    if (!ctx) {
      return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const workspaceId = String(body?.workspaceId || ctx.workspaceId);
    const name = String(body?.name || '').trim().slice(0, 60);
    if (!name) {
      return NextResponse.json({ ok: false, error: 'Workspace name is required.' }, { status: 400 });
    }

    const supabase = await createSupabaseServerClient();
    const { data: member } = await supabase
      .from('workspace_members')
      .select('role')
      .eq('workspace_id', workspaceId)
      .eq('user_id', ctx.userId)
      .maybeSingle();

    const perm = assertWorkspacePermission(member?.role, 'members:manage');
    if (!perm.allowed) {
      return NextResponse.json({ ok: false, error: perm.reason }, { status: 403 });
    }

    const { error } = await supabase.from('workspaces').update({ name }).eq('id', workspaceId);
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Failed to rename workspace' },
      { status: 500 }
    );
  }
}

import { NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { getActiveWorkspace } from '@/lib/supabase/workspace';
import { evaluateWorkspacePolicy, OWNER_SAFEGUARD_PERMISSIONS, type WorkspacePermission } from '@/lib/saas/rbac';
import { checkEntitlement } from '@/lib/saas/entitlements';
import { recordWorkspaceActivity } from '@/lib/saas/auditLog';

export async function GET() {
  try {
    const ctx = await getActiveWorkspace();
    if (!ctx) {
      return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
    }

    const readPolicy = evaluateWorkspacePolicy({
      role: ctx.role,
      membershipStatus: ctx.membershipStatus,
      customPermissions: ctx.customPermissions,
      permission: 'workspace:read',
    });
    if (!readPolicy.allowed) {
      return NextResponse.json({ ok: false, error: readPolicy.reason }, { status: 403 });
    }

    const supabase = await createSupabaseServerClient();
    const canManage = evaluateWorkspacePolicy({
      role: ctx.role,
      membershipStatus: ctx.membershipStatus,
      customPermissions: ctx.customPermissions,
      permission: 'members:manage',
    }).allowed;

    const [{ data: members }, { data: invitations }, seatEntitlement] = await Promise.all([
      supabase
        .from('workspace_members')
        .select('user_id, role, status, custom_permissions, last_active_at, created_at, profiles(email, full_name, avatar_url)')
        .eq('workspace_id', ctx.workspaceId)
        .order('created_at', { ascending: true }),
      canManage
        ? supabase
            .from('workspace_invitations')
            .select('id, email, role, status, expires_at, created_at')
            .eq('workspace_id', ctx.workspaceId)
            .order('created_at', { ascending: false })
        : Promise.resolve({ data: [] }),
      checkEntitlement(ctx.workspaceId, 'members'),
    ]);

    return NextResponse.json({
      ok: true,
      members: members || [],
      invitations: invitations || [],
      seatEntitlement,
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Failed to load workspace members' },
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

    const policy = evaluateWorkspacePolicy({
      role: ctx.role,
      membershipStatus: ctx.membershipStatus,
      customPermissions: ctx.customPermissions,
      permission: 'members:manage',
    });
    if (!policy.allowed) {
      return NextResponse.json({ ok: false, error: policy.reason }, { status: 403 });
    }

    const seatEntitlement = await checkEntitlement(ctx.workspaceId, 'members');
    if (!seatEntitlement.allowed) {
      return NextResponse.json(
        { ok: false, code: 'SEAT_LIMIT_REACHED', error: seatEntitlement.reason, entitlement: seatEntitlement },
        { status: 403 }
      );
    }

    const body = await req.json();
    const email = String(body?.email || '').trim().toLowerCase();
    const role = String(body?.role || 'editor').toLowerCase();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ ok: false, error: 'Enter a valid email address.' }, { status: 400 });
    }
    if (!['admin', 'editor', 'viewer'].includes(role)) {
      return NextResponse.json({ ok: false, error: 'Invalid invitation role.' }, { status: 400 });
    }
    if (role === 'admin' && ctx.role !== 'owner') {
      return NextResponse.json(
        { ok: false, error: 'Only the workspace owner can invite Admins.' },
        { status: 403 }
      );
    }

    const supabase = await createSupabaseServerClient();
    const { data: existingInv } = await supabase
      .from('workspace_invitations')
      .select('id')
      .eq('workspace_id', ctx.workspaceId)
      .ilike('email', email)
      .eq('status', 'pending')
      .maybeSingle();

    if (existingInv?.id) {
      return NextResponse.json(
        { ok: false, error: `A pending invitation already exists for ${email}.` },
        { status: 409 }
      );
    }

    const rawToken = crypto.randomBytes(24).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

    const { data: invitation, error } = await supabase
      .from('workspace_invitations')
      .insert({
        workspace_id: ctx.workspaceId,
        email,
        role,
        token_hash: tokenHash,
        status: 'pending',
        invited_by: ctx.userId,
        expires_at: expiresAt,
      })
      .select('id, email, role, status, expires_at, created_at')
      .single();

    if (error) throw error;

    await recordWorkspaceActivity({
      workspaceId: ctx.workspaceId,
      actorUserId: ctx.userId,
      eventType: 'member.invited',
      summary: `Invited ${email} as ${role}`,
      metadata: { email, role },
    });

    const origin = new URL(req.url).origin;
    return NextResponse.json({
      ok: true,
      invitation,
      inviteUrl: `${origin}/invite?token=${rawToken}`,
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Failed to send invitation' },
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
    const targetUserId = String(body?.userId || '').trim();
    if (!targetUserId) {
      return NextResponse.json({ ok: false, error: 'userId is required.' }, { status: 400 });
    }

    const isCustomPermUpdate = body?.customPermissions !== undefined;
    const requiredPerm: WorkspacePermission = isCustomPermUpdate ? 'permissions:manage' : 'members:manage';
    const policy = evaluateWorkspacePolicy({
      role: ctx.role,
      membershipStatus: ctx.membershipStatus,
      customPermissions: ctx.customPermissions,
      permission: requiredPerm,
    });
    if (!policy.allowed) {
      return NextResponse.json({ ok: false, error: policy.reason }, { status: 403 });
    }

    const supabase = await createSupabaseServerClient();
    const { data: target } = await supabase
      .from('workspace_members')
      .select('role')
      .eq('workspace_id', ctx.workspaceId)
      .eq('user_id', targetUserId)
      .maybeSingle();

    if (!target) {
      return NextResponse.json({ ok: false, error: 'Member not found.' }, { status: 404 });
    }
    if (target.role === 'owner') {
      return NextResponse.json(
        { ok: false, error: 'The workspace owner role cannot be modified directly. Use ownership transfer.' },
        { status: 403 }
      );
    }

    const patch: Record<string, unknown> = {};
    if (typeof body.role === 'string') {
      const nextRole = body.role.toLowerCase();
      if (!['admin', 'editor', 'viewer'].includes(nextRole)) {
        return NextResponse.json({ ok: false, error: 'Invalid role.' }, { status: 400 });
      }
      if (nextRole === 'admin' && ctx.role !== 'owner') {
        return NextResponse.json({ ok: false, error: 'Only the workspace owner can assign Admin.' }, { status: 403 });
      }
      patch.role = nextRole;
    }

    if (typeof body.status === 'string' && ['active', 'suspended'].includes(body.status)) {
      patch.status = body.status;
    }

    if (body.customPermissions && typeof body.customPermissions === 'object') {
      const rawAllow = Array.isArray(body.customPermissions.allow) ? body.customPermissions.allow : [];
      const rawDeny = Array.isArray(body.customPermissions.deny) ? body.customPermissions.deny : [];
      const safeAllow = rawAllow.filter(
        (p: unknown): p is WorkspacePermission =>
          typeof p === 'string' && !OWNER_SAFEGUARD_PERMISSIONS.has(p as WorkspacePermission)
      );
      const safeDeny = rawDeny.filter((p: unknown): p is WorkspacePermission => typeof p === 'string');
      patch.custom_permissions = {
        allow: safeAllow,
        deny: safeDeny,
        websiteIds: Array.isArray(body.customPermissions.websiteIds) ? body.customPermissions.websiteIds : [],
      };
    }

    if (Object.keys(patch).length === 0) {
      return NextResponse.json({ ok: false, error: 'No updates provided.' }, { status: 400 });
    }

    const { error } = await supabase
      .from('workspace_members')
      .update(patch)
      .eq('workspace_id', ctx.workspaceId)
      .eq('user_id', targetUserId);

    if (error) throw error;

    await recordWorkspaceActivity({
      workspaceId: ctx.workspaceId,
      actorUserId: ctx.userId,
      eventType: 'member.updated',
      summary: `Updated member ${targetUserId}`,
      metadata: patch,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Failed to update member' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const ctx = await getActiveWorkspace();
    if (!ctx) {
      return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
    }

    const policy = evaluateWorkspacePolicy({
      role: ctx.role,
      membershipStatus: ctx.membershipStatus,
      customPermissions: ctx.customPermissions,
      permission: 'members:manage',
    });
    if (!policy.allowed) {
      return NextResponse.json({ ok: false, error: policy.reason }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const invitationId = searchParams.get('invitationId');
    const memberUserId = searchParams.get('userId');
    const supabase = await createSupabaseServerClient();

    if (invitationId) {
      await supabase
        .from('workspace_invitations')
        .update({ status: 'revoked' })
        .eq('id', invitationId)
        .eq('workspace_id', ctx.workspaceId)
        .eq('status', 'pending');

      await recordWorkspaceActivity({
        workspaceId: ctx.workspaceId,
        actorUserId: ctx.userId,
        eventType: 'invitation.revoked',
        summary: `Revoked invitation ${invitationId}`,
      });
      return NextResponse.json({ ok: true });
    }

    if (memberUserId) {
      const { data: target } = await supabase
        .from('workspace_members')
        .select('role')
        .eq('workspace_id', ctx.workspaceId)
        .eq('user_id', memberUserId)
        .maybeSingle();

      if (!target) {
        return NextResponse.json({ ok: false, error: 'Member not found.' }, { status: 404 });
      }
      if (target.role === 'owner') {
        return NextResponse.json({ ok: false, error: 'Cannot remove the workspace owner.' }, { status: 403 });
      }

      await supabase
        .from('workspace_members')
        .delete()
        .eq('workspace_id', ctx.workspaceId)
        .eq('user_id', memberUserId);

      await recordWorkspaceActivity({
        workspaceId: ctx.workspaceId,
        actorUserId: ctx.userId,
        eventType: 'member.removed',
        summary: `Removed member ${memberUserId}`,
      });
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ ok: false, error: 'invitationId or userId is required.' }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Failed to remove member' },
      { status: 500 }
    );
  }
}

import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseAdminClient, isSupabaseAdminConfigured } from '@/lib/supabase/admin';
import { getActiveWorkspace } from '@/lib/supabase/workspace';
import { evaluateWorkspacePolicy } from '@/lib/saas/rbac';
import { checkCanCreateWorkspace, checkEntitlement, getWorkspaceSubscriptionPlan } from '@/lib/saas/entitlements';
import { recordWorkspaceActivity } from '@/lib/saas/auditLog';

export async function GET() {
  try {
    const ctx = await getActiveWorkspace();
    if (!ctx) {
      return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
    }

    const policy = evaluateWorkspacePolicy({
      role: ctx.role,
      membershipStatus: ctx.membershipStatus,
      customPermissions: ctx.customPermissions,
      permission: 'workspace:read',
    });
    if (!policy.allowed) {
      return NextResponse.json({ ok: false, error: policy.reason }, { status: 403 });
    }

    const supabase = await createSupabaseServerClient();

    const [
      { data: workspace },
      { data: website },
      { data: verificationHistory },
      { data: activityLogs },
      subInfo,
      wsEntitlement,
      aiEntitlement,
      memberEntitlement,
    ] = await Promise.all([
      supabase.from('workspaces').select('*').eq('id', ctx.workspaceId).maybeSingle(),
      supabase
        .from('websites')
        .select('id, domain, root_domain, root_url, name, verified, verification_method, verified_at, last_crawled_at')
        .eq('workspace_id', ctx.workspaceId)
        .order('updated_at', { ascending: false })
        .limit(1)
        .maybeSingle(),
      supabase
        .from('domain_verification_records')
        .select('id, root_domain, method, status, diagnostic, checked_at')
        .eq('workspace_id', ctx.workspaceId)
        .order('checked_at', { ascending: false })
        .limit(10),
      supabase
        .from('workspace_activity_events')
        .select('id, event_type, summary, metadata, created_at, actor_user_id')
        .eq('workspace_id', ctx.workspaceId)
        .order('created_at', { ascending: false })
        .limit(30),
      getWorkspaceSubscriptionPlan(ctx.workspaceId),
      checkCanCreateWorkspace(ctx.userId),
      checkEntitlement(ctx.workspaceId, 'ai_requests'),
      checkEntitlement(ctx.workspaceId, 'members'),
    ]);

    return NextResponse.json({
      ok: true,
      role: ctx.role,
      membershipStatus: ctx.membershipStatus,
      customPermissions: ctx.customPermissions,
      workspace,
      website,
      verificationHistory: verificationHistory || [],
      activityLogs: activityLogs || [],
      subscription: {
        plan: subInfo.plan,
        status: subInfo.status,
      },
      entitlements: {
        workspaces: wsEntitlement,
        aiRequests: aiEntitlement,
        members: memberEntitlement,
      },
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Failed to load workspace settings' },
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

    const policy = evaluateWorkspacePolicy({
      role: ctx.role,
      membershipStatus: ctx.membershipStatus,
      customPermissions: ctx.customPermissions,
      permission: 'workspace:rename',
    });
    if (!policy.allowed) {
      return NextResponse.json({ ok: false, error: policy.reason }, { status: 403 });
    }

    const body = await req.json();
    const update: Record<string, string> = {};
    if (typeof body.name === 'string') {
      const name = body.name.trim().slice(0, 60);
      if (name.length < 2) {
        return NextResponse.json({ ok: false, error: 'Workspace name must be at least 2 characters.' }, { status: 400 });
      }
      update.name = name;
    }
    if (typeof body.description === 'string') {
      update.description = body.description.trim().slice(0, 400);
    }
    if (typeof body.logo_url === 'string') {
      update.logo_url = body.logo_url.trim().slice(0, 400);
    }

    if (Object.keys(update).length === 0) {
      return NextResponse.json({ ok: false, error: 'No valid fields to update.' }, { status: 400 });
    }

    const supabase = await createSupabaseServerClient();
    const { data: updated, error } = await supabase
      .from('workspaces')
      .update({ ...update, updated_at: new Date().toISOString() })
      .eq('id', ctx.workspaceId)
      .select('*')
      .single();

    if (error) throw error;

    await recordWorkspaceActivity({
      workspaceId: ctx.workspaceId,
      actorUserId: ctx.userId,
      eventType: 'workspace.updated',
      summary: `Updated workspace settings${update.name ? ` (name: ${update.name})` : ''}`,
      metadata: update,
    });

    return NextResponse.json({ ok: true, workspace: updated });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Failed to update workspace' },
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

    const body = await req.json();
    const action = String(body?.action || '');
    const supabase = await createSupabaseServerClient();

    if (action === 'transfer_ownership') {
      const policy = evaluateWorkspacePolicy({
        role: ctx.role,
        membershipStatus: ctx.membershipStatus,
        customPermissions: ctx.customPermissions,
        permission: 'domain:transfer',
      });
      if (!policy.allowed) {
        return NextResponse.json({ ok: false, error: policy.reason }, { status: 403 });
      }

      const targetUserId = String(body?.targetUserId || '').trim();
      if (!targetUserId || targetUserId === ctx.userId) {
        return NextResponse.json({ ok: false, error: 'Select another active workspace member.' }, { status: 400 });
      }

      if (!isSupabaseAdminConfigured()) {
        return NextResponse.json({ ok: false, error: 'Admin service is unavailable.' }, { status: 503 });
      }
      const admin = createSupabaseAdminClient();

      const { data: targetMember } = await admin
        .from('workspace_members')
        .select('user_id, status')
        .eq('workspace_id', ctx.workspaceId)
        .eq('user_id', targetUserId)
        .maybeSingle();

      if (!targetMember || (targetMember.status && targetMember.status !== 'active')) {
        return NextResponse.json({ ok: false, error: 'Recipient must be an active member of this workspace.' }, { status: 400 });
      }

      await admin.from('workspaces').update({ owner_id: targetUserId }).eq('id', ctx.workspaceId);
      await admin
        .from('workspace_members')
        .update({ role: 'owner' })
        .eq('workspace_id', ctx.workspaceId)
        .eq('user_id', targetUserId);
      await admin
        .from('workspace_members')
        .update({ role: 'admin' })
        .eq('workspace_id', ctx.workspaceId)
        .eq('user_id', ctx.userId);

      await recordWorkspaceActivity({
        workspaceId: ctx.workspaceId,
        actorUserId: ctx.userId,
        eventType: 'workspace.ownership_transferred',
        summary: `Transferred workspace ownership to member ${targetUserId}`,
        metadata: { previousOwner: ctx.userId, newOwner: targetUserId },
      });

      return NextResponse.json({ ok: true, newOwnerId: targetUserId });
    }

    if (action === 'request_deletion') {
      const policy = evaluateWorkspacePolicy({
        role: ctx.role,
        membershipStatus: ctx.membershipStatus,
        customPermissions: ctx.customPermissions,
        permission: 'workspace:delete',
      });
      if (!policy.allowed) {
        return NextResponse.json({ ok: false, error: policy.reason }, { status: 403 });
      }

      const confirmName = String(body?.confirmName || '').trim();
      if (confirmName !== ctx.workspaceName) {
        return NextResponse.json(
          { ok: false, error: `Type "${ctx.workspaceName}" to confirm deletion request.` },
          { status: 400 }
        );
      }

      await supabase
        .from('workspaces')
        .update({
          status: 'pending_deletion',
          deletion_requested_at: new Date().toISOString(),
          deletion_requested_by: ctx.userId,
        })
        .eq('id', ctx.workspaceId);

      await recordWorkspaceActivity({
        workspaceId: ctx.workspaceId,
        actorUserId: ctx.userId,
        eventType: 'workspace.deletion_requested',
        summary: 'Workspace staged for deletion by owner',
      });

      return NextResponse.json({ ok: true, status: 'pending_deletion' });
    }

    return NextResponse.json({ ok: false, error: 'Unsupported action.' }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Workspace operation failed' },
      { status: 500 }
    );
  }
}

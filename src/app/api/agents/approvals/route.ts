import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { getActiveWorkspace } from '@/lib/supabase/workspace';
import { evaluateWorkspacePolicy } from '@/lib/saas/rbac';
import { recordWorkspaceActivity } from '@/lib/saas/auditLog';
import { computeProposalHash } from '@/lib/agents/tools';
import { recordAgentMemory } from '@/lib/agents/memory';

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
      permission: 'content:write',
    });
    if (!policy.allowed) {
      return NextResponse.json({ ok: false, error: policy.reason }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));
    const approvalId = String(body?.approvalId || '').trim();
    const decision = String(body?.decision || '').trim().toLowerCase();

    if (!approvalId || !['approve', 'reject', 'execute', 'revert'].includes(decision)) {
      return NextResponse.json(
        { ok: false, error: 'Invalid approvalId or decision (use approve, reject, execute, or revert).' },
        { status: 400 }
      );
    }

    const supabase = await createSupabaseServerClient();
    const { data: approval, error: fetchErr } = await supabase
      .from('agent_approvals')
      .select('*')
      .eq('id', approvalId)
      .eq('workspace_id', ctx.workspaceId)
      .maybeSingle();

    if (fetchErr || !approval) {
      return NextResponse.json({ ok: false, error: 'Approval item not found.' }, { status: 404 });
    }

    // Re-verify bound proposal hash before any approval/execution
    const expectedHash = computeProposalHash({
      actionType: String(approval.action_type || ''),
      targetUrl: String(approval.target_url || ''),
      afterProposal: (approval.after_proposal as Record<string, unknown>) || {},
    });
    if (expectedHash !== approval.proposal_hash) {
      return NextResponse.json(
        { ok: false, error: 'Proposal payload changed after creation; approval must be regenerated.' },
        { status: 409 }
      );
    }

    const now = new Date().toISOString();

    if (decision === 'reject') {
      await supabase
        .from('agent_approvals')
        .update({ status: 'rejected', decided_by: ctx.userId, decided_at: now })
        .eq('id', approvalId);

      if (approval.task_id) {
        await supabase
          .from('agent_tasks')
          .update({ status: 'rejected', updated_at: now })
          .eq('id', approval.task_id);
      }

      await recordAgentMemory({
        workspaceId: ctx.workspaceId,
        memoryType: 'feedback',
        title: `Rejected ${approval.action_type}`,
        content: `User rejected proposed change for ${approval.target_url}.`,
        sourceUrl: String(approval.target_url || ''),
        confidence: 1,
        verified: true,
      });

      await recordWorkspaceActivity({
        workspaceId: ctx.workspaceId,
        actorUserId: ctx.userId,
        eventType: 'agent.approval_rejected',
        summary: `Rejected agent proposal (${approval.action_type}) for ${approval.target_url}`,
      });

      return NextResponse.json({ ok: true, status: 'rejected' });
    }

    if (decision === 'approve' || decision === 'execute') {
      const verificationOutcome = {
        verifiedAt: now,
        proposalHashVerified: true,
        appliedScope: 'overlayseo_managed_draft',
        note: 'Approved and saved as an OverlaySEO-managed optimization draft/patch. Export or apply via CMS/Visual Studio to publish live.',
      };

      await supabase
        .from('agent_approvals')
        .update({
          status: 'executed',
          decided_by: ctx.userId,
          decided_at: approval.decided_at || now,
          executed_at: now,
          verification_outcome: verificationOutcome,
        })
        .eq('id', approvalId);

      if (approval.task_id) {
        await supabase
          .from('agent_tasks')
          .update({ status: 'completed', updated_at: now })
          .eq('id', approval.task_id);
      }

      await recordAgentMemory({
        workspaceId: ctx.workspaceId,
        memoryType: 'feedback',
        title: `Approved ${approval.action_type}`,
        content: `Approved & saved optimization draft for ${approval.target_url}: ${JSON.stringify(approval.after_proposal).slice(0, 300)}`,
        sourceUrl: String(approval.target_url || ''),
        confidence: 1,
        verified: true,
      });

      await recordWorkspaceActivity({
        workspaceId: ctx.workspaceId,
        actorUserId: ctx.userId,
        eventType: 'agent.approval_executed',
        summary: `Approved & applied ${approval.action_type} draft for ${approval.target_url}`,
      });

      return NextResponse.json({ ok: true, status: 'executed', verificationOutcome });
    }

    // Revert
    await supabase
      .from('agent_approvals')
      .update({
        status: 'reverted',
        reverted_at: now,
        verification_outcome: {
          revertedAt: now,
          restoredSnapshot: approval.before_snapshot,
          note: 'Reverted optimization draft back to before_snapshot.',
        },
      })
      .eq('id', approvalId);

    await recordWorkspaceActivity({
      workspaceId: ctx.workspaceId,
      actorUserId: ctx.userId,
      eventType: 'agent.approval_reverted',
      summary: `Reverted ${approval.action_type} for ${approval.target_url}`,
    });

    return NextResponse.json({ ok: true, status: 'reverted' });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Approval action failed' },
      { status: 500 }
    );
  }
}

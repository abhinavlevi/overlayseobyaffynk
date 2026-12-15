import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { getActiveWorkspace } from '@/lib/supabase/workspace';
import { evaluateWorkspacePolicy } from '@/lib/saas/rbac';
import { AGENT_REGISTRY, TOOL_REGISTRY } from '@/lib/agents/registry';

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
      { data: config },
      { data: tasks },
      { data: approvals },
      { data: toolCalls },
      { data: memory },
      { data: automations },
      { data: website },
    ] = await Promise.all([
      supabase.from('agent_configs').select('*').eq('workspace_id', ctx.workspaceId).maybeSingle(),
      supabase
        .from('agent_tasks')
        .select('*')
        .eq('workspace_id', ctx.workspaceId)
        .order('created_at', { ascending: false })
        .limit(25),
      supabase
        .from('agent_approvals')
        .select('*')
        .eq('workspace_id', ctx.workspaceId)
        .order('created_at', { ascending: false })
        .limit(25),
      supabase
        .from('agent_tool_calls')
        .select('*')
        .eq('workspace_id', ctx.workspaceId)
        .order('created_at', { ascending: false })
        .limit(40),
      supabase
        .from('agent_memory')
        .select('*')
        .eq('workspace_id', ctx.workspaceId)
        .order('created_at', { ascending: false })
        .limit(25),
      supabase
        .from('agent_automations')
        .select('*')
        .eq('workspace_id', ctx.workspaceId)
        .order('created_at', { ascending: false }),
      supabase
        .from('websites')
        .select('id, root_url, domain, root_domain, verified')
        .eq('workspace_id', ctx.workspaceId)
        .order('updated_at', { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);

    const taskList = tasks || [];
    const approvalList = approvals || [];
    const completed = taskList.filter((t) => t.status === 'completed' || t.status === 'awaiting_approval').length;
    const failed = taskList.filter((t) => t.status === 'failed').length;
    const active = taskList.filter((t) => t.status === 'running' || t.status === 'queued' || t.status === 'planning').length;
    const pendingApprovals = approvalList.filter((a) => a.status === 'pending').length;
    const totalCostUsd = taskList.reduce((s, t) => s + Number(t.estimated_cost_usd || 0), 0);
    const avgDurationMs = taskList.length
      ? Math.round(taskList.reduce((s, t) => s + Number(t.duration_ms || 0), 0) / taskList.length)
      : 0;

    return NextResponse.json({
      ok: true,
      workspace: {
        id: ctx.workspaceId,
        role: ctx.role,
        website,
      },
      config: config || {
        workspace_id: ctx.workspaceId,
        enabled: true,
        autonomy_level: 2,
        preferred_provider: 'openai',
        preferred_model: '',
        monthly_token_cap: 500000,
        allowed_tools: Object.keys(TOOL_REGISTRY),
        auto_categories: {
          audit: false,
          technical_monitor: false,
          broken_links: false,
          sitemap_monitor: false,
          ai_readiness: false,
          weekly_report: false,
        },
      },
      metrics: {
        activeTasks: active,
        completedTasks: completed,
        pendingApprovals,
        failedTasks: failed,
        successRate: taskList.length ? Math.round((completed / taskList.length) * 100) : 100,
        avgDurationMs,
        totalCostUsd: Number(totalCostUsd.toFixed(6)),
      },
      agents: Object.values(AGENT_REGISTRY),
      tools: Object.values(TOOL_REGISTRY),
      tasks: taskList,
      approvals: approvalList,
      toolCalls: toolCalls || [],
      memory: memory || [],
      automations: automations || [],
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Failed to load agent workspace' },
      { status: 500 }
    );
  }
}

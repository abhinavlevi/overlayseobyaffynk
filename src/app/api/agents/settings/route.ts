import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { getActiveWorkspace } from '@/lib/supabase/workspace';
import { evaluateWorkspacePolicy } from '@/lib/saas/rbac';
import { recordWorkspaceActivity } from '@/lib/saas/auditLog';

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
      permission: 'integrations:manage',
    });
    if (!policy.allowed) {
      return NextResponse.json({ ok: false, error: policy.reason }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));
    const autonomyLevel = Math.min(4, Math.max(1, Number(body?.autonomy_level) || 2));
    const enabled = typeof body?.enabled === 'boolean' ? body.enabled : true;
    const preferredProvider = ['anthropic', 'openai', 'google'].includes(String(body?.preferred_provider))
      ? String(body.preferred_provider)
      : 'openai';
    const preferredModel = String(body?.preferred_model || '').trim().slice(0, 80);
    const monthlyTokenCap = Math.min(10_000_000, Math.max(10_000, Number(body?.monthly_token_cap) || 500_000));

    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from('agent_configs')
      .upsert(
        {
          workspace_id: ctx.workspaceId,
          enabled,
          autonomy_level: autonomyLevel,
          preferred_provider: preferredProvider,
          preferred_model: preferredModel,
          monthly_token_cap: monthlyTokenCap,
          ...(Array.isArray(body?.allowed_tools) ? { allowed_tools: body.allowed_tools } : {}),
          ...(body?.auto_categories && typeof body.auto_categories === 'object'
            ? { auto_categories: body.auto_categories }
            : {}),
          updated_by: ctx.userId,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'workspace_id' }
      )
      .select('*')
      .single();

    if (error) throw error;

    await recordWorkspaceActivity({
      workspaceId: ctx.workspaceId,
      actorUserId: ctx.userId,
      eventType: 'agent.config_updated',
      summary: `Updated Agent Settings (Autonomy Level ${autonomyLevel}, ${enabled ? 'enabled' : 'disabled'})`,
    });

    return NextResponse.json({ ok: true, config: data });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Failed to update agent settings' },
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
      permission: 'integrations:manage',
    });
    if (!policy.allowed) {
      return NextResponse.json({ ok: false, error: policy.reason }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));
    const action = String(body?.action || 'create').trim();
    const supabase = await createSupabaseServerClient();

    if (action === 'toggle') {
      const id = String(body?.id || '').trim();
      const enabled = Boolean(body?.enabled);
      const { error } = await supabase
        .from('agent_automations')
        .update({ enabled })
        .eq('id', id)
        .eq('workspace_id', ctx.workspaceId);
      if (error) throw error;
      return NextResponse.json({ ok: true });
    }

    if (action === 'delete') {
      const id = String(body?.id || '').trim();
      const { error } = await supabase
        .from('agent_automations')
        .delete()
        .eq('id', id)
        .eq('workspace_id', ctx.workspaceId);
      if (error) throw error;
      return NextResponse.json({ ok: true });
    }

    const allowedCats = new Set([
      'audit',
      'technical_monitor',
      'broken_links',
      'sitemap_monitor',
      'ai_readiness',
      'weekly_report',
    ]);
    const category = String(body?.category || 'audit');
    if (!allowedCats.has(category)) {
      return NextResponse.json({ ok: false, error: 'Invalid automation category.' }, { status: 400 });
    }

    const name = String(body?.name || 'Scheduled SEO Monitor').trim().slice(0, 80);
    const cron = String(body?.cron_expression || '0 9 * * 1').trim().slice(0, 40);
    const nextRun = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

    const { data, error } = await supabase
      .from('agent_automations')
      .insert({
        workspace_id: ctx.workspaceId,
        name,
        category,
        cron_expression: cron,
        autonomy_level: 2,
        enabled: true,
        next_run_at: nextRun,
        last_status: 'scheduled',
        created_by: ctx.userId,
      })
      .select('*')
      .single();

    if (error) throw error;

    await recordWorkspaceActivity({
      workspaceId: ctx.workspaceId,
      actorUserId: ctx.userId,
      eventType: 'agent.automation_created',
      summary: `Created automation "${name}" (${category})`,
    });

    return NextResponse.json({ ok: true, automation: data });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Automation operation failed' },
      { status: 500 }
    );
  }
}

import { createSupabaseServerClient } from '@/lib/supabase/server';

export type EntitlementKey =
  | 'workspaces'
  | 'websites'
  | 'members'
  | 'crawl_pages'
  | 'ai_requests'
  | 'mcp';

export interface EntitlementCheckResult {
  allowed: boolean;
  entitlement: EntitlementKey;
  planId: string;
  planName: string;
  subscriptionStatus: string;
  limit: number;
  used: number;
  remaining: number;
  resetAt: string;
  upgradePlan: string | null;
  reason?: string;
}

export interface PlanDefinition {
  id: string;
  name: string;
  maxWorkspaces: number;
  maxWebsites: number;
  maxMembers: number;
  maxPagesPerAudit: number;
  maxAiRequestsMonth: number;
  maxStorageMb: number;
  mcpEnabled: boolean;
}

export const DEFAULT_PLAN_CATALOG: Record<string, PlanDefinition> = {
  free: {
    id: 'free',
    name: 'Free',
    maxWorkspaces: 1,
    maxWebsites: 1,
    maxMembers: 1,
    maxPagesPerAudit: 10,
    maxAiRequestsMonth: 25,
    maxStorageMb: 50,
    mcpEnabled: false,
  },
  starter: {
    id: 'starter',
    name: 'Starter',
    maxWorkspaces: 3,
    maxWebsites: 1,
    maxMembers: 2,
    maxPagesPerAudit: 50,
    maxAiRequestsMonth: 150,
    maxStorageMb: 250,
    mcpEnabled: true,
  },
  growth: {
    id: 'growth',
    name: 'Growth',
    maxWorkspaces: 5,
    maxWebsites: 1,
    maxMembers: 5,
    maxPagesPerAudit: 150,
    maxAiRequestsMonth: 500,
    maxStorageMb: 1000,
    mcpEnabled: true,
  },
  pro: {
    id: 'pro',
    name: 'Pro',
    maxWorkspaces: 10,
    maxWebsites: 1,
    maxMembers: 10,
    maxPagesPerAudit: 250,
    maxAiRequestsMonth: 1000,
    maxStorageMb: 5000,
    mcpEnabled: true,
  },
  agency: {
    id: 'agency',
    name: 'Agency / Enterprise',
    maxWorkspaces: 50,
    maxWebsites: 1,
    maxMembers: 50,
    maxPagesPerAudit: 2500,
    maxAiRequestsMonth: 10000,
    maxStorageMb: 25000,
    mcpEnabled: true,
  },
};

export function getBillingPeriodKey(date = new Date()): string {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
}

export function getMonthResetIso(date = new Date()): string {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1, 0, 0, 0)).toISOString();
}

export function nextUpgradePlan(planId: string): string | null {
  switch (planId) {
    case 'free':
      return 'Starter';
    case 'starter':
      return 'Growth';
    case 'growth':
      return 'Pro';
    case 'pro':
      return 'Agency / Enterprise';
    default:
      return null;
  }
}

export async function getWorkspaceSubscriptionPlan(workspaceId: string): Promise<{
  plan: PlanDefinition;
  status: string;
}> {
  const supabase = await createSupabaseServerClient();
  const { data: sub } = await supabase
    .from('subscriptions')
    .select(
      'plan_id, status, subscription_plans(id, name, max_websites, max_pages_per_audit, max_ai_requests_month, max_workspaces, max_members, max_storage_mb, features)'
    )
    .eq('workspace_id', workspaceId)
    .maybeSingle();

  const status = String(sub?.status || 'active');
  const activeStatuses = new Set(['active', 'trialing', 'grace_period', 'free']);

  // Downgrade to free entitlements if subscription is cancelled/expired/suspended
  if (!activeStatuses.has(status)) {
    return { plan: DEFAULT_PLAN_CATALOG.free, status };
  }

  const rawPlan = sub?.subscription_plans;
  const dbPlan = (Array.isArray(rawPlan) ? rawPlan[0] : rawPlan) as Record<string, unknown> | null;
  const fallback = DEFAULT_PLAN_CATALOG[String(sub?.plan_id || 'free')] || DEFAULT_PLAN_CATALOG.free;

  if (!dbPlan) {
    return { plan: fallback, status };
  }

  const features = (dbPlan.features as Record<string, unknown> | null) || {};
  return {
    status,
    plan: {
      id: String(dbPlan.id || fallback.id),
      name: String(dbPlan.name || fallback.name),
      maxWorkspaces: Number(dbPlan.max_workspaces ?? fallback.maxWorkspaces),
      maxWebsites: Number(dbPlan.max_websites ?? fallback.maxWebsites),
      maxMembers: Number(dbPlan.max_members ?? fallback.maxMembers),
      maxPagesPerAudit: Number(dbPlan.max_pages_per_audit ?? fallback.maxPagesPerAudit),
      maxAiRequestsMonth: Number(dbPlan.max_ai_requests_month ?? fallback.maxAiRequestsMonth),
      maxStorageMb: Number(dbPlan.max_storage_mb ?? fallback.maxStorageMb),
      mcpEnabled: typeof features.mcp === 'boolean' ? features.mcp : fallback.mcpEnabled,
    },
  };
}

export async function checkEntitlement(
  workspaceId: string,
  entitlement: EntitlementKey
): Promise<EntitlementCheckResult> {
  const supabase = await createSupabaseServerClient();
  const { plan, status } = await getWorkspaceSubscriptionPlan(workspaceId);
  const resetAt = getMonthResetIso();
  const monthStart = new Date(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), 1)).toISOString();
  const upgradePlan = nextUpgradePlan(plan.id);

  if (entitlement === 'ai_requests') {
    const { count } = await supabase
      .from('ai_usage')
      .select('id', { count: 'exact', head: true })
      .eq('workspace_id', workspaceId)
      .gte('created_at', monthStart);

    const used = count ?? 0;
    const limit = plan.maxAiRequestsMonth;
    const allowed = used < limit;
    return {
      allowed,
      entitlement,
      planId: plan.id,
      planName: plan.name,
      subscriptionStatus: status,
      limit,
      used,
      remaining: Math.max(0, limit - used),
      resetAt,
      upgradePlan,
      reason: allowed
        ? undefined
        : `Monthly AI allowance (${limit}) reached on the ${plan.name} plan.${upgradePlan ? ` Upgrade to ${upgradePlan} for higher limits.` : ''}`,
    };
  }

  if (entitlement === 'websites') {
    const { count } = await supabase
      .from('websites')
      .select('id', { count: 'exact', head: true })
      .eq('workspace_id', workspaceId);
    const used = count ?? 0;
    const limit = 1; // Strict product rule: 1 primary root domain per workspace
    const allowed = used < limit;
    return {
      allowed,
      entitlement,
      planId: plan.id,
      planName: plan.name,
      subscriptionStatus: status,
      limit,
      used,
      remaining: Math.max(0, limit - used),
      resetAt,
      upgradePlan,
      reason: allowed
        ? undefined
        : 'Each workspace supports one primary root domain. Create a separate workspace for another domain.',
    };
  }

  if (entitlement === 'members') {
    const { count } = await supabase
      .from('workspace_members')
      .select('user_id', { count: 'exact', head: true })
      .eq('workspace_id', workspaceId);
    const used = count ?? 1;
    const limit = plan.maxMembers;
    const allowed = used < limit;
    return {
      allowed,
      entitlement,
      planId: plan.id,
      planName: plan.name,
      subscriptionStatus: status,
      limit,
      used,
      remaining: Math.max(0, limit - used),
      resetAt,
      upgradePlan,
      reason: allowed
        ? undefined
        : `Team seat limit (${limit}) reached on the ${plan.name} plan.`,
    };
  }

  if (entitlement === 'mcp') {
    const allowed = plan.mcpEnabled;
    return {
      allowed,
      entitlement,
      planId: plan.id,
      planName: plan.name,
      subscriptionStatus: status,
      limit: allowed ? 1 : 0,
      used: 0,
      remaining: allowed ? 1 : 0,
      resetAt,
      upgradePlan,
      reason: allowed
        ? undefined
        : `MCP integrations require Starter or higher (current plan: ${plan.name}).`,
    };
  }

  return {
    allowed: true,
    entitlement,
    planId: plan.id,
    planName: plan.name,
    subscriptionStatus: status,
    limit: plan.maxPagesPerAudit,
    used: 0,
    remaining: plan.maxPagesPerAudit,
    resetAt,
    upgradePlan,
  };
}

export async function checkCanCreateWorkspace(userId: string): Promise<EntitlementCheckResult> {
  const supabase = await createSupabaseServerClient();
  const { data: ownedWorkspaces } = await supabase
    .from('workspaces')
    .select('id')
    .eq('owner_id', userId);

  const ownedIds = (ownedWorkspaces || []).map((w) => w.id);
  const used = ownedIds.length;

  let highestLimit = DEFAULT_PLAN_CATALOG.free.maxWorkspaces;
  let activePlan = DEFAULT_PLAN_CATALOG.free;
  let activeStatus = 'active';

  for (const wsId of ownedIds) {
    const { plan, status } = await getWorkspaceSubscriptionPlan(wsId);
    if (plan.maxWorkspaces > highestLimit) {
      highestLimit = plan.maxWorkspaces;
      activePlan = plan;
      activeStatus = status;
    }
  }

  const allowed = used < highestLimit;
  const upgradePlan = nextUpgradePlan(activePlan.id);

  return {
    allowed,
    entitlement: 'workspaces',
    planId: activePlan.id,
    planName: activePlan.name,
    subscriptionStatus: activeStatus,
    limit: highestLimit,
    used,
    remaining: Math.max(0, highestLimit - used),
    resetAt: getMonthResetIso(),
    upgradePlan,
    reason: allowed
      ? undefined
      : `Your ${activePlan.name} plan includes ${highestLimit} workspace(s) (${used} used). Upgrade to ${upgradePlan || 'a higher plan'} to create additional workspaces for separate root domains.`,
  };
}

export async function recordUsageOnce(params: {
  workspaceId: string;
  userId?: string | null;
  websiteId?: string | null;
  feature: string;
  operation: string;
  quantity?: number;
  idempotencyKey: string;
  metadata?: Record<string, unknown>;
}): Promise<void> {
  try {
    const supabase = await createSupabaseServerClient();
    await supabase.from('usage_records').upsert(
      {
        workspace_id: params.workspaceId,
        user_id: params.userId ?? null,
        website_id: params.websiteId ?? null,
        feature: params.feature,
        operation: params.operation,
        quantity: params.quantity ?? 1,
        idempotency_key: params.idempotencyKey,
        billing_period: getBillingPeriodKey(),
        metadata: params.metadata ?? {},
      },
      { onConflict: 'idempotency_key', ignoreDuplicates: true }
    );
  } catch {
    // Non-blocking until 0008 migration is applied
  }
}

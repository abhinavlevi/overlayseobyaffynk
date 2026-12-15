import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface PlanLimits {
  planId: string;
  planName: string;
  maxWebsites: number;
  maxPagesPerAudit: number;
  maxAiRequestsMonth: number;
  websitesUsed: number;
  aiRequestsUsed: number;
}

const DEFAULT_FREE_PLAN = {
  id: "free",
  name: "Free",
  max_websites: 1,
  max_pages_per_audit: 10,
  max_ai_requests_month: 25,
};

export async function getWorkspacePlanAndUsage(workspaceId: string): Promise<PlanLimits> {
  const supabase = await createSupabaseServerClient();
  const monthStart = new Date(new Date().getUTCFullYear(), new Date().getUTCMonth(), 1).toISOString();

  const [{ data: sub }, { count: websitesCount }, { count: aiCount }] = await Promise.all([
    supabase
      .from("subscriptions")
      .select("plan_id, status, subscription_plans(id, name, max_websites, max_pages_per_audit, max_ai_requests_month)")
      .eq("workspace_id", workspaceId)
      .in("status", ["active", "trialing"])
      .maybeSingle(),
    supabase
      .from("websites")
      .select("id", { count: "exact", head: true })
      .eq("workspace_id", workspaceId),
    supabase
      .from("ai_usage")
      .select("id", { count: "exact", head: true })
      .eq("workspace_id", workspaceId)
      .gte("created_at", monthStart),
  ]);

  const rawPlan = sub?.subscription_plans;
  const planObj = (Array.isArray(rawPlan) ? rawPlan[0] : rawPlan) || DEFAULT_FREE_PLAN;

  return {
    planId: planObj.id || "free",
    planName: planObj.name || "Free",
    maxWebsites: Number(planObj.max_websites ?? 1),
    maxPagesPerAudit: Number(planObj.max_pages_per_audit ?? 10),
    maxAiRequestsMonth: Number(planObj.max_ai_requests_month ?? 25),
    websitesUsed: websitesCount ?? 0,
    aiRequestsUsed: aiCount ?? 0,
  };
}

export async function checkCanAddWebsite(workspaceId: string, domain: string): Promise<{ allowed: boolean; reason?: string; limits: PlanLimits }> {
  const supabase = await createSupabaseServerClient();
  const [{ data: existing }, limits] = await Promise.all([
    supabase.from("websites").select("id").eq("workspace_id", workspaceId).eq("domain", domain).maybeSingle(),
    getWorkspacePlanAndUsage(workspaceId),
  ]);

  if (existing?.id) {
    return { allowed: true, limits };
  }

  if (limits.websitesUsed >= limits.maxWebsites) {
    return {
      allowed: false,
      reason: `Your ${limits.planName} plan allows up to ${limits.maxWebsites} website(s). Upgrade your plan to connect more domains.`,
      limits,
    };
  }

  return { allowed: true, limits };
}

export async function checkCanRunAiRequest(workspaceId: string): Promise<{ allowed: boolean; reason?: string; limits: PlanLimits }> {
  const limits = await getWorkspacePlanAndUsage(workspaceId);
  if (limits.aiRequestsUsed >= limits.maxAiRequestsMonth) {
    return {
      allowed: false,
      reason: `Monthly AI request limit (${limits.maxAiRequestsMonth}) reached on the ${limits.planName} plan.`,
      limits,
    };
  }
  return { allowed: true, limits };
}

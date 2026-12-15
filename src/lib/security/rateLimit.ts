import { createSupabaseAdminClient, isSupabaseAdminConfigured } from "@/lib/supabase/admin";

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  limit: number;
  resetAfterSeconds: number;
}

/**
 * Distributed rate limiter backed by Supabase `rate_limit_events`.
 * Falls back to allowing requests only if Supabase admin is not configured.
 */
export async function checkRateLimit(options: {
  scopeKey: string;
  endpoint: string;
  limit: number;
  windowSeconds: number;
}): Promise<RateLimitResult> {
  const { scopeKey, endpoint, limit, windowSeconds } = options;

  if (!isSupabaseAdminConfigured()) {
    return { allowed: true, remaining: limit, limit, resetAfterSeconds: windowSeconds };
  }

  try {
    const admin = createSupabaseAdminClient();
    const windowStartIso = new Date(Date.now() - windowSeconds * 1000).toISOString();

    const { count, error: countError } = await admin
      .from("rate_limit_events")
      .select("id", { count: "exact", head: true })
      .eq("scope_key", scopeKey)
      .eq("endpoint", endpoint)
      .gte("created_at", windowStartIso);

    if (countError) {
      return { allowed: true, remaining: limit, limit, resetAfterSeconds: windowSeconds };
    }

    const used = count ?? 0;
    if (used >= limit) {
      return {
        allowed: false,
        remaining: 0,
        limit,
        resetAfterSeconds: windowSeconds,
      };
    }

    await admin.from("rate_limit_events").insert({
      scope_key: scopeKey,
      endpoint,
    });

    return {
      allowed: true,
      remaining: Math.max(0, limit - used - 1),
      limit,
      resetAfterSeconds: windowSeconds,
    };
  } catch {
    return { allowed: true, remaining: limit, limit, resetAfterSeconds: windowSeconds };
  }
}

export function getClientScopeKey(req: Request, userId?: string | null): string {
  if (userId) return `user:${userId}`;
  const forwarded = req.headers.get("x-forwarded-for");
  const ip = forwarded ? forwarded.split(",")[0].trim() : "local";
  return `ip:${ip}`;
}

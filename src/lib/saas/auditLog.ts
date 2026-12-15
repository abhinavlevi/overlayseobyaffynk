import { createSupabaseServerClient } from '@/lib/supabase/server';

const SENSITIVE_KEYS = new Set(['token', 'password', 'secret', 'apiKey', 'api_key', 'token_hash']);

function sanitizeMetadata(meta?: Record<string, unknown>): Record<string, unknown> {
  if (!meta) return {};
  const clean: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(meta)) {
    if (SENSITIVE_KEYS.has(k.toLowerCase())) continue;
    clean[k] = v;
  }
  return clean;
}

export async function recordWorkspaceActivity(params: {
  workspaceId: string;
  actorUserId?: string | null;
  eventType: string;
  summary: string;
  metadata?: Record<string, unknown>;
}): Promise<void> {
  try {
    const supabase = await createSupabaseServerClient();
    await supabase.from('workspace_activity_events').insert({
      workspace_id: params.workspaceId,
      actor_user_id: params.actorUserId ?? null,
      event_type: params.eventType,
      summary: params.summary.slice(0, 300),
      metadata: sanitizeMetadata(params.metadata),
    });
  } catch {
    // Non-blocking audit log
  }
}

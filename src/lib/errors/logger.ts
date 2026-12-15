import { resolveError } from './registry.ts';

const SENSITIVE_KEYS = new Set([
  'password',
  'token',
  'access_token',
  'refresh_token',
  'apikey',
  'api_key',
  'secret',
  'authorization',
  'cookie',
  'service_role',
]);

export function redactSensitive(obj: unknown): unknown {
  if (obj === null || obj === undefined) return obj;
  if (typeof obj === 'string') {
    return obj.replace(/(sk-|sbp_|ovseo_mcp_|Bearer\s+)[A-Za-z0-9._-]+/gi, '[REDACTED]');
  }
  if (Array.isArray(obj)) return obj.map(redactSensitive);
  if (typeof obj === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
      if (SENSITIVE_KEYS.has(k.toLowerCase())) {
        out[k] = '[REDACTED]';
      } else {
        out[k] = redactSensitive(v);
      }
    }
    return out;
  }
  return obj;
}

export function logServerError(context: {
  route: string;
  operation: string;
  error: unknown;
  userId?: string | null;
  workspaceId?: string | null;
  requestId?: string;
  metadata?: Record<string, unknown>;
}) {
  const resolved = resolveError(context.error, { requestId: context.requestId });
  const safeLog = {
    timestamp: new Date().toISOString(),
    level: 'error',
    requestId: resolved.requestId,
    code: resolved.code,
    category: resolved.category,
    route: context.route,
    operation: context.operation,
    userId: context.userId || null,
    workspaceId: context.workspaceId || null,
    message: redactSensitive(context.error instanceof Error ? context.error.message : String(context.error)),
    metadata: redactSensitive(context.metadata || {}),
  };
  console.error('[OverlaySEO Error]', JSON.stringify(safeLog));
  return resolved;
}

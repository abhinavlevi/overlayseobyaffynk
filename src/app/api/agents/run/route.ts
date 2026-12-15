import { NextResponse } from 'next/server';
import { getActiveWorkspace } from '@/lib/supabase/workspace';
import { evaluateWorkspacePolicy } from '@/lib/saas/rbac';
import { checkRateLimit, getClientScopeKey } from '@/lib/security/rateLimit';
import { runAgentTask } from '@/lib/agents/orchestrator';
import { AGENT_REGISTRY } from '@/lib/agents/registry';
import type { AgentType } from '@/lib/agents/types';
import type { AIProviderId } from '@/lib/ai/providers';

export const maxDuration = 60;

export async function POST(req: Request) {
  const wantsStream = new URL(req.url).searchParams.get('stream') === '1';
  const ctx = await getActiveWorkspace();
  if (!ctx) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const perm = evaluateWorkspacePolicy({
    role: ctx.role,
    membershipStatus: ctx.membershipStatus,
    customPermissions: ctx.customPermissions,
    permission: 'ai:run',
  });
  if (!perm.allowed) {
    return NextResponse.json({ ok: false, error: perm.reason }, { status: 403 });
  }

  const rl = await checkRateLimit({
    scopeKey: getClientScopeKey(req, ctx.userId),
    endpoint: '/api/agents/run',
    limit: 20,
    windowSeconds: 60,
  });
  if (!rl.allowed) {
    return NextResponse.json({ ok: false, error: 'Agent rate limit reached. Wait a minute.' }, { status: 429 });
  }

  const body = await req.json().catch(() => ({}));
  const objective = String(body?.objective || '').trim().slice(0, 600);
  if (!objective) {
    return NextResponse.json({ ok: false, error: 'Please describe what you want the agent to do.' }, { status: 400 });
  }

  const rawAgent = String(body?.agentType || '').trim();
  const agentType = rawAgent && rawAgent in AGENT_REGISTRY ? (rawAgent as AgentType) : undefined;
  const targetUrl = typeof body?.targetUrl === 'string' ? body.targetUrl.trim() : undefined;
  const provider = ['anthropic', 'openai', 'google'].includes(String(body?.provider))
    ? (String(body.provider) as AIProviderId)
    : undefined;
  const model = typeof body?.model === 'string' ? body.model.trim() : undefined;

  if (wantsStream) {
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        const send = (obj: unknown) => {
          controller.enqueue(encoder.encode(`${JSON.stringify(obj)}\n`));
        };
        try {
          const result = await runAgentTask({
            workspaceId: ctx.workspaceId,
            userId: ctx.userId,
            role: ctx.role,
            membershipStatus: ctx.membershipStatus,
            customPermissions: ctx.customPermissions,
            objective,
            agentType,
            targetUrl,
            provider,
            model,
            emit: (message) => send({ type: 'progress', message }),
          });
          send({ type: 'result', data: result });
        } catch (err) {
          send({
            type: 'result',
            data: { ok: false, error: err instanceof Error ? err.message : 'Agent task failed.' },
          });
        } finally {
          controller.close();
        }
      },
    });
    return new Response(stream, {
      headers: {
        'Content-Type': 'application/x-ndjson; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
      },
    });
  }

  try {
    const result = await runAgentTask({
      workspaceId: ctx.workspaceId,
      userId: ctx.userId,
      role: ctx.role,
      membershipStatus: ctx.membershipStatus,
      customPermissions: ctx.customPermissions,
      objective,
      agentType,
      targetUrl,
      provider,
      model,
    });
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Agent task failed.' },
      { status: 500 }
    );
  }
}

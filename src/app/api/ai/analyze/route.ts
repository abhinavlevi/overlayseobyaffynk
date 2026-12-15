import { NextResponse } from 'next/server';
import { AIProviderId, DEFAULT_MODELS, runAICompletion } from '@/lib/ai/providers';
import { checkRateLimit, getClientScopeKey } from '@/lib/security/rateLimit';
import { getActiveWorkspace } from '@/lib/supabase/workspace';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { checkCanRunAiRequest } from '@/lib/saas/planLimits';
import { apiErrorResponse } from '@/lib/errors/apiResponse';
import { getWorkspaceAccessGate } from '@/lib/security/studioGate';
import { assertWorkspacePermission } from '@/lib/saas/rbac';
import { checkEntitlement } from '@/lib/saas/entitlements';

export async function POST(req: Request) {
  try {
    const ctx = await getActiveWorkspace();
    if (!ctx) {
      return NextResponse.json(
        { ok: false, error: 'Authentication required to use OverlaySEO AI features.' },
        { status: 401 }
      );
    }
    const perm = assertWorkspacePermission(ctx.role, 'ai:run');
    if (!perm.allowed) {
      return NextResponse.json({ ok: false, error: perm.reason }, { status: 403 });
    }
    const rl = await checkRateLimit({
      scopeKey: getClientScopeKey(req, ctx?.userId),
      endpoint: '/api/ai/analyze',
      limit: 30,
      windowSeconds: 60,
    });
    if (!rl.allowed) {
      return NextResponse.json(
        { ok: false, error: 'AI rate limit exceeded. Please wait before retrying.' },
        { status: 429 }
      );
    }

    const gate = await getWorkspaceAccessGate();
    if (!gate.studioUnlocked) {
      return NextResponse.json(
        {
          ok: false,
          code: gate.blockReasonCode || 'STUDIO_LOCKED',
          error: gate.blockReasonMessage || 'Visual Studio AI is locked until onboarding and 90% AI readiness are complete.',
        },
        { status: 403 }
      );
    }

    const planCheck = await checkEntitlement(ctx.workspaceId, 'ai_requests');
    if (!planCheck.allowed) {
      return NextResponse.json(
        { ok: false, code: 'PLAN_LIMIT_REACHED', error: planCheck.reason, entitlement: planCheck },
        { status: 403 }
      );
    }

    const body = await req.json();
    const action = body?.action as 'ask' | 'suggest';
    const provider = body?.provider as AIProviderId;
    const model = (body?.model as string) || DEFAULT_MODELS[provider];
    const apiKey = body?.apiKey as string | undefined;
    const siteContext = body?.siteContext || {};

    if (!['anthropic', 'openai', 'google'].includes(provider)) {
      return NextResponse.json({ ok: false, error: 'Select a valid AI provider in Settings.' }, { status: 400 });
    }

    if (action === 'ask') {
      const question = String(body?.question || '').trim();
      if (!question) {
        return NextResponse.json({ ok: false, error: 'Question is required.' }, { status: 400 });
      }

      const systemPrompt = [
        'You are OverlaySEO AI Analyst. Answer the user using ONLY the provided website audit context.',
        'Use plain, clear English so both beginners and SEO experts can act on it.',
        'Never invent traffic numbers, keyword rankings, backlinks, or AI citations.',
        'If a piece of data is missing from the context, state that it was not measured.',
      ].join(' ');

      const userPrompt = `Website Audit Context:\n${JSON.stringify(siteContext, null, 2)}\n\nUser Question: ${question}`;

      const result = await runAICompletion({
        provider,
        model,
        apiKey,
        systemPrompt,
        userPrompt,
        maxTokens: 650,
        temperature: 0.25,
      });

      if (ctx) {
        try {
          const supabase = await createSupabaseServerClient();
          await supabase.from('ai_usage').insert({
            workspace_id: ctx.workspaceId,
            user_id: ctx.userId,
            provider,
            model,
            request_type: 'ask',
            input_tokens: result.usage?.inputTokens || 0,
            output_tokens: result.usage?.outputTokens || 0,
            duration_ms: result.durationMs || 0,
            status: 'ok',
          });
        } catch {
          // Non-blocking usage logging
        }
      }

      return NextResponse.json({ ok: true, answer: result.text, usage: result.usage, durationMs: result.durationMs });
    }

    if (action === 'suggest') {
      const readinessScore = typeof body?.readinessScore === 'number' ? body.readinessScore : null;
      if (readinessScore !== null && readinessScore < 90) {
        return NextResponse.json(
          {
            ok: false,
            code: 'READINESS_BELOW_THRESHOLD',
            error: `AI Readiness is ${readinessScore}% (90% required for deep content optimization). Complete your business, audience, and brand voice profile in Onboarding first.`,
          },
          { status: 403 }
        );
      }

      const node = body?.node || {};
      const tone = String(body?.tone || 'professional');

      const systemPrompt = [
        'You are OverlaySEO Context-Aware Content Optimizer.',
        'Respect the element role, page section, and recommended word/character range.',
        'NEVER turn a short navigation label (1-3 words) or action button (1-4 words) into a long sentence.',
        'If the current wording is already clear and appropriately sized, recommend keeping it as-is.',
        'Return valid JSON only with keys: {"shouldKeep": boolean, "suggested": string, "reason": string}.',
      ].join(' ');

      const userPrompt = `Site Context:\n${JSON.stringify(siteContext)}\n\nElement:\n${JSON.stringify(node)}\n\nDesired Tone: ${tone}`;

      const result = await runAICompletion({
        provider,
        model,
        apiKey,
        systemPrompt,
        userPrompt,
        maxTokens: 350,
        temperature: 0.2,
      });

      let parsed: { shouldKeep?: boolean; suggested?: string; reason?: string } = {};
      try {
        const jsonMatch = result.text.match(/\{[\s\S]*\}/);
        parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : { suggested: result.text };
      } catch {
        parsed = { suggested: result.text };
      }

      if (ctx) {
        try {
          const supabase = await createSupabaseServerClient();
          await supabase.from('ai_usage').insert({
            workspace_id: ctx.workspaceId,
            user_id: ctx.userId,
            provider,
            model,
            request_type: 'suggest',
            input_tokens: result.usage?.inputTokens || 0,
            output_tokens: result.usage?.outputTokens || 0,
            duration_ms: result.durationMs || 0,
            status: 'ok',
          });
        } catch {
          // Non-blocking usage logging
        }
      }

      return NextResponse.json({
        ok: true,
        shouldKeep: Boolean(parsed.shouldKeep),
        suggested: parsed.suggested || node.current,
        reason: parsed.reason || 'Generated based on page structure and element role.',
        usage: result.usage,
        durationMs: result.durationMs,
      });
    }

    return NextResponse.json({ ok: false, error: 'Unknown action.' }, { status: 400 });
  } catch (err: unknown) {
    return apiErrorResponse(err, {
      route: '/api/ai/analyze',
      operation: 'ai_completion',
    });
  }
}

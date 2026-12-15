import { NextResponse } from 'next/server';
import { AIProviderId, DEFAULT_MODELS, runAICompletion } from '@/lib/ai/providers';
import { getActiveWorkspace } from '@/lib/supabase/workspace';

export async function POST(req: Request) {
  try {
    const ctx = await getActiveWorkspace();
    if (!ctx) {
      return NextResponse.json({ ok: false, error: 'Authentication required' }, { status: 401 });
    }
    const body = await req.json();
    const provider = body?.provider as AIProviderId;
    const model = (body?.model as string) || DEFAULT_MODELS[provider];
    const apiKey = body?.apiKey as string | undefined;

    if (!['anthropic', 'openai', 'google'].includes(provider)) {
      return NextResponse.json({ ok: false, error: 'Unsupported AI provider.' }, { status: 400 });
    }

    const result = await runAICompletion({
      provider,
      model,
      apiKey,
      systemPrompt: 'You are a connectivity check. Reply with exactly: OK',
      userPrompt: 'Ping',
      maxTokens: 10,
      temperature: 0,
    });

    return NextResponse.json({
      ok: true,
      provider: result.provider,
      model: result.model,
      durationMs: result.durationMs,
      usage: result.usage,
    });
  } catch (err: any) {
    return NextResponse.json(
      { ok: false, error: err?.message || 'Connection test failed.' },
      { status: 400 }
    );
  }
}

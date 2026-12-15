export type AIProviderId = 'anthropic' | 'openai' | 'google';

export interface AIProviderConfig {
  provider: AIProviderId;
  model: string;
  apiKey?: string;
}

export interface AICompletionRequest extends AIProviderConfig {
  systemPrompt: string;
  userPrompt: string;
  maxTokens?: number;
  temperature?: number;
}

export interface AICompletionResult {
  provider: AIProviderId;
  model: string;
  text: string;
  usage?: {
    inputTokens?: number;
    outputTokens?: number;
  };
  durationMs: number;
}

export const DEFAULT_MODELS: Record<AIProviderId, string> = {
  anthropic: 'claude-sonnet-4-20250514',
  openai: 'gpt-4o-mini',
  google: 'gemini-2.5-flash',
};

export function resolveApiKey(provider: AIProviderId, userKey?: string): string | null {
  const trimmed = userKey?.trim();
  if (trimmed) return trimmed;
  if (provider === 'anthropic') return process.env.ANTHROPIC_API_KEY || null;
  if (provider === 'openai') return process.env.OPENAI_API_KEY || null;
  if (provider === 'google') return process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || null;
  return null;
}

export async function runAICompletion(req: AICompletionRequest): Promise<AICompletionResult> {
  const start = Date.now();
  const model = req.model || DEFAULT_MODELS[req.provider];
  const apiKey = resolveApiKey(req.provider, req.apiKey);

  if (!apiKey) {
    throw new Error(
      `No API key configured for ${req.provider}. Add your key in Settings → AI Providers or set it in server environment variables.`
    );
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);

  try {
    if (req.provider === 'anthropic') {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model,
          max_tokens: req.maxTokens ?? 700,
          temperature: req.temperature ?? 0.3,
          system: req.systemPrompt,
          messages: [{ role: 'user', content: req.userPrompt }],
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error?.message || `Anthropic API error (${res.status})`);
      }
      const text = data?.content?.[0]?.text || '';
      return {
        provider: 'anthropic',
        model,
        text,
        usage: {
          inputTokens: data?.usage?.input_tokens,
          outputTokens: data?.usage?.output_tokens,
        },
        durationMs: Date.now() - start,
      };
    }

    if (req.provider === 'openai') {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          max_tokens: req.maxTokens ?? 700,
          temperature: req.temperature ?? 0.3,
          messages: [
            { role: 'system', content: req.systemPrompt },
            { role: 'user', content: req.userPrompt },
          ],
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error?.message || `OpenAI API error (${res.status})`);
      }
      const text = data?.choices?.[0]?.message?.content || '';
      return {
        provider: 'openai',
        model,
        text,
        usage: {
          inputTokens: data?.usage?.prompt_tokens,
          outputTokens: data?.usage?.completion_tokens,
        },
        durationMs: Date.now() - start,
      };
    }

    // Google Gemini
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(endpoint, {
      method: 'POST',
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: req.systemPrompt }] },
        contents: [{ role: 'user', parts: [{ text: req.userPrompt }] }],
        generationConfig: {
          maxOutputTokens: req.maxTokens ?? 700,
          temperature: req.temperature ?? 0.3,
        },
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data?.error?.message || `Gemini API error (${res.status})`);
    }
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    return {
      provider: 'google',
      model,
      text,
      usage: {
        inputTokens: data?.usageMetadata?.promptTokenCount,
        outputTokens: data?.usageMetadata?.candidatesTokenCount,
      },
      durationMs: Date.now() - start,
    };
  } finally {
    clearTimeout(timer);
  }
}

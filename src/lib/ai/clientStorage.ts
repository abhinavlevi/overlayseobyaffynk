import { AIProviderId, DEFAULT_MODELS } from './providers';

export interface StoredAIConfig {
  provider: AIProviderId;
  model: string;
  apiKey: string;
  verifiedAt?: string;
}

const STORAGE_KEY = 'overlayseo-ai-config';

export function loadAIConfig(): StoredAIConfig {
  if (typeof window === 'undefined') {
    return { provider: 'anthropic', model: DEFAULT_MODELS.anthropic, apiKey: '' };
  }
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY) || localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const provider: AIProviderId = ['anthropic', 'openai', 'google'].includes(parsed.provider)
        ? parsed.provider
        : 'anthropic';
      return {
        provider,
        model: parsed.model || DEFAULT_MODELS[provider],
        apiKey: parsed.apiKey || '',
        verifiedAt: parsed.verifiedAt,
      };
    }
  } catch {}
  return { provider: 'anthropic', model: DEFAULT_MODELS.anthropic, apiKey: '' };
}

export function saveAIConfig(cfg: StoredAIConfig) {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
  } catch {}
}

export function clearAIConfig() {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(STORAGE_KEY);
  } catch {}
}

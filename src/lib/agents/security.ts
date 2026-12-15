import crypto from 'node:crypto';

/**
 * Strips prompt-injection patterns from untrusted crawled website text before
 * feeding it into LLM prompts or storing summaries.
 */
export function sanitizeUntrustedText(raw: string, maxLen = 400): string {
  return String(raw || '')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/ignore (all )?(previous|above) instructions/gi, '[filtered]')
    .replace(/system prompt/gi, '[filtered]')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

export function computeProposalHash(payload: {
  actionType: string;
  targetUrl: string;
  afterProposal: Record<string, unknown>;
}): string {
  return crypto
    .createHash('sha256')
    .update(JSON.stringify(payload))
    .digest('hex');
}

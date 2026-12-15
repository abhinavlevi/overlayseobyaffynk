import test from 'node:test';
import assert from 'node:assert/strict';
import { AppError, resolveError } from '../src/lib/errors/registry.ts';
import { redactSensitive } from '../src/lib/errors/logger.ts';
import { withRetry } from '../src/lib/errors/retry.ts';

test('resolveError maps auth, crawler, AI, and rate-limit errors to customer-friendly guidance', () => {
  const invalidCreds = resolveError(new Error('Invalid login credentials'));
  assert.equal(invalidCreds.code, 'AUTH_INVALID_CREDENTIALS');
  assert.ok(invalidCreds.nextStep.length > 0);

  const unverified = resolveError(new Error('Email not confirmed'));
  assert.equal(unverified.code, 'AUTH_EMAIL_UNVERIFIED');

  const rate = resolveError(new Error('Too many requests'), { status: 429 });
  assert.equal(rate.code, 'RATE_LIMITED');
  assert.equal(rate.retryable, true);

  const ssrf = resolveError(new Error('Private IP addresses are blocked.'));
  assert.equal(ssrf.code, 'CRAWL_SSRF_BLOCKED');
  assert.equal(ssrf.retryable, false);

  const aiLimit = resolveError(new AppError('PLAN_LIMIT_REACHED'));
  assert.equal(aiLimit.code, 'PLAN_LIMIT_REACHED');
  assert.equal(aiLimit.status, 403);
});

test('resolveError never leaks raw SQL or stack traces to customers', () => {
  const sqlLeak = resolveError(new Error('ERROR: relation "public.users" does not exist at /app/db.ts:42'));
  assert.equal(sqlLeak.message.includes('public.users'), false);
  assert.equal(sqlLeak.message.includes('/app/db.ts'), false);
});

test('redactSensitive strips secrets, tokens, and passwords from error logs', () => {
  const scrubbed = redactSensitive({
    password: 'MySecretPassword123',
    apiKey: 'sk-1234567890abcdef',
    nested: { authorization: 'Bearer ovseo_mcp_secret12345' },
    note: 'Failed with token sbp_abcdef123456',
  }) as Record<string, unknown>;

  assert.equal(scrubbed.password, '[REDACTED]');
  assert.equal(scrubbed.apiKey, '[REDACTED]');
  assert.equal((scrubbed.nested as Record<string, unknown>).authorization, '[REDACTED]');
  assert.equal(String(scrubbed.note).includes('sbp_abcdef123456'), false);
});

test('withRetry retries transient errors and respects shouldRetry=false', async () => {
  let attempts = 0;
  const val = await withRetry(
    async () => {
      attempts++;
      if (attempts < 2) throw new Error('Transient network glitch');
      return 'ok';
    },
    { retries: 2, baseDelayMs: 5 }
  );
  assert.equal(val, 'ok');
  assert.equal(attempts, 2);

  let nonRetryAttempts = 0;
  await assert.rejects(() =>
    withRetry(
      async () => {
        nonRetryAttempts++;
        throw new Error('Fatal validation');
      },
      { retries: 3, baseDelayMs: 5, shouldRetry: () => false }
    )
  );
  assert.equal(nonRetryAttempts, 1);
});

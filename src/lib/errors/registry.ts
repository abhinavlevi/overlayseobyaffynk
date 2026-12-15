export type ErrorCategory =
  | 'auth'
  | 'validation'
  | 'permission'
  | 'ai'
  | 'crawler'
  | 'storage'
  | 'billing'
  | 'mcp'
  | 'network'
  | 'internal';

export type ErrorCode =
  | 'AUTH_INVALID_CREDENTIALS'
  | 'AUTH_EMAIL_UNVERIFIED'
  | 'AUTH_RATE_LIMITED'
  | 'AUTH_USER_EXISTS'
  | 'AUTH_SESSION_EXPIRED'
  | 'AUTH_UNAVAILABLE'
  | 'VALIDATION_ERROR'
  | 'INVALID_URL'
  | 'INVALID_EMAIL'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'PLAN_LIMIT_REACHED'
  | 'READINESS_BELOW_THRESHOLD'
  | 'AI_KEY_MISSING'
  | 'AI_PROVIDER_ERROR'
  | 'AI_TIMEOUT'
  | 'AI_INVALID_RESPONSE'
  | 'CRAWL_SSRF_BLOCKED'
  | 'CRAWL_UNREACHABLE'
  | 'CRAWL_BLOCKED'
  | 'CRAWL_TIMEOUT'
  | 'CRAWL_TOO_LARGE'
  | 'STORAGE_TOO_LARGE'
  | 'STORAGE_UNSUPPORTED_TYPE'
  | 'STORAGE_FORBIDDEN'
  | 'STORAGE_FAILED'
  | 'MCP_AUTH_FAILED'
  | 'RATE_LIMITED'
  | 'NETWORK_ERROR'
  | 'INTERNAL_ERROR';

export interface ResolvedError {
  code: ErrorCode;
  category: ErrorCategory;
  title: string;
  message: string;
  why?: string;
  nextStep: string;
  retryable: boolean;
  status: number;
  requestId: string;
}

export class AppError extends Error {
  readonly code: ErrorCode;
  readonly status: number;
  readonly why?: string;
  readonly nextStep?: string;
  readonly retryable?: boolean;

  constructor(
    code: ErrorCode,
    message?: string,
    opts?: { status?: number; why?: string; nextStep?: string; retryable?: boolean }
  ) {
    super(message || ERROR_CATALOG[code].message);
    this.code = code;
    this.status = opts?.status ?? ERROR_CATALOG[code].status;
    this.why = opts?.why;
    this.nextStep = opts?.nextStep;
    this.retryable = opts?.retryable;
  }
}

interface CatalogEntry {
  category: ErrorCategory;
  title: string;
  message: string;
  why: string;
  nextStep: string;
  retryable: boolean;
  status: number;
}

export const ERROR_CATALOG: Record<ErrorCode, CatalogEntry> = {
  AUTH_INVALID_CREDENTIALS: {
    category: 'auth',
    title: 'Sign-in details did not match',
    message: "That email and password combination doesn't match.",
    why: 'The email or password entered did not match an active account.',
    nextStep: 'Check your email and password, or use Forgot password to reset access.',
    retryable: true,
    status: 401,
  },
  AUTH_EMAIL_UNVERIFIED: {
    category: 'auth',
    title: 'Email verification required',
    message: "Your email hasn't been verified yet.",
    why: 'Account access requires confirming your email address first.',
    nextStep: 'Check your inbox (and spam folder) for the verification link.',
    retryable: false,
    status: 403,
  },
  AUTH_RATE_LIMITED: {
    category: 'auth',
    title: 'Too many attempts',
    message: 'Too many authentication attempts. Please wait a moment before trying again.',
    why: 'Temporary rate protection was triggered to keep your account safe.',
    nextStep: 'Wait 60 seconds and try again.',
    retryable: true,
    status: 429,
  },
  AUTH_USER_EXISTS: {
    category: 'auth',
    title: 'Account already exists',
    message: 'An account with this email address is already registered.',
    why: 'This email is already linked to an OverlaySEO account.',
    nextStep: 'Sign in with your existing password or use Forgot password to recover access.',
    retryable: false,
    status: 409,
  },
  AUTH_SESSION_EXPIRED: {
    category: 'auth',
    title: 'Session expired',
    message: 'Your session has expired. Please sign in again to continue.',
    why: 'For security, authentication sessions expire after inactivity.',
    nextStep: 'Sign in again to resume where you left off.',
    retryable: false,
    status: 401,
  },
  AUTH_UNAVAILABLE: {
    category: 'auth',
    title: 'Authentication service unavailable',
    message: "We couldn't reach the authentication service.",
    why: 'There was a temporary connection issue reaching the auth provider.',
    nextStep: 'Check your internet connection and retry in a few seconds.',
    retryable: true,
    status: 503,
  },
  VALIDATION_ERROR: {
    category: 'validation',
    title: 'Check your input',
    message: 'Some required details are missing or formatted incorrectly.',
    why: 'One or more fields did not pass validation.',
    nextStep: 'Review the highlighted fields and submit again.',
    retryable: false,
    status: 400,
  },
  INVALID_URL: {
    category: 'validation',
    title: 'Invalid website URL',
    message: 'Enter a valid public website address (for example, yourwebsite.com).',
    why: 'The URL could not be parsed as a public HTTP or HTTPS address.',
    nextStep: 'Check for typos and try verifying the domain again.',
    retryable: false,
    status: 400,
  },
  INVALID_EMAIL: {
    category: 'validation',
    title: 'Invalid email address',
    message: 'Please enter a valid email address.',
    why: 'The email format is incomplete.',
    nextStep: 'Enter an email such as name@company.com.',
    retryable: false,
    status: 400,
  },
  UNAUTHORIZED: {
    category: 'permission',
    title: 'Sign in required',
    message: 'Please sign in to access this workspace feature.',
    why: 'No active authenticated session was found.',
    nextStep: 'Sign in to continue.',
    retryable: false,
    status: 401,
  },
  FORBIDDEN: {
    category: 'permission',
    title: 'Permission denied',
    message: 'You do not have permission to perform this action in this workspace.',
    why: 'Your workspace role does not allow this operation.',
    nextStep: 'Ask a workspace owner or admin for access.',
    retryable: false,
    status: 403,
  },
  PLAN_LIMIT_REACHED: {
    category: 'billing',
    title: 'Plan limit reached',
    message: 'You have reached the usage allowance for your current plan.',
    why: 'Your workspace hit its monthly AI request or website limit.',
    nextStep: 'Upgrade your plan or wait until your monthly allowance resets.',
    retryable: false,
    status: 403,
  },
  READINESS_BELOW_THRESHOLD: {
    category: 'ai',
    title: 'More website context needed',
    message: 'AI Readiness must reach 90% before deep content optimization unlocks.',
    why: 'OverlaySEO needs confirmed business, audience, voice, and crawl context to avoid generic suggestions.',
    nextStep: 'Complete the remaining onboarding steps to reach 90%.',
    retryable: false,
    status: 403,
  },
  AI_KEY_MISSING: {
    category: 'ai',
    title: 'AI provider not connected',
    message: "Your AI provider isn't connected yet.",
    why: 'No API key is configured for the selected AI provider.',
    nextStep: 'Open Settings to connect OpenAI, Anthropic, or Google Gemini.',
    retryable: false,
    status: 400,
  },
  AI_PROVIDER_ERROR: {
    category: 'ai',
    title: 'AI provider request failed',
    message: 'The AI provider could not complete this request.',
    why: 'The provider returned an authentication, quota, or model error.',
    nextStep: 'Verify your API key and model selection in Settings, then retry.',
    retryable: true,
    status: 502,
  },
  AI_TIMEOUT: {
    category: 'ai',
    title: 'AI request timed out',
    message: 'The AI provider took too long to respond.',
    why: 'The model or network connection was slow under load.',
    nextStep: 'Wait a moment and retry, or try a faster model in Settings.',
    retryable: true,
    status: 504,
  },
  AI_INVALID_RESPONSE: {
    category: 'ai',
    title: 'Unusable AI response',
    message: 'The AI response could not be validated cleanly.',
    why: 'The model returned malformed structured output.',
    nextStep: 'Retry the request or switch models in Settings.',
    retryable: true,
    status: 502,
  },
  CRAWL_SSRF_BLOCKED: {
    category: 'crawler',
    title: 'Private address blocked',
    message: 'Localhost, internal hostnames, and private IP addresses cannot be crawled.',
    why: 'Security protections prevent crawling non-public network addresses.',
    nextStep: 'Enter a publicly reachable website domain.',
    retryable: false,
    status: 422,
  },
  CRAWL_UNREACHABLE: {
    category: 'crawler',
    title: 'Website unreachable',
    message: 'We could not connect to that website.',
    why: 'The domain may not exist, DNS failed, or the server did not respond.',
    nextStep: 'Confirm the URL opens in a browser and try again.',
    retryable: true,
    status: 422,
  },
  CRAWL_BLOCKED: {
    category: 'crawler',
    title: 'Automated crawling blocked',
    message: 'The target website declined our crawler request.',
    why: 'A firewall, bot rule, or HTTP 403/429 response blocked automated access.',
    nextStep: 'Try another public page on the site or allow OverlaySEO in your WAF.',
    retryable: false,
    status: 422,
  },
  CRAWL_TIMEOUT: {
    category: 'crawler',
    title: 'Website took too long to respond',
    message: 'The crawl timed out waiting for the website.',
    why: 'The target server did not respond within the 10-second timeout.',
    nextStep: 'Retry in a few moments when the site responds faster.',
    retryable: true,
    status: 504,
  },
  CRAWL_TOO_LARGE: {
    category: 'crawler',
    title: 'Page exceeds size limit',
    message: 'This page exceeds the 5 MB crawl limit.',
    why: 'The HTML payload is unusually large for safe parsing.',
    nextStep: 'Try scanning a lighter landing page or subpage.',
    retryable: false,
    status: 422,
  },
  STORAGE_TOO_LARGE: {
    category: 'storage',
    title: 'File too large',
    message: 'This file exceeds the maximum allowed upload size.',
    why: 'Avatars are limited to 5 MB and workspace files to 10 MB.',
    nextStep: 'Compress or choose a smaller file and upload again.',
    retryable: false,
    status: 400,
  },
  STORAGE_UNSUPPORTED_TYPE: {
    category: 'storage',
    title: 'Unsupported file format',
    message: 'This file type is not allowed in the selected bucket.',
    why: 'Only verified image, PDF, CSV, Markdown, JSON, and text formats are permitted.',
    nextStep: 'Choose a supported file format and retry.',
    retryable: false,
    status: 400,
  },
  STORAGE_FORBIDDEN: {
    category: 'storage',
    title: 'File access denied',
    message: 'You do not have permission to access or modify this file.',
    why: 'Files are scoped to your authenticated workspace.',
    nextStep: 'Switch to an authorized workspace or sign in again.',
    retryable: false,
    status: 403,
  },
  STORAGE_FAILED: {
    category: 'storage',
    title: 'File operation failed',
    message: 'We could not complete the file operation.',
    why: 'Storage returned an unexpected response.',
    nextStep: 'Your local file is untouched — please retry.',
    retryable: true,
    status: 500,
  },
  MCP_AUTH_FAILED: {
    category: 'mcp',
    title: 'MCP authentication failed',
    message: 'The MCP access token is missing, invalid, or revoked.',
    why: 'External AI clients require an active workspace MCP token.',
    nextStep: 'Generate a new MCP token in Settings and update your client.',
    retryable: false,
    status: 401,
  },
  RATE_LIMITED: {
    category: 'permission',
    title: 'Slow down for a moment',
    message: 'Too many requests in a short window. Please wait a minute and retry.',
    why: 'Distributed rate limiting protects workspace stability.',
    nextStep: 'Wait 60 seconds before retrying.',
    retryable: true,
    status: 429,
  },
  NETWORK_ERROR: {
    category: 'network',
    title: 'Connection interrupted',
    message: 'We could not reach the server.',
    why: 'Your network connection may be offline or unstable.',
    nextStep: 'Check your connection and retry.',
    retryable: true,
    status: 503,
  },
  INTERNAL_ERROR: {
    category: 'internal',
    title: 'Unexpected error',
    message: 'We could not complete your request right now.',
    why: 'An unexpected server error occurred.',
    nextStep: 'Please retry. If the issue persists, share the Request ID with support.',
    retryable: true,
    status: 500,
  },
};

export function createRequestId(): string {
  return `req_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function inferCodeFromMessage(msg: string, httpStatus?: number): ErrorCode {
  const lower = msg.toLowerCase();
  if (httpStatus === 429 || lower.includes('rate limit') || lower.includes('too many')) return 'RATE_LIMITED';
  if (lower.includes('invalid login credentials')) return 'AUTH_INVALID_CREDENTIALS';
  if (lower.includes('email not confirmed') || lower.includes('not verified')) return 'AUTH_EMAIL_UNVERIFIED';
  if (lower.includes('already registered') || lower.includes('already exists')) return 'AUTH_USER_EXISTS';
  if (lower.includes('private ip') || lower.includes('localhost') || lower.includes('private network')) return 'CRAWL_SSRF_BLOCKED';
  if (lower.includes('5 mb') || lower.includes('size limit')) return 'CRAWL_TOO_LARGE';
  if (lower.includes('http 403') || lower.includes('http 429') || lower.includes('blocked')) return 'CRAWL_BLOCKED';
  if (lower.includes('abort') || lower.includes('timed out') || lower.includes('timeout')) return 'CRAWL_TIMEOUT';
  if (lower.includes('api key') || lower.includes('configure')) return 'AI_KEY_MISSING';
  if (lower.includes('plan') && lower.includes('limit')) return 'PLAN_LIMIT_REACHED';
  if (lower.includes('readiness')) return 'READINESS_BELOW_THRESHOLD';
  if (lower.includes('fetch failed') || lower.includes('network')) return 'NETWORK_ERROR';
  if (httpStatus === 401) return 'UNAUTHORIZED';
  if (httpStatus === 403) return 'FORBIDDEN';
  return 'INTERNAL_ERROR';
}

export function resolveError(
  err: unknown,
  opts?: { code?: ErrorCode; status?: number; requestId?: string; message?: string }
): ResolvedError {
  const requestId = opts?.requestId || createRequestId();

  if (err instanceof AppError) {
    const entry = ERROR_CATALOG[err.code];
    return {
      code: err.code,
      category: entry.category,
      title: entry.title,
      message: err.message || entry.message,
      why: err.why || entry.why,
      nextStep: err.nextStep || entry.nextStep,
      retryable: err.retryable ?? entry.retryable,
      status: err.status,
      requestId,
    };
  }

  const rawMsg =
    err instanceof Error
      ? err.message
      : typeof err === 'object' && err && 'error' in err
      ? String((err as { error?: unknown }).error || '')
      : typeof err === 'string'
      ? err
      : '';

  const code = opts?.code || inferCodeFromMessage(rawMsg, opts?.status);
  const entry = ERROR_CATALOG[code];

  // Never leak raw SQL/stack traces to customer-facing message
  const looksUnsafe = /sql|postgres|syntax error|stack|relation "|column "|at \/|econnrefused/i.test(rawMsg);
  const safeMessage = opts?.message || (!looksUnsafe && rawMsg.trim().length > 0 && rawMsg.length < 220 ? rawMsg : entry.message);

  return {
    code,
    category: entry.category,
    title: entry.title,
    message: safeMessage,
    why: entry.why,
    nextStep: entry.nextStep,
    retryable: entry.retryable,
    status: opts?.status || entry.status,
    requestId,
  };
}

export interface PlatformDetectionResult {
  platform: string;
  supported: boolean;
  supportNote?: string;
}

export function detectWebsitePlatform(html: string, hostname = ''): PlatformDetectionResult {
  const lower = html.toLowerCase();
  const host = hostname.toLowerCase();

  // Unsupported / limited client-rendered builders
  if (lower.includes('wixstatic.com') || lower.includes('x-wix-') || host.endsWith('.wixsite.com')) {
    return {
      platform: 'Wix',
      supported: false,
      supportNote:
        'Wix sites rely on proprietary client-side rendering and restricted markup. OverlaySEO does not fully support Wix yet.',
    };
  }
  if (
    host.endsWith('.carrd.co') ||
    lower.includes('carrd.co') ||
    lower.includes('data-carrd') ||
    lower.includes('assets.carrd.co')
  ) {
    return {
      platform: 'Carrd',
      supported: false,
      supportNote:
        'Carrd sites use a single-bundle builder format that OverlaySEO does not fully support yet.',
    };
  }
  if (lower.includes('static1.squarespace.com') || lower.includes('squarespace-cdn.com')) {
    return {
      platform: 'Squarespace',
      supported: false,
      supportNote:
        'Squarespace templates restrict live DOM injection. OverlaySEO does not fully support Squarespace yet.',
    };
  }
  if (lower.includes('framerusercontent.com') || lower.includes('data-framer-')) {
    return {
      platform: 'Framer',
      supported: false,
      supportNote:
        'Framer sites use dynamic hydrated canvases that OverlaySEO does not fully support yet.',
    };
  }
  if (lower.includes('bubbleapps.io') || lower.includes('bubble.io/')) {
    return {
      platform: 'Bubble',
      supported: false,
      supportNote:
        'Bubble apps render dynamically at runtime and are not yet supported by OverlaySEO.',
    };
  }

  // Supported platforms
  if (lower.includes('wp-content') || lower.includes('wp-includes') || lower.includes('wp-json')) {
    return { platform: 'WordPress', supported: true };
  }
  if (lower.includes('__next_data__') || lower.includes('/_next/static')) {
    return { platform: 'Next.js', supported: true };
  }
  if (lower.includes('cdn.shopify.com') || lower.includes('shopify-section')) {
    return { platform: 'Shopify', supported: true };
  }
  if (lower.includes('w-webflow-badge') || lower.includes('data-wf-site')) {
    return { platform: 'Webflow', supported: true };
  }
  if (lower.includes('ghost-url') || lower.includes('content="ghost')) {
    return { platform: 'Ghost', supported: true };
  }

  return { platform: 'Custom Web', supported: true };
}

export function diagnoseCrawlFailure(status: number, html: string, errorMessage?: string): string {
  const lower = (html || '').toLowerCase();
  if (
    status === 403 ||
    status === 429 ||
    lower.includes('cf-browser-verification') ||
    lower.includes('just a moment...') ||
    lower.includes('attention required! | cloudflare')
  ) {
    return `Blocked by website firewall or bot protection (HTTP ${status || 403}).`;
  }
  if (status === 401) {
    return 'This website requires authentication (HTTP 401), so public crawlers cannot read it.';
  }
  if (status === 404) {
    return 'The homepage URL returned HTTP 404 (Not Found). Check the URL.';
  }
  if (status >= 500) {
    return `The website server returned an error (HTTP ${status}).`;
  }
  if (errorMessage) {
    const msg = errorMessage.toLowerCase();
    if (msg.includes('nghttp2_protocol_error')) {
      return 'The website server or firewall closed the HTTP/2 connection (NGHTTP2_PROTOCOL_ERROR), likely due to datacenter or bot filtering.';
    }
    if (msg.includes('timed out') || msg.includes('abort')) {
      return 'Connection timed out while waiting for the website to respond.';
    }
    if (msg.includes('enotfound')) {
      return 'Domain name could not be resolved via DNS.';
    }
    if (msg.includes('econnreset') || msg.includes('socket hang up')) {
      return 'The target server closed the connection unexpectedly (ECONNRESET).';
    }
    return errorMessage;
  }
  if (!html || html.trim().length < 40) {
    return 'The website returned an empty or minimal response without readable HTML content.';
  }
  return 'The website could not be crawled right now.';
}

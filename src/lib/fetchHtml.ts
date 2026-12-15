import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

export interface FetchHtmlResult {
  html: string;
  status: number;
  finalUrl: string;
}

const DEFAULT_UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';

/**
 * Fetches HTML for a target URL. Uses native fetch first, then falls back to
 * system curl (macOS SecureTransport) when Node's TLS trust store rejects a chain.
 */
export async function fetchHtml(targetUrl: string): Promise<FetchHtmlResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);

  try {
    const res = await fetch(targetUrl, {
      signal: controller.signal,
      redirect: 'follow',
      headers: {
        'User-Agent': DEFAULT_UA,
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
      },
    });
    clearTimeout(timer);
    const html = await res.text();
    return { html, status: res.status, finalUrl: res.url || targetUrl };
  } catch (err) {
    clearTimeout(timer);
    // Fallback to system curl which uses OS keychain certificates
    try {
      const marker = '__AFFYNK_STATUS__:';
      const { stdout } = await execFileAsync(
        'curl',
        [
          '-sSL',
          '--max-time',
          '10',
          '-A',
          DEFAULT_UA,
          '-H',
          'Accept: text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          '-w',
          `\n${marker}%{http_code}`,
          targetUrl,
        ],
        { maxBuffer: 10 * 1024 * 1024 }
      );
      const idx = stdout.lastIndexOf(`\n${marker}`);
      if (idx !== -1) {
        const html = stdout.slice(0, idx);
        const status = parseInt(stdout.slice(idx + marker.length + 1).trim(), 10) || 200;
        return { html, status, finalUrl: targetUrl };
      }
      return { html: stdout, status: 200, finalUrl: targetUrl };
    } catch (curlErr: any) {
      throw new Error(curlErr?.message || (err as Error)?.message || 'Failed to fetch target URL');
    }
  }
}

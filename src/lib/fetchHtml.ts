import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { validatePublicUrl } from '@/lib/security/urlGuard';

const execFileAsync = promisify(execFile);

export interface FetchHtmlResult {
  html: string;
  status: number;
  finalUrl: string;
}

const DEFAULT_UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';

const MAX_HTML_BYTES = 5 * 1024 * 1024; // 5 MB safety cap
const MAX_REDIRECTS = 3;

/**
 * Fetches HTML for a target URL with SSRF validation on every redirect hop
 * and a 5 MB response size limit.
 */
export async function fetchHtml(targetUrl: string): Promise<FetchHtmlResult> {
  let currentUrl = (await validatePublicUrl(targetUrl)).toString();

  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);

    try {
      const res = await fetch(currentUrl, {
        signal: controller.signal,
        redirect: 'manual',
        headers: {
          'User-Agent': DEFAULT_UA,
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.9',
        },
      });
      clearTimeout(timer);

      if (res.status >= 300 && res.status < 400) {
        const location = res.headers.get('location');
        if (!location || hop === MAX_REDIRECTS) {
          return { html: '', status: res.status, finalUrl: currentUrl };
        }
        const nextUrl = new URL(location, currentUrl).toString();
        currentUrl = (await validatePublicUrl(nextUrl)).toString();
        continue;
      }

      const contentLength = Number(res.headers.get('content-length') || 0);
      if (contentLength > MAX_HTML_BYTES) {
        throw new Error('Target page exceeds 5 MB maximum crawl limit.');
      }

      const buf = await res.arrayBuffer();
      if (buf.byteLength > MAX_HTML_BYTES) {
        throw new Error('Target page exceeds 5 MB maximum crawl limit.');
      }

      const html = new TextDecoder('utf-8', { fatal: false }).decode(buf);
      return { html, status: res.status, finalUrl: currentUrl };
    } catch (err) {
      clearTimeout(timer);
      if (err instanceof Error && (err.message.includes('blocked') || err.message.includes('private') || err.message.includes('5 MB'))) {
        throw err;
      }
      // Fallback to system curl (without -L to prevent unvalidated redirects) when Node TLS rejects OS chain
      try {
        const marker = '__AFFYNK_STATUS__:';
        const { stdout } = await execFileAsync(
          'curl',
          [
            '-sS',
            '--max-time',
            '10',
            '--max-filesize',
            String(MAX_HTML_BYTES),
            '-A',
            DEFAULT_UA,
            '-H',
            'Accept: text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            '-w',
            `\n${marker}%{http_code}`,
            currentUrl,
          ],
          { maxBuffer: MAX_HTML_BYTES + 4096 }
        );
        const idx = stdout.lastIndexOf(`\n${marker}`);
        if (idx !== -1) {
          const html = stdout.slice(0, idx);
          const status = parseInt(stdout.slice(idx + marker.length + 1).trim(), 10) || 200;
          return { html, status, finalUrl: currentUrl };
        }
      } catch {
        // Fall through to throw original error
      }
      throw err instanceof Error ? err : new Error('Failed to fetch target URL');
    }
  }

  return { html: '', status: 310, finalUrl: currentUrl };
}

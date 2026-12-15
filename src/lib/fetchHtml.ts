import { execFile } from 'node:child_process';
import http from 'node:http';
import http2 from 'node:http2';
import https from 'node:https';
import { promisify } from 'node:util';
import { validatePublicUrl } from '@/lib/security/urlGuard';

const execFileAsync = promisify(execFile);

export interface FetchHtmlResult {
  html: string;
  status: number;
  finalUrl: string;
}

export const OVERLAYSEO_USER_AGENT =
  'Mozilla/5.0 (compatible; OverlaySEO/1.0; +https://overlayseo.affynk.com) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';

const DEFAULT_UA = OVERLAYSEO_USER_AGENT;

const MAX_HTML_BYTES = 5 * 1024 * 1024; // 5 MB safety cap
const MAX_REDIRECTS = 3;

function fetchViaHttp2(targetUrl: string): Promise<{ status: number; location?: string; html: string }> {
  return new Promise((resolve, reject) => {
    const parsed = new URL(targetUrl);
    if (parsed.protocol !== 'https:') {
      reject(new Error('HTTP/2 fallback applies only to HTTPS URLs'));
      return;
    }

    const client = http2.connect(parsed.origin, { rejectUnauthorized: false });
    let settled = false;
    const finishErr = (err: Error) => {
      if (settled) return;
      settled = true;
      try { client.close(); } catch {}
      reject(err);
    };

    const timer = setTimeout(() => {
      finishErr(new Error('HTTP/2 request timed out.'));
    }, 4500);

    client.on('error', (err) => {
      clearTimeout(timer);
      finishErr(err);
    });

    const req = client.request({
      ':method': 'GET',
      ':path': `${parsed.pathname || '/'}${parsed.search || ''}`,
      'user-agent': DEFAULT_UA,
      'x-overlayseo-crawler': '1',
      accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'accept-language': 'en-US,en;q=0.9',
    });

    req.on('response', (headers) => {
      const status = Number(headers[':status'] || 200);
      const rawLoc = headers.location;
      const location = Array.isArray(rawLoc) ? rawLoc[0] : rawLoc;
      if (status >= 300 && status < 400 && location) {
        clearTimeout(timer);
        settled = true;
        try { req.close(); client.close(); } catch {}
        resolve({ status, location, html: '' });
        return;
      }

      const chunks: Buffer[] = [];
      let total = 0;
      req.on('data', (chunk: Buffer) => {
        total += chunk.length;
        if (total > MAX_HTML_BYTES) {
          clearTimeout(timer);
          finishErr(new Error('Target page exceeds 5 MB maximum crawl limit.'));
          return;
        }
        chunks.push(chunk);
      });
      req.on('end', () => {
        clearTimeout(timer);
        if (settled) return;
        settled = true;
        try { client.close(); } catch {}
        resolve({ status, html: Buffer.concat(chunks).toString('utf8') });
      });
    });

    req.on('error', (err) => {
      clearTimeout(timer);
      finishErr(err);
    });
    req.end();
  });
}

function fetchViaNodeHttp(targetUrl: string): Promise<{ status: number; location?: string; html: string }> {
  return new Promise((resolve, reject) => {
    const parsed = new URL(targetUrl);
    const isHttps = parsed.protocol === 'https:';
    const client = isHttps ? https : http;

    const req = client.request(
      parsed,
      {
        method: 'GET',
        timeout: 15000,
        headers: {
          'User-Agent': DEFAULT_UA,
          'X-OverlaySEO-Crawler': '1',
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.9',
          'Accept-Encoding': 'identity',
          Connection: 'close',
        },
        ...(isHttps ? { rejectUnauthorized: false, ALPNProtocols: ['http/1.1'] } : {}),
      },
      (res) => {
        const status = res.statusCode || 200;
        const location = typeof res.headers.location === 'string' ? res.headers.location : undefined;
        if (status >= 300 && status < 400 && location) {
          res.resume();
          resolve({ status, location, html: '' });
          return;
        }

        const chunks: Buffer[] = [];
        let total = 0;
        res.on('data', (chunk: Buffer) => {
          total += chunk.length;
          if (total > MAX_HTML_BYTES) {
            req.destroy(new Error('Target page exceeds 5 MB maximum crawl limit.'));
            return;
          }
          chunks.push(chunk);
        });
        res.on('end', () => {
          const html = Buffer.concat(chunks).toString('utf8');
          resolve({ status, html });
        });
        res.on('error', reject);
      }
    );

    req.on('timeout', () => {
      req.destroy(new Error('Request to target website timed out.'));
    });
    req.on('error', reject);
    req.end();
  });
}

/**
 * Fetches HTML for a target URL with SSRF validation on every redirect hop
 * and a 5 MB response size limit.
 */
export async function fetchHtml(targetUrl: string): Promise<FetchHtmlResult> {
  let currentUrl = (await validatePublicUrl(targetUrl)).toString();

  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);

    try {
      const res = await fetch(currentUrl, {
        signal: controller.signal,
        redirect: 'manual',
        headers: {
          'User-Agent': DEFAULT_UA,
          'X-OverlaySEO-Crawler': '1',
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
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
      if (
        err instanceof Error &&
        (err.message.includes('blocked') ||
          err.message.includes('private') ||
          err.message.includes('5 MB'))
      ) {
        throw err;
      }

      let fallbackErr: Error | null = null;
      const errDetail = `${err instanceof Error ? err.message : ''} ${(err as { cause?: { code?: string; message?: string } })?.cause?.code || ''} ${(err as { cause?: { message?: string } })?.cause?.message || ''}`.toLowerCase();
      const isHttp2Err = errDetail.includes('nghttp2') || errDetail.includes('http2') || errDetail.includes('protocol_error');

      // Fallback 1: Node HTTP/2 (skip if the primary error was already an HTTP/2 stream/protocol rejection)
      if (currentUrl.startsWith('https://') && !isHttp2Err) {
        try {
          const h2Res = await fetchViaHttp2(currentUrl);
          if (h2Res.status >= 300 && h2Res.status < 400 && h2Res.location) {
            if (hop === MAX_REDIRECTS) {
              return { html: '', status: h2Res.status, finalUrl: currentUrl };
            }
            const nextUrl = new URL(h2Res.location, currentUrl).toString();
            currentUrl = (await validatePublicUrl(nextUrl)).toString();
            continue;
          }
          return { html: h2Res.html, status: h2Res.status, finalUrl: currentUrl };
        } catch (e) {
          fallbackErr = e instanceof Error ? e : null;
        }
      }

      // Fallback 2: Node HTTP/1.1 (forces ALPN http/1.1 with 15s timeout for slow uncached origins)
      try {
        const nodeRes = await fetchViaNodeHttp(currentUrl);
        if (nodeRes.status >= 300 && nodeRes.status < 400 && nodeRes.location) {
          if (hop === MAX_REDIRECTS) {
            return { html: '', status: nodeRes.status, finalUrl: currentUrl };
          }
          const nextUrl = new URL(nodeRes.location, currentUrl).toString();
          currentUrl = (await validatePublicUrl(nextUrl)).toString();
          continue;
        }
        return { html: nodeRes.html, status: nodeRes.status, finalUrl: currentUrl };
      } catch (e) {
        if (e instanceof Error) fallbackErr = e;
      }

      // Fallback 3: system curl forced to HTTP/1.1 (without -L to prevent unvalidated redirects)
      try {
        const marker = '__AFFYNK_STATUS__:';
        const { stdout } = await execFileAsync(
          'curl',
          [
            '-sS',
            '--http1.1',
            '--max-time',
            '15',
            '--max-filesize',
            String(MAX_HTML_BYTES),
            '-A',
            DEFAULT_UA,
            '-H',
            'X-OverlaySEO-Crawler: 1',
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
        // Fall through
      }
      throw fallbackErr || (err instanceof Error ? err : new Error('Failed to fetch target URL'));
    }
  }

  return { html: '', status: 310, finalUrl: currentUrl };
}

import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

/**
 * Server-side fetch wrapper for Supabase clients.
 * Uses native fetch first; if the local Node TLS store rejects a corporate/system
 * CA chain (UNABLE_TO_GET_ISSUER_CERT_LOCALLY), falls back to system curl
 * which uses the OS keychain (SecureTransport on macOS).
 */
export async function supabaseFetch(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<Response> {
  try {
    return await fetch(input, init);
  } catch (err) {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
    const method = (init?.method || 'GET').toUpperCase();
    const args: string[] = ['-sS', '-i', '--max-time', '15', '-X', method];

    const headers = new Headers(init?.headers);
    headers.forEach((val, key) => {
      args.push('-H', `${key}: ${val}`);
    });

    if (init?.body && typeof init.body === 'string') {
      args.push('--data-raw', init.body);
    }

    args.push(url);

    try {
      const { stdout } = await execFileAsync('curl', args, { maxBuffer: 10 * 1024 * 1024 });
      let rest = stdout;
      // Skip any proxy CONNECT / intermediate HTTP header blocks until the final response
      while (true) {
        const sepIdx = rest.indexOf('\r\n\r\n') !== -1 ? rest.indexOf('\r\n\r\n') : rest.indexOf('\n\n');
        const sepLen = rest.indexOf('\r\n\r\n') !== -1 ? 4 : 2;
        if (sepIdx === -1) break;
        const after = rest.slice(sepIdx + sepLen);
        if (/^HTTP\/\d/i.test(after)) {
          rest = after;
        } else {
          break;
        }
      }

      const sep = rest.indexOf('\r\n\r\n') !== -1 ? '\r\n\r\n' : '\n\n';
      const splitIdx = rest.indexOf(sep);
      if (splitIdx === -1) throw err;

      const rawHeaders = rest.slice(0, splitIdx).split(/\r?\n/);
      const body = rest.slice(splitIdx + sep.length);
      const statusLine = rawHeaders[0] || 'HTTP/1.1 200 OK';
      const statusMatch = statusLine.match(/\s(\d{3})/);
      const status = statusMatch ? parseInt(statusMatch[1], 10) : 200;

      const resHeaders = new Headers();
      for (const line of rawHeaders.slice(1)) {
        const colon = line.indexOf(':');
        if (colon > 0) {
          resHeaders.append(line.slice(0, colon).trim(), line.slice(colon + 1).trim());
        }
      }

      return new Response(body, { status, headers: resHeaders });
    } catch {
      throw err;
    }
  }
}

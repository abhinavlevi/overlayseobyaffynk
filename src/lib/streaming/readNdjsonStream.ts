export async function readNdjsonStream<T>(
  res: Response,
  onProgress: (message: string, step?: number, total?: number) => void
): Promise<T> {
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/x-ndjson') || !res.body) {
    return (await res.json()) as T;
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let finalResult: T | null = null;

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    let nlIdx = buffer.indexOf('\n');
    while (nlIdx !== -1) {
      const line = buffer.slice(0, nlIdx).trim();
      buffer = buffer.slice(nlIdx + 1);
      if (line) {
        try {
          const evt = JSON.parse(line) as {
            type?: string;
            message?: string;
            step?: number;
            total?: number;
            data?: T;
          };
          if (evt.type === 'progress' && evt.message) {
            onProgress(evt.message, evt.step, evt.total);
          } else if (evt.type === 'result' && evt.data !== undefined) {
            finalResult = evt.data;
          }
        } catch {
          // Ignore malformed partial chunks
        }
      }
      nlIdx = buffer.indexOf('\n');
    }
  }

  if (buffer.trim()) {
    try {
      const evt = JSON.parse(buffer.trim()) as { type?: string; data?: T };
      if (evt.type === 'result' && evt.data !== undefined) {
        finalResult = evt.data;
      }
    } catch {}
  }

  if (finalResult === null) {
    throw new Error('Stream ended without a final response.');
  }
  return finalResult;
}

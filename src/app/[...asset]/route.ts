import { NextRequest } from 'next/server';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ asset: string[] }> }
) {
  const { asset } = await context.params;
  const path = asset.join('/');
  return new Response(`Asset route fallback for /${path}`, {
    status: 404,
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}

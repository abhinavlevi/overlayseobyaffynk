import { NextResponse } from 'next/server';
import { getActiveWorkspace } from '@/lib/supabase/workspace';
import { recordWorkspaceActivity } from '@/lib/saas/auditLog';

export async function POST(req: Request) {
  try {
    const ctx = await getActiveWorkspace();
    if (!ctx) {
      return NextResponse.json({ ok: false, error: 'Authentication required' }, { status: 401 });
    }

    const body = await req.json();
    const platform = String(body?.platform || '').trim().slice(0, 60);
    const domain = String(body?.domain || '').trim().slice(0, 120);

    if (!platform) {
      return NextResponse.json({ ok: false, error: 'Platform name is required.' }, { status: 400 });
    }

    await recordWorkspaceActivity({
      workspaceId: ctx.workspaceId,
      actorUserId: ctx.userId,
      eventType: 'platform.support_requested',
      summary: `Requested OverlaySEO support for ${platform}${domain ? ` (${domain})` : ''}`,
      metadata: { platform, domain },
    });

    return NextResponse.json({
      ok: true,
      message: `Support request logged for ${platform}.`,
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Failed to submit platform request' },
      { status: 500 }
    );
  }
}

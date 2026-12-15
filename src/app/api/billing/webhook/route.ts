import { NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { createSupabaseAdminClient, isSupabaseAdminConfigured } from '@/lib/supabase/admin';

const ALLOWED_SUB_STATUSES = new Set([
  'free',
  'trialing',
  'active',
  'past_due',
  'payment_pending',
  'grace_period',
  'cancelled',
  'expired',
  'suspended',
]);

function verifyWebhookSignature(rawBody: string, signatureHeader: string | null, secret: string): boolean {
  if (!signatureHeader || !secret) return false;
  const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
  const provided = signatureHeader.replace(/^sha256=/, '').trim();
  if (expected.length !== provided.length) return false;
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(provided));
}

export async function POST(req: Request) {
  try {
    if (!isSupabaseAdminConfigured()) {
      return NextResponse.json({ ok: false, error: 'Billing backend not configured.' }, { status: 503 });
    }

    const secret = process.env.OVERLAYSEO_BILLING_WEBHOOK_SECRET || '';
    const rawBody = await req.text();
    const sig = req.headers.get('x-overlayseo-signature') || req.headers.get('stripe-signature');

    if (!secret || !verifyWebhookSignature(rawBody, sig, secret)) {
      return NextResponse.json({ ok: false, error: 'Invalid webhook signature.' }, { status: 401 });
    }

    const event = JSON.parse(rawBody) as {
      id?: string;
      provider?: string;
      type?: string;
      workspaceId?: string;
      planId?: string;
      status?: string;
      externalSubscriptionId?: string;
      currentPeriodEnd?: string;
    };

    const eventId = String(event.id || '').trim();
    const workspaceId = String(event.workspaceId || '').trim();
    if (!eventId || !workspaceId) {
      return NextResponse.json({ ok: false, error: 'Missing event id or workspaceId.' }, { status: 400 });
    }

    const admin = createSupabaseAdminClient();

    // Idempotent deduplication of webhook deliveries
    const { data: existingEvent } = await admin
      .from('billing_events')
      .select('id')
      .eq('provider_event_id', eventId)
      .maybeSingle();

    if (existingEvent?.id) {
      return NextResponse.json({ ok: true, deduplicated: true });
    }

    await admin.from('billing_events').insert({
      workspace_id: workspaceId,
      provider: String(event.provider || 'stripe'),
      provider_event_id: eventId,
      event_type: String(event.type || 'subscription.updated'),
      payload: event,
    });

    const nextStatus = ALLOWED_SUB_STATUSES.has(String(event.status || ''))
      ? String(event.status)
      : 'active';

    const updatePayload: Record<string, unknown> = {
      status: nextStatus,
      billing_provider: String(event.provider || 'stripe'),
      updated_at: new Date().toISOString(),
    };
    if (event.planId) updatePayload.plan_id = event.planId;
    if (event.externalSubscriptionId) updatePayload.external_subscription_id = event.externalSubscriptionId;
    if (event.currentPeriodEnd) updatePayload.current_period_end = event.currentPeriodEnd;

    await admin
      .from('subscriptions')
      .upsert({ workspace_id: workspaceId, ...updatePayload }, { onConflict: 'workspace_id' });

    return NextResponse.json({ ok: true, workspaceId, status: nextStatus });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Webhook processing failed' },
      { status: 500 }
    );
  }
}

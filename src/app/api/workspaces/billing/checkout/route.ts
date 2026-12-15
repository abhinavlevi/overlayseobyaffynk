import { NextResponse } from 'next/server';
import { getActiveWorkspace } from '@/lib/supabase/workspace';
import { evaluateWorkspacePolicy } from '@/lib/saas/rbac';
import { checkRateLimit, getClientScopeKey } from '@/lib/security/rateLimit';
import { recordWorkspaceActivity } from '@/lib/saas/auditLog';
import { DEFAULT_PLAN_CATALOG } from '@/lib/saas/planCatalog';

const PAID_PLANS = new Set(['starter', 'growth', 'pro', 'agency']);

export async function POST(req: Request) {
  try {
    const ctx = await getActiveWorkspace();
    if (!ctx) {
      return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
    }

    const policy = evaluateWorkspacePolicy({
      role: ctx.role,
      membershipStatus: ctx.membershipStatus,
      customPermissions: ctx.customPermissions,
      permission: 'billing:manage',
    });
    if (!policy.allowed) {
      return NextResponse.json({ ok: false, error: policy.reason }, { status: 403 });
    }

    const rl = await checkRateLimit({
      scopeKey: getClientScopeKey(req, ctx.userId),
      endpoint: '/api/workspaces/billing/checkout',
      limit: 10,
      windowSeconds: 60,
    });
    if (!rl.allowed) {
      return NextResponse.json(
        { ok: false, error: 'Too many billing requests. Please wait a minute.' },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const planId = String(body?.planId || '').trim().toLowerCase();
    const interval = String(body?.interval || 'monthly').trim().toLowerCase() === 'annual' ? 'annual' : 'monthly';
    const requestManual = Boolean(body?.requestUpgrade);

    if (!PAID_PLANS.has(planId)) {
      return NextResponse.json({ ok: false, error: 'Select a valid paid plan.' }, { status: 400 });
    }

    const stripeKey = process.env.STRIPE_SECRET_KEY?.trim();
    const priceEnvKey = `STRIPE_PRICE_${planId.toUpperCase()}_${interval.toUpperCase()}`;
    const stripePriceId = process.env[priceEnvKey]?.trim();

    if (stripeKey && stripePriceId) {
      const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://overlayseo.affynk.com').replace(/\/$/, '');
      const params = new URLSearchParams();
      params.set('mode', 'subscription');
      params.set('success_url', `${siteUrl}/dashboard/workspace?tab=billing&checkout=success&plan=${planId}`);
      params.set('cancel_url', `${siteUrl}/dashboard/workspace?tab=billing&checkout=cancelled`);
      params.set('line_items[0][price]', stripePriceId);
      params.set('line_items[0][quantity]', '1');
      params.set('client_reference_id', ctx.workspaceId);
      params.set('metadata[workspaceId]', ctx.workspaceId);
      params.set('metadata[planId]', planId);
      params.set('metadata[interval]', interval);
      if (ctx.email) params.set('customer_email', ctx.email);

      const stripeRes = await fetch('https://api.stripe.com/v1/checkout/sessions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${stripeKey}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: params.toString(),
      });

      const stripeJson = (await stripeRes.json().catch(() => ({}))) as {
        url?: string;
        error?: { message?: string };
      };

      if (!stripeRes.ok || !stripeJson.url) {
        return NextResponse.json(
          {
            ok: false,
            error: stripeJson.error?.message || 'Unable to start Stripe checkout session.',
          },
          { status: 502 }
        );
      }

      await recordWorkspaceActivity({
        workspaceId: ctx.workspaceId,
        actorUserId: ctx.userId,
        eventType: 'billing.checkout_started',
        summary: `Started ${DEFAULT_PLAN_CATALOG[planId]?.name || planId} (${interval}) checkout`,
      });

      return NextResponse.json({ ok: true, mode: 'stripe', checkoutUrl: stripeJson.url });
    }

    if (requestManual) {
      const planName = DEFAULT_PLAN_CATALOG[planId]?.name || planId;
      await recordWorkspaceActivity({
        workspaceId: ctx.workspaceId,
        actorUserId: ctx.userId,
        eventType: 'billing.upgrade_requested',
        summary: `Requested upgrade to ${planName} (${interval})`,
        metadata: { planId, interval, requestedByEmail: ctx.email },
      });

      return NextResponse.json({
        ok: true,
        mode: 'request',
        message: `Upgrade request for ${planName} (${interval}) has been logged for ${ctx.email || 'your workspace'}. Our team will send your payment link shortly.`,
      });
    }

    return NextResponse.json(
      {
        ok: false,
        code: 'CHECKOUT_NOT_CONFIGURED',
        error:
          'Online card checkout is not configured yet on this deployment. You can submit an upgrade request to receive a direct payment link.',
      },
      { status: 503 }
    );
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Failed to start plan upgrade' },
      { status: 500 }
    );
  }
}

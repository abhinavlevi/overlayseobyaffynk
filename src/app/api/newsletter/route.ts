import { NextResponse } from 'next/server';
import { createSupabaseAdminClient, isSupabaseAdminConfigured } from '@/lib/supabase/admin';
import { checkRateLimit, getClientScopeKey } from '@/lib/security/rateLimit';
import { apiErrorResponse } from '@/lib/errors/apiResponse';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(req: Request) {
  const rl = await checkRateLimit({
    scopeKey: getClientScopeKey(req),
    endpoint: '/api/newsletter',
    limit: 10,
    windowSeconds: 60,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      { ok: false, error: 'Too many subscription attempts. Please wait a minute and try again.' },
      { status: 429 }
    );
  }

  try {
    const body = await req.json().catch(() => ({}));
    const email = String(body?.email || '').trim().toLowerCase().slice(0, 160);

    if (!email || !EMAIL_RE.test(email)) {
      return NextResponse.json(
        { ok: false, error: 'Please enter a valid email address.' },
        { status: 400 }
      );
    }

    if (!isSupabaseAdminConfigured()) {
      return NextResponse.json(
        { ok: false, error: 'Subscription service is not configured in this environment.' },
        { status: 503 }
      );
    }

    const admin = createSupabaseAdminClient();
    const { data: existing } = await admin
      .from('newsletter_subscribers')
      .select('id, status')
      .eq('email', email)
      .maybeSingle();

    if (existing?.id) {
      if (existing.status !== 'subscribed') {
        await admin
          .from('newsletter_subscribers')
          .update({ status: 'subscribed' })
          .eq('id', existing.id);
      }
      return NextResponse.json({
        ok: true,
        alreadySubscribed: true,
        message: 'You are already subscribed to OverlaySEO search insights.',
      });
    }

    const { error } = await admin
      .from('newsletter_subscribers')
      .insert({ email, source: 'footer', status: 'subscribed' });

    if (error) throw error;

    return NextResponse.json({
      ok: true,
      alreadySubscribed: false,
      message: 'Subscribed! You will receive our next SEO, AEO & GEO briefing.',
    });
  } catch (err) {
    return apiErrorResponse(err, {
      route: '/api/newsletter',
      operation: 'newsletter_subscribe',
    });
  }
}

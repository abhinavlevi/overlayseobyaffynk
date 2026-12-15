import { NextResponse } from 'next/server';
import dns from 'node:dns/promises';
import * as cheerio from 'cheerio';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { getActiveWorkspace } from '@/lib/supabase/workspace';
import { fetchHtml } from '@/lib/fetchHtml';
import { checkRateLimit, getClientScopeKey } from '@/lib/security/rateLimit';
import { getWorkspaceAccessGate } from '@/lib/security/studioGate';
import { assertWorkspacePermission } from '@/lib/saas/rbac';
import { createSupabaseAdminClient, isSupabaseAdminConfigured } from '@/lib/supabase/admin';

type VerificationMethod = 'dns_txt' | 'html_file' | 'meta_tag';

export async function POST(req: Request) {
  try {
    const ctx = await getActiveWorkspace();
    if (!ctx) {
      return NextResponse.json({ ok: false, error: 'Authentication required' }, { status: 401 });
    }

    const perm = assertWorkspacePermission(ctx.role, 'domain:verify');
    if (!perm.allowed) {
      return NextResponse.json({ ok: false, error: perm.reason }, { status: 403 });
    }

    const rl = await checkRateLimit({
      scopeKey: getClientScopeKey(req, ctx.userId),
      endpoint: '/api/websites/verify',
      limit: 20,
      windowSeconds: 60,
    });
    if (!rl.allowed) {
      return NextResponse.json(
        { ok: false, error: 'Too many verification attempts. Please wait a minute.' },
        { status: 429 }
      );
    }

    const body = await req.json();
    const method = String(body?.method || 'dns_txt') as VerificationMethod;
    if (!['dns_txt', 'html_file', 'meta_tag'].includes(method)) {
      return NextResponse.json(
        { ok: false, error: 'Invalid verification method. Use dns_txt, html_file, or meta_tag.' },
        { status: 400 }
      );
    }

    const supabase = await createSupabaseServerClient();
    const { data: website } = await supabase
      .from('websites')
      .select('id, domain, root_domain, root_url, verification_token, verified')
      .eq('workspace_id', ctx.workspaceId)
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!website) {
      return NextResponse.json(
        { ok: false, error: 'No website is connected to this workspace yet.' },
        { status: 404 }
      );
    }

    const token = String(website.verification_token || '').trim();
    if (!token) {
      return NextResponse.json(
        { ok: false, error: 'Verification token is missing. Save your domain in Onboarding first.' },
        { status: 400 }
      );
    }

    const rootDomain = String(website.root_domain || website.domain).toLowerCase();

    // Prevent claiming a root domain already verified by another workspace
    if (isSupabaseAdminConfigured()) {
      const admin = createSupabaseAdminClient();
      const { data: conflicting } = await admin
        .from('websites')
        .select('id, workspace_id')
        .eq('root_domain', rootDomain)
        .eq('verified', true)
        .neq('workspace_id', ctx.workspaceId)
        .limit(1)
        .maybeSingle();

      if (conflicting?.id) {
        return NextResponse.json(
          {
            ok: false,
            code: 'DOMAIN_ALREADY_CLAIMED',
            error: `${rootDomain} is already verified by another workspace. An owner must transfer the domain before another workspace can claim it.`,
          },
          { status: 409 }
        );
      }
    }

    const expectedTxtValue = `overlayseo-verify=${token}`;
    let verified = false;
    let diagnostic = '';

    if (method === 'dns_txt') {
      try {
        const txtRecords = await dns.resolveTxt(rootDomain);
        const flattened = txtRecords.map((parts) => parts.join('').trim());
        verified = flattened.some(
          (val) => val === expectedTxtValue || val.includes(expectedTxtValue)
        );
        if (!verified) {
          diagnostic = `No TXT record matching "${expectedTxtValue}" was found on ${rootDomain}. DNS propagation can take a few minutes.`;
        }
      } catch (err) {
        diagnostic = `DNS TXT lookup failed for ${rootDomain}: ${err instanceof Error ? err.message : 'Unable to resolve TXT records.'}`;
      }
    } else if (method === 'html_file') {
      const checkUrl = `${website.root_url.replace(/\/$/, '')}/.well-known/overlayseo-verify.txt`;
      try {
        const res = await fetchHtml(checkUrl);
        if (res.status >= 200 && res.status < 300 && res.html.includes(token)) {
          verified = true;
        } else {
          diagnostic = `Verification file at ${checkUrl} returned HTTP ${res.status} or did not contain your token.`;
        }
      } catch (err) {
        diagnostic = `Could not fetch ${checkUrl}: ${err instanceof Error ? err.message : 'Request failed.'}`;
      }
    } else if (method === 'meta_tag') {
      try {
        const res = await fetchHtml(website.root_url);
        if (res.status >= 200 && res.status < 300 && res.html) {
          const $ = cheerio.load(res.html);
          const found = $('meta[name="overlayseo-verification" i]').attr('content')?.trim() || '';
          verified = found === token;
          if (!verified) {
            diagnostic = `Meta tag <meta name="overlayseo-verification" content="${token}" /> was not found in the <head> of ${website.root_url}.`;
          }
        } else {
          diagnostic = `Could not load ${website.root_url} (HTTP ${res.status}).`;
        }
      } catch (err) {
        diagnostic = `Could not inspect ${website.root_url}: ${err instanceof Error ? err.message : 'Request failed.'}`;
      }
    }

    if (!verified) {
      await supabase
        .from('websites')
        .update({ verification_error: diagnostic })
        .eq('id', website.id);

      return NextResponse.json(
        {
          ok: false,
          verified: false,
          method,
          error: diagnostic || 'Domain verification failed.',
        },
        { status: 422 }
      );
    }

    const verifiedAt = new Date().toISOString();
    await supabase
      .from('websites')
      .update({
        verified: true,
        verification_method: method,
        verified_at: verifiedAt,
        verification_error: null,
      })
      .eq('id', website.id);

    const gate = await getWorkspaceAccessGate();

    return NextResponse.json({
      ok: true,
      verified: true,
      method,
      verifiedAt,
      gate,
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Domain verification failed.' },
      { status: 500 }
    );
  }
}

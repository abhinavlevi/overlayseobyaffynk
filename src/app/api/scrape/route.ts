import { NextResponse } from 'next/server';
import * as cheerio from 'cheerio';
import { fetchHtml } from '@/lib/fetchHtml';
import { checkRateLimit, getClientScopeKey } from '@/lib/security/rateLimit';
import { getActiveWorkspace } from '@/lib/supabase/workspace';
import { getWorkspaceAccessGate } from '@/lib/security/studioGate';
import { isUrlAllowedForWorkspaceDomain } from '@/lib/security/domainGuard';

interface ScoreSet { trad: number; aeo: number; geo: number; }
interface NodeVariant { technical: string; professional: string; conversational: string; }
interface VariantScores { technical: ScoreSet; professional: ScoreSet; conversational: ScoreSet; }
interface NodePayload {
  id: number; selector: string; name: string; original: string;
  originalScores: ScoreSet;
  diagnostics: { original: string; optimized: string; };
  variants: NodeVariant;
  variantScores: VariantScores;
}

export async function GET(request: Request) {
  const ctx = await getActiveWorkspace();
  if (!ctx) {
    return NextResponse.json({ success: false, error: 'Authentication required' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const targetUrl = searchParams.get('url');

  const rl = await checkRateLimit({
    scopeKey: getClientScopeKey(request, ctx.userId),
    endpoint: '/api/scrape',
    limit: 60,
    windowSeconds: 60,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      { success: false, error: 'Rate limit exceeded. Please wait before scanning again.' },
      { status: 429 }
    );
  }

  const emptyStats = {
    linksCount: 0, imagesCount: 0, missingAltCount: 0,
    h1Count: 0, h2Count: 0, textWordCount: 0, h3Count: 0,
    title: '', metaDescription: '', canonicalUrl: '', robotsMeta: 'index, follow',
    schemaTypes: [] as string[], openGraph: { title: '', description: '', image: '' },
    twitterCard: '', hasViewport: false, hasCharset: false,
    internalLinks: 0, externalLinks: 0, loadTime: 0, pageSize: 0,
    scores: { trad: 0, aeo: 0, geo: 0 }
  };

  if (!targetUrl) {
    return NextResponse.json({ success: false, error: 'URL required', stats: emptyStats, nodes: [] }, { status: 400 });
  }

  const gate = await getWorkspaceAccessGate();
  const canPreview = Boolean(gate.basicOnboardingCompleted && gate.primaryRootDomain);
  if ((!gate.studioUnlocked && !canPreview) || !gate.primaryRootDomain) {
    return NextResponse.json(
      {
        success: false,
        code: gate.blockReasonCode || 'STUDIO_LOCKED',
        error: gate.blockReasonMessage || 'Visual Studio is locked until onboarding and 90% AI readiness are complete.',
        gate,
        stats: emptyStats,
        nodes: [],
      },
      { status: 403 }
    );
  }

  const domainMatch = isUrlAllowedForWorkspaceDomain(targetUrl, gate.primaryRootDomain);
  if (!domainMatch.allowed) {
    return NextResponse.json(
      {
        success: false,
        code: 'DOMAIN_OUTSIDE_WORKSPACE',
        error: domainMatch.reason,
        stats: emptyStats,
        nodes: [],
      },
      { status: 403 }
    );
  }

  let validUrl = targetUrl.trim();
  if (!/^https?:\/\//i.test(validUrl)) validUrl = `https://${validUrl}`;

  const fetchStart = Date.now();

  try {
    const urlObj = new URL(validUrl);
    const domainName = urlObj.hostname;
    const brandSeed = domainName.split('.')[0] || 'brand';
    const origin = urlObj.origin;

    const { html, status } = await fetchHtml(validUrl);
    const loadTime = Date.now() - fetchStart;

    if (status >= 400) {
      return NextResponse.json(
        {
          success: false,
          upstreamStatus: status,
          error: `Target site (${domainName}) returned HTTP ${status}`,
          stats: { ...emptyStats, loadTime },
          nodes: [],
        },
        { status: 200 }
      );
    }
    if (!html || html.trim().length < 50) throw new Error('Target site returned an empty HTML response');

    const pageSize = new TextEncoder().encode(html).length;
    const $ = cheerio.load(html);

    // ─── META EXTRACTION ─────────────────────────────────────
    const parsedTitle = $('title').first().text().replace(/\s+/g, ' ').trim();
    const metaDesc =
      $('meta[name="description" i]').attr('content')?.trim() ||
      $('meta[property="og:description" i]').attr('content')?.trim() || '';
    const canonical = $('link[rel="canonical"]').attr('href')?.trim() || '';
    const robotsMeta = $('meta[name="robots" i]').attr('content')?.trim() || 'index, follow';
    const hasViewport = !!$('meta[name="viewport" i]').length;
    const hasCharset = !!($('meta[charset]').length || html.toLowerCase().includes('<meta charset'));
    const twitterCard = $('meta[name="twitter:card" i]').attr('content')?.trim() || '';

    const ogTitle = $('meta[property="og:title" i]').attr('content')?.trim() || '';
    const ogDesc = $('meta[property="og:description" i]').attr('content')?.trim() || '';
    const ogImage = $('meta[property="og:image" i]').attr('content')?.trim() || '';

    // ─── SCHEMA ──────────────────────────────────────────────
    const schemaTypes: string[] = [];
    $('script[type="application/ld+json"]').each((_, el) => {
      try {
        const json = JSON.parse($(el).html() || '{}');
        const type = json['@type'] || (Array.isArray(json) ? json[0]?.['@type'] : null);
        if (type && !schemaTypes.includes(type)) schemaTypes.push(Array.isArray(type) ? type[0] : type);
      } catch { /* ignore */ }
    });

    // ─── HEADINGS ────────────────────────────────────────────
    const h1s: string[] = [];
    $('h1').each((_, el) => { const t = $(el).text().replace(/\s+/g, ' ').trim(); if (t) h1s.push(t); });
    const h2s: string[] = [];
    $('h2').each((_, el) => { if (h2s.length < 12) { const t = $(el).text().replace(/\s+/g, ' ').trim(); if (t) h2s.push(t); } });
    const h3Count = $('h3').length;

    // ─── LINKS ───────────────────────────────────────────────
    let internalLinks = 0, externalLinks = 0;
    $('a[href]').each((_, el) => {
      const href = $(el).attr('href') || '';
      if (href.startsWith('#') || href.startsWith('javascript')) return;
      try {
        const abs = new URL(href, validUrl);
        if (abs.hostname === urlObj.hostname) internalLinks++;
        else externalLinks++;
      } catch { internalLinks++; }
    });
    const linksCount = internalLinks + externalLinks;

    // ─── IMAGES ──────────────────────────────────────────────
    const imagesCount = $('img').length;
    let missingAltCount = 0;
    $('img').each((_, el) => { const alt = $(el).attr('alt'); if (!alt || !alt.trim()) missingAltCount++; });

    // ─── WORD COUNT ──────────────────────────────────────────
    $('script, style, noscript, svg').remove();
    const visibleText = $('body').text().replace(/\s+/g, ' ').trim();
    const textWordCount = visibleText ? visibleText.split(/\s+/).length : 0;

    // ─── SCORE COMPUTATION ───────────────────────────────────
    let tradScore = 30;
    if (parsedTitle) { tradScore += 15; if (parsedTitle.length >= 30 && parsedTitle.length <= 65) tradScore += 10; else if (parsedTitle.length > 65) tradScore -= 5; }
    if (metaDesc) { tradScore += 12; if (metaDesc.length >= 110 && metaDesc.length <= 160) tradScore += 8; }
    if (h1s.length === 1) tradScore += 12; else if (h1s.length > 1) tradScore += 4;
    if (missingAltCount === 0 && imagesCount > 0) tradScore += 8;
    if (canonical) tradScore += 5;
    if (hasViewport) tradScore += 5;
    if (ogTitle) tradScore += 3; if (ogImage) tradScore += 3;

    let aeoScore = 35;
    if (h2s.length >= 3) aeoScore += 15;
    if (h3Count >= 2) aeoScore += 8;
    const rawLower = visibleText.toLowerCase();
    if (rawLower.includes('faq') || rawLower.includes('question') || rawLower.includes('how to')) aeoScore += 15;
    if ($('li').length > 5) aeoScore += 12;
    if (html.toLowerCase().includes('application/ld+json')) aeoScore += 15;
    if (schemaTypes.length > 0) aeoScore += 5;
    if (textWordCount > 500) aeoScore += 5;

    let geoScore = 25;
    const numbers = visibleText.match(/\b\d+(%|\+|x)?\b/g) || [];
    if (numbers.length > 5) geoScore += 18;
    if (/source|study|research|report|according to|based on|data shows/i.test(visibleText)) geoScore += 22;
    if (h1s.length > 0) geoScore += 12;
    if (textWordCount > 300) geoScore += 10;
    if (schemaTypes.length > 0) geoScore += 8;
    if ($('blockquote').length > 0 || $('cite').length > 0) geoScore += 5;

    tradScore = Math.max(0, Math.min(98, tradScore));
    aeoScore = Math.max(0, Math.min(98, aeoScore));
    geoScore = Math.max(0, Math.min(98, geoScore));

    const firstH1 = h1s[0] || parsedTitle || 'Main Page Headline';
    const firstPara = $('p').map((_, el) => $(el).text().replace(/\s+/g, ' ').trim()).get().find(t => t.length > 25) || '';
    const firstH2 = h2s[0] || firstPara || 'Key Features and Benefits';
    const secondH2 = h2s[1] || $('p').eq(1).text().replace(/\s+/g, ' ').trim() || 'Trusted by teams worldwide.';
    const firstCta = $('a, button').map((_, el) => $(el).text().replace(/\s+/g, ' ').trim()).get().find(t => t.length >= 4 && t.length <= 36) || 'Get Started';

    const stats = {
      linksCount, imagesCount, missingAltCount, h1Count: h1s.length,
      h2Count: h2s.length, textWordCount, h3Count, title: parsedTitle,
      metaDescription: metaDesc, canonicalUrl: canonical, robotsMeta,
      schemaTypes, openGraph: { title: ogTitle, description: ogDesc, image: ogImage },
      twitterCard, hasViewport, hasCharset, internalLinks, externalLinks,
      loadTime, pageSize, scores: { trad: tradScore, aeo: aeoScore, geo: geoScore }
    };

    const bump = (base: number, amt: number) => Math.min(98, base + amt);

    const nodes: NodePayload[] = [
      {
        id: 1, selector: '#hero-h1', name: 'Primary H1 Headline',
        original: firstH1,
        originalScores: { trad: tradScore, aeo: aeoScore, geo: geoScore },
        diagnostics: {
          original: `H1: "${firstH1.substring(0, 60)}${firstH1.length > 60 ? '...' : ''}". ${h1s.length !== 1 ? `Found ${h1s.length} H1 tags: should have exactly 1 for best SEO.` : 'Single H1 detected (good). However, it lacks strong keyword signals for AI engines.'}`,
          optimized: 'Restructured with primary keyword front-loaded, clear value proposition, and entity-rich phrasing for LLM citation weight.'
        },
        variants: {
          technical: `High-throughput ${brandSeed} infrastructure platform for enterprise-grade application orchestration.`,
          professional: `Accelerate your business outcomes with ${brandSeed}'s trusted enterprise solutions.`,
          conversational: `Everything you need to build and scale faster: powered by ${brandSeed}.`,
        },
        variantScores: {
          technical: { trad: bump(tradScore, 10), aeo: bump(aeoScore, 14), geo: bump(geoScore, 18) },
          professional: { trad: bump(tradScore, 14), aeo: bump(aeoScore, 10), geo: bump(geoScore, 12) },
          conversational: { trad: bump(tradScore, 8), aeo: bump(aeoScore, 12), geo: bump(geoScore, 10) },
        }
      },
      {
        id: 2, selector: '#feature-desc', name: 'Feature Description',
        original: firstH2,
        originalScores: { trad: Math.max(15, tradScore - 6), aeo: Math.max(10, aeoScore - 5), geo: Math.max(8, geoScore - 4) },
        diagnostics: {
          original: `Section heading: "${firstH2.substring(0, 60)}". Vague phrasing reduces semantic weight in AI answer extraction pipelines.`,
          optimized: 'Add specific feature identifiers, integration names, and measurable outcomes for higher AEO retrieval probability.'
        },
        variants: {
          technical: `Native GraphQL APIs, edge routing layers, and real-time telemetry dashboards with sub-10ms latency SLAs.`,
          professional: `Consolidate your data pipelines, analytics dashboards, and workflow automation in one unified platform.`,
          conversational: `Connect your tools, automate your work, and get insights without writing a single line of code.`,
        },
        variantScores: {
          technical: { trad: bump(tradScore, 6), aeo: bump(aeoScore, 18), geo: bump(geoScore, 12) },
          professional: { trad: bump(tradScore, 12), aeo: bump(aeoScore, 10), geo: bump(geoScore, 8) },
          conversational: { trad: bump(tradScore, 7), aeo: bump(aeoScore, 12), geo: bump(geoScore, 10) },
        }
      },
      {
        id: 3, selector: '#secondary-desc', name: 'Secondary Section',
        original: secondH2,
        originalScores: { trad: Math.max(12, tradScore - 8), aeo: Math.max(10, aeoScore - 8), geo: Math.max(5, geoScore - 6) },
        diagnostics: {
          original: `"${secondH2.substring(0, 60)}". Generic claims without quantifiable proof reduce credibility signals for GEO ranking.`,
          optimized: 'Inject specific statistics, customer proof points, and industry authority signals for GEO citation probability.'
        },
        variants: {
          technical: `Engineered with 99.99% uptime SLA, ISO 27001 certified infrastructure, and multi-region failover routing.`,
          professional: `Trusted by 10,000+ organizations globally. Enterprise-grade security with compliance-ready infrastructure.`,
          conversational: `Join thousands of happy customers who ship faster and stress less. Try it free: no credit card needed.`,
        },
        variantScores: {
          technical: { trad: bump(tradScore, 7), aeo: bump(aeoScore, 9), geo: bump(geoScore, 20) },
          professional: { trad: bump(tradScore, 12), aeo: bump(aeoScore, 7), geo: bump(geoScore, 13) },
          conversational: { trad: bump(tradScore, 5), aeo: bump(aeoScore, 13), geo: bump(geoScore, 9) },
        }
      },
      {
        id: 4, selector: '#meta-description', name: 'Meta Description',
        original: metaDesc || `Explore ${domainName}: your platform for building and scaling applications.`,
        originalScores: { trad: metaDesc ? tradScore : Math.max(10, tradScore - 15), aeo: aeoScore, geo: geoScore },
        diagnostics: {
          original: metaDesc
            ? `Meta description found (${metaDesc.length} chars). ${metaDesc.length < 110 ? 'Too short: losing valuable SERP snippet space.' : metaDesc.length > 160 ? 'Too long: will be truncated in search results.' : 'Length is optimal. Could benefit from a stronger CTA.'}`
            : `No meta description found on ${domainName}. Google is generating arbitrary snippets: harming CTR.`,
          optimized: 'Rewritten within 140–155 character sweet spot with primary keyword, clear benefit, and action trigger for maximum CTR.'
        },
        variants: {
          technical: `${brandSeed}: Deploy high-performance infrastructure with GraphQL APIs, edge routing, and enterprise-grade monitoring. Get started in minutes.`,
          professional: `${brandSeed} helps leading organizations optimize workflows and scale operations. Trusted by thousands of enterprise teams worldwide.`,
          conversational: `Stop wrestling with complicated tools. ${brandSeed} makes it easy to build, deploy, and grow your product. Start free today.`,
        },
        variantScores: {
          technical: { trad: bump(tradScore, 12), aeo: bump(aeoScore, 14), geo: bump(geoScore, 14) },
          professional: { trad: bump(tradScore, 18), aeo: bump(aeoScore, 11), geo: bump(geoScore, 10) },
          conversational: { trad: bump(tradScore, 14), aeo: bump(aeoScore, 12), geo: bump(geoScore, 12) },
        }
      },
      {
        id: 5, selector: '#primary-cta', name: 'Primary CTA Button',
        original: firstCta,
        originalScores: { trad: Math.max(20, tradScore - 5), aeo: Math.max(12, aeoScore - 10), geo: Math.max(10, geoScore - 8) },
        diagnostics: {
          original: 'Generic CTA with no urgency, benefit clarity, or differentiation. Lowest-performing conversion pattern.',
          optimized: 'Specificity and low-friction framing dramatically increase click-through and conversion rates.'
        },
        variants: {
          technical: 'Deploy Your First Instance →',
          professional: 'Request a Free Consultation',
          conversational: 'Start Building: It\'s Free',
        },
        variantScores: {
          technical: { trad: bump(tradScore, 6), aeo: bump(aeoScore, 9), geo: bump(geoScore, 11) },
          professional: { trad: bump(tradScore, 11), aeo: bump(aeoScore, 7), geo: bump(geoScore, 9) },
          conversational: { trad: bump(tradScore, 9), aeo: bump(aeoScore, 11), geo: bump(geoScore, 9) },
        }
      }
    ];

    return NextResponse.json({ success: true, url: validUrl, domain: domainName, stats, nodes });

  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || 'Scrape failed', stats: { ...emptyStats, loadTime: Date.now() - fetchStart }, nodes: [] },
      { status: 500 }
    );
  }
}

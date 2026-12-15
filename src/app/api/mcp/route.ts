import { NextResponse } from 'next/server';
import * as cheerio from 'cheerio';
import { fetchHtml } from '@/lib/fetchHtml';
import { validatePublicUrl } from '@/lib/security/urlGuard';
import { buildContextRecommendation, SectionKind } from '@/lib/seo/contextEngine';
import { createSupabaseAdminClient, isSupabaseAdminConfigured } from '@/lib/supabase/admin';
import { getActiveWorkspace } from '@/lib/supabase/workspace';
import { getWorkspaceAccessGate } from '@/lib/security/studioGate';
import { isUrlAllowedForWorkspaceDomain } from '@/lib/security/domainGuard';
import { createHash } from 'node:crypto';

const MCP_PROTOCOL_VERSION = '2024-11-05';

interface McpAuthContext {
  authorized: boolean;
  workspaceId?: string;
  primaryRootDomain?: string | null;
  studioUnlocked?: boolean;
  blockReason?: string | null;
}

async function checkMcpAuth(req: Request): Promise<McpAuthContext> {
  const auth = req.headers.get('authorization') || '';
  const bearer = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';

  const configuredToken = process.env.OVERLAYSEO_MCP_TOKEN?.trim();
  if (configuredToken && bearer === configuredToken) {
    return { authorized: true, studioUnlocked: true };
  }

  if (bearer && isSupabaseAdminConfigured()) {
    try {
      const tokenHash = createHash('sha256').update(bearer).digest('hex');
      const admin = createSupabaseAdminClient();
      const { data } = await admin
        .from('mcp_access_tokens')
        .select('id, workspace_id, revoked_at')
        .or(`token_hash.eq.${tokenHash},token_hash.eq.${bearer}`)
        .is('revoked_at', null)
        .limit(1)
        .maybeSingle();
      if (data?.id) {
        const { data: ws } = await admin
          .from('workspaces')
          .select('primary_root_domain, basic_onboarding_completed')
          .eq('id', data.workspace_id)
          .maybeSingle();
        return {
          authorized: true,
          workspaceId: data.workspace_id,
          primaryRootDomain: ws?.primary_root_domain || null,
          studioUnlocked: Boolean(ws?.basic_onboarding_completed),
        };
      }
    } catch {}
  }

  // Fallback: allow authenticated browser session in same-origin calls
  const gate = await getWorkspaceAccessGate();
  if (!gate.authenticated) return { authorized: false };
  return {
    authorized: true,
    workspaceId: gate.workspaceId || undefined,
    primaryRootDomain: gate.primaryRootDomain,
    studioUnlocked: gate.studioUnlocked,
    blockReason: gate.blockReasonMessage,
  };
}

async function analyzeLiveUrl(rawUrl: string) {
  const validUrl = await validatePublicUrl(rawUrl);
  const start = Date.now();
  const { html, status } = await fetchHtml(validUrl.toString());
  const loadTimeMs = Date.now() - start;

  if (status >= 400) {
    throw new Error(`Target site (${validUrl.hostname}) returned HTTP ${status}`);
  }

  const $ = cheerio.load(html);
  const title = $('title').first().text().replace(/\s+/g, ' ').trim();
  const metaDescription =
    $('meta[name="description" i]').attr('content')?.trim() ||
    $('meta[property="og:description" i]').attr('content')?.trim() ||
    '';
  const canonical = $('link[rel="canonical"]').attr('href')?.trim() || '';
  const robotsMeta = $('meta[name="robots" i]').attr('content')?.trim() || 'index, follow';
  const hasViewport = !!$('meta[name="viewport" i]').length;

  const h1s = $('h1').map((_, el) => $(el).text().replace(/\s+/g, ' ').trim()).get().filter(Boolean);
  const h2s = $('h2').map((_, el) => $(el).text().replace(/\s+/g, ' ').trim()).get().filter(Boolean);
  const h3Count = $('h3').length;

  const schemaTypes: string[] = [];
  $('script[type="application/ld+json"]').each((_, el) => {
    try {
      const json = JSON.parse($(el).html() || '{}');
      const t = json['@type'] || (Array.isArray(json) ? json[0]?.['@type'] : null);
      if (t) schemaTypes.push(Array.isArray(t) ? t[0] : String(t));
    } catch {}
  });

  const imagesCount = $('img').length;
  let missingAltCount = 0;
  $('img').each((_, el) => {
    if (!$(el).attr('alt')?.trim()) missingAltCount++;
  });

  let internalLinks = 0;
  let externalLinks = 0;
  $('a[href]').each((_, el) => {
    const href = $(el).attr('href') || '';
    if (href.startsWith('#') || href.startsWith('javascript:')) return;
    try {
      const u = new URL(href, validUrl.toString());
      if (u.hostname === validUrl.hostname) internalLinks++;
      else externalLinks++;
    } catch {
      internalLinks++;
    }
  });

  $('script, style, noscript, svg').remove();
  const text = $('body').text().replace(/\s+/g, ' ').trim();
  const wordCount = text ? text.split(/\s+/).length : 0;

  // Transparent rule-based readiness scores
  let trad = 30;
  if (title) trad += title.length >= 30 && title.length <= 65 ? 25 : 15;
  if (metaDescription) trad += metaDescription.length >= 110 && metaDescription.length <= 160 ? 20 : 12;
  if (h1s.length === 1) trad += 12;
  if (missingAltCount === 0 && imagesCount > 0) trad += 8;
  if (canonical) trad += 5;

  let aeo = 35;
  if (h2s.length >= 3) aeo += 15;
  if (h3Count >= 2) aeo += 8;
  if (/faq|question|how to/i.test(text)) aeo += 15;
  if (schemaTypes.length > 0) aeo += 15;
  if (wordCount > 400) aeo += 5;

  let geo = 25;
  if ((text.match(/\b\d+(%|\+|x)?\b/g) || []).length > 5) geo += 18;
  if (/source|study|research|report|according to|based on/i.test(text)) geo += 18;
  if (h1s.length > 0) geo += 12;
  if (wordCount > 300) geo += 10;
  if (schemaTypes.length > 0) geo += 10;

  const issues: { severity: string; title: string; whyItMatters: string; fix: string }[] = [];
  if (!title) issues.push({ severity: 'critical', title: 'Missing page title', whyItMatters: 'Search engines use <title> as the main clickable result.', fix: 'Add a unique 30–60 character <title>.' });
  if (!metaDescription) issues.push({ severity: 'high', title: 'Missing meta description', whyItMatters: 'Search engines may generate an arbitrary snippet.', fix: 'Add a 120–160 character meta description.' });
  if (h1s.length !== 1) issues.push({ severity: 'high', title: `Found ${h1s.length} H1 heading(s)`, whyItMatters: 'Pages should have one clear main H1 heading.', fix: 'Ensure exactly one <h1> describes the page.' });
  if (missingAltCount > 0) issues.push({ severity: 'medium', title: `${missingAltCount} image(s) missing alt text`, whyItMatters: 'Alt text supports screen readers and image search.', fix: 'Add descriptive alt attributes to images.' });
  if (schemaTypes.length === 0) issues.push({ severity: 'medium', title: 'No JSON-LD structured data found', whyItMatters: 'Structured data helps search and AI systems verify entities.', fix: 'Add valid JSON-LD matching page content.' });

  return {
    url: validUrl.toString(),
    domain: validUrl.hostname,
    loadTimeMs,
    indexability: { robotsMeta, canonical, hasViewport },
    metadata: { title, titleLength: title.length, metaDescription, metaLength: metaDescription.length },
    headings: { h1s, h2s: h2s.slice(0, 12), h3Count },
    links: { internalLinks, externalLinks, total: internalLinks + externalLinks },
    images: { total: imagesCount, missingAltCount },
    schemaTypes,
    wordCount,
    scores: {
      traditionalSeo: Math.min(98, trad),
      aeoReadiness: Math.min(98, aeo),
      geoReadiness: Math.min(98, geo),
    },
    issues,
  };
}

const MCP_TOOLS = [
  {
    name: 'run_website_audit',
    description: 'Crawl and analyze a live public URL across Traditional SEO, AEO, and GEO readiness.',
    inputSchema: {
      type: 'object',
      properties: { url: { type: 'string', description: 'Public http(s) URL to analyze' } },
      required: ['url'],
    },
  },
  {
    name: 'get_page_analysis',
    description: 'Return extracted metadata, headings, links, images, and word count for a URL.',
    inputSchema: {
      type: 'object',
      properties: { url: { type: 'string' } },
      required: ['url'],
    },
  },
  {
    name: 'get_seo_issues',
    description: 'Return prioritized plain-English SEO issues and recommended fixes for a URL.',
    inputSchema: {
      type: 'object',
      properties: { url: { type: 'string' } },
      required: ['url'],
    },
  },
  {
    name: 'get_aeo_analysis',
    description: 'Evaluate Answer Engine Optimization (AEO) readiness for ChatGPT Search and Perplexity.',
    inputSchema: {
      type: 'object',
      properties: { url: { type: 'string' } },
      required: ['url'],
    },
  },
  {
    name: 'get_geo_analysis',
    description: 'Evaluate Generative Engine Optimization (GEO) readiness for Google AI Overviews and Gemini.',
    inputSchema: {
      type: 'object',
      properties: { url: { type: 'string' } },
      required: ['url'],
    },
  },
  {
    name: 'get_schema_analysis',
    description: 'Inspect JSON-LD structured data types detected on a URL.',
    inputSchema: {
      type: 'object',
      properties: { url: { type: 'string' } },
      required: ['url'],
    },
  },
  {
    name: 'generate_content_suggestions',
    description: 'Generate context-aware, length-preserving copy suggestions for a specific element and section.',
    inputSchema: {
      type: 'object',
      properties: {
        text: { type: 'string', description: 'Current text content' },
        tagName: { type: 'string', description: 'HTML tag (h1, h2, p, a, button)' },
        section: { type: 'string', description: 'header | hero | features | pricing | faq | footer | main' },
      },
      required: ['text', 'tagName'],
    },
  },
  {
    name: 'create_optimization_plan',
    description: 'Create a prioritized, plain-English SEO/AEO/GEO action plan for a URL.',
    inputSchema: {
      type: 'object',
      properties: { url: { type: 'string' } },
      required: ['url'],
    },
  },
];

const MCP_RESOURCES = [
  {
    uri: 'overlayseo://methodology/scoring',
    name: 'OverlaySEO Scoring Methodology',
    description: 'Transparent criteria and weights for Traditional SEO, AEO, and GEO readiness.',
    mimeType: 'application/json',
  },
  {
    uri: 'overlayseo://guides/seo-aeo-geo',
    name: 'SEO, AEO & GEO Guide',
    description: 'Core optimization guidelines used by OverlaySEO.',
    mimeType: 'text/markdown',
  },
];

const MCP_PROMPTS = [
  {
    name: 'complete_website_seo_review',
    description: 'Run a full SEO, AEO, and GEO review and explain the top 5 priorities.',
    arguments: [{ name: 'url', description: 'Website URL to audit', required: true }],
  },
  {
    name: 'homepage_optimization',
    description: 'Inspect homepage headlines, metadata, and CTAs with length-safe suggestions.',
    arguments: [{ name: 'url', description: 'Homepage URL', required: true }],
  },
  {
    name: 'aeo_geo_readiness_review',
    description: 'Evaluate how clearly AI answer engines can understand and cite the website.',
    arguments: [{ name: 'url', description: 'Website URL', required: true }],
  },
];

export async function GET() {
  return NextResponse.json({
    name: 'overlayseo-mcp',
    version: '2.0.0',
    protocolVersion: MCP_PROTOCOL_VERSION,
    transport: 'streamable-http-jsonrpc',
    authRequired: Boolean(process.env.OVERLAYSEO_MCP_TOKEN),
    toolsCount: MCP_TOOLS.length,
    resourcesCount: MCP_RESOURCES.length,
    promptsCount: MCP_PROMPTS.length,
  });
}

export async function POST(req: Request) {
  const mcpAuth = await checkMcpAuth(req);
  if (!mcpAuth.authorized) {
    return NextResponse.json(
      { jsonrpc: '2.0', id: null, error: { code: -32001, message: 'Unauthorized: invalid MCP Bearer token.' } },
      { status: 401 }
    );
  }

  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error: invalid JSON.' } },
      { status: 400 }
    );
  }

  const id = body?.id ?? null;
  const method = body?.method;
  const params = body?.params ?? {};

  try {
    if (method === 'initialize') {
      return NextResponse.json({
        jsonrpc: '2.0',
        id,
        result: {
          protocolVersion: MCP_PROTOCOL_VERSION,
          serverInfo: { name: 'overlayseo-mcp', version: '2.0.0' },
          capabilities: { tools: {}, resources: {}, prompts: {} },
        },
      });
    }

    if (method === 'ping') {
      return NextResponse.json({ jsonrpc: '2.0', id, result: {} });
    }

    if (method === 'tools/list') {
      return NextResponse.json({ jsonrpc: '2.0', id, result: { tools: MCP_TOOLS } });
    }

    if (method === 'tools/call') {
      const name = params?.name as string;
      const args = params?.arguments ?? {};

      if (name === 'generate_content_suggestions') {
        const rec = buildContextRecommendation({
          selector: String(args.tagName || 'p').toLowerCase(),
          tagName: String(args.tagName || 'p'),
          text: String(args.text || ''),
          section: (args.section as SectionKind) || 'main',
          isButton: String(args.tagName || '').toLowerCase() === 'button',
          isLink: String(args.tagName || '').toLowerCase() === 'a',
        });
        return NextResponse.json({
          jsonrpc: '2.0',
          id,
          result: { content: [{ type: 'text', text: JSON.stringify(rec, null, 2) }] },
        });
      }

      const url = String(args?.url || '').trim();
      if (!url) {
        return NextResponse.json({
          jsonrpc: '2.0',
          id,
          error: { code: -32602, message: 'Missing required argument: url' },
        });
      }

      if (mcpAuth.workspaceId && mcpAuth.studioUnlocked === false) {
        return NextResponse.json({
          jsonrpc: '2.0',
          id,
          error: {
            code: -32003,
            message: mcpAuth.blockReason || 'Workspace onboarding and 90% AI readiness must be completed before running MCP website tools.',
          },
        });
      }

      if (mcpAuth.primaryRootDomain) {
        const match = isUrlAllowedForWorkspaceDomain(url, mcpAuth.primaryRootDomain);
        if (!match.allowed) {
          return NextResponse.json({
            jsonrpc: '2.0',
            id,
            error: {
              code: -32602,
              message: match.reason || 'Requested URL is outside this workspace root domain.',
            },
          });
        }
      }

      const analysis = await analyzeLiveUrl(url);
      let payload: unknown = analysis;

      if (name === 'get_seo_issues') payload = { url: analysis.url, issues: analysis.issues };
      else if (name === 'get_aeo_analysis') {
        payload = {
          url: analysis.url,
          aeoReadiness: analysis.scores.aeoReadiness,
          h2Count: analysis.headings.h2s.length,
          schemaTypes: analysis.schemaTypes,
          note: 'Readiness score reflects page structure; it does not measure live AI citations.',
        };
      } else if (name === 'get_geo_analysis') {
        payload = {
          url: analysis.url,
          geoReadiness: analysis.scores.geoReadiness,
          wordCount: analysis.wordCount,
          schemaTypes: analysis.schemaTypes,
          note: 'Readiness score reflects entity and factual signals; it does not guarantee AI overview placement.',
        };
      } else if (name === 'get_schema_analysis') {
        payload = { url: analysis.url, schemaTypes: analysis.schemaTypes };
      } else if (name === 'create_optimization_plan') {
        payload = {
          url: analysis.url,
          scores: analysis.scores,
          prioritizedActions: analysis.issues.map((iss, i) => ({
            step: i + 1,
            priority: iss.severity,
            action: iss.title,
            whyItMatters: iss.whyItMatters,
            howToFix: iss.fix,
          })),
        };
      }

      return NextResponse.json({
        jsonrpc: '2.0',
        id,
        result: { content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }] },
      });
    }

    if (method === 'resources/list') {
      return NextResponse.json({ jsonrpc: '2.0', id, result: { resources: MCP_RESOURCES } });
    }

    if (method === 'resources/read') {
      const uri = params?.uri;
      if (uri === 'overlayseo://methodology/scoring') {
        return NextResponse.json({
          jsonrpc: '2.0',
          id,
          result: {
            contents: [{
              uri,
              mimeType: 'application/json',
              text: JSON.stringify({
                traditionalSeo: ['title length (30-65)', 'meta description (110-160)', 'single H1', 'image alt text', 'canonical URL'],
                aeoReadiness: ['H2/H3 structure', 'FAQ/question signals', 'JSON-LD schema', 'content depth'],
                geoReadiness: ['verifiable metrics', 'entity clarity', 'schema consistency'],
              }, null, 2),
            }],
          },
        });
      }
      if (uri === 'overlayseo://guides/seo-aeo-geo') {
        return NextResponse.json({
          jsonrpc: '2.0',
          id,
          result: {
            contents: [{
              uri,
              mimeType: 'text/markdown',
              text: '# OverlaySEO Guidelines\n- Preserve short navigation & button labels (1-4 words).\n- Align JSON-LD schema with visible content.\n- Separate readiness scores from live search/AI citations.',
            }],
          },
        });
      }
      return NextResponse.json({ jsonrpc: '2.0', id, error: { code: -32602, message: 'Resource not found' } });
    }

    if (method === 'prompts/list') {
      return NextResponse.json({ jsonrpc: '2.0', id, result: { prompts: MCP_PROMPTS } });
    }

    if (method === 'prompts/get') {
      const name = params?.name;
      const target = params?.arguments?.url || '<url>';
      const promptMap: Record<string, string> = {
        complete_website_seo_review: `Call run_website_audit for ${target}, then explain the 5 most important issues in plain English and provide a prioritized optimization plan.`,
        homepage_optimization: `Call get_page_analysis for ${target}, inspect the H1, meta description, and CTAs, and use generate_content_suggestions to propose length-safe improvements.`,
        aeo_geo_readiness_review: `Call get_aeo_analysis and get_geo_analysis for ${target}, and explain how clearly AI search engines can extract answers from this page.`,
      };
      const text = promptMap[name];
      if (!text) {
        return NextResponse.json({ jsonrpc: '2.0', id, error: { code: -32602, message: 'Prompt not found' } });
      }
      return NextResponse.json({
        jsonrpc: '2.0',
        id,
        result: {
          messages: [{ role: 'user', content: { type: 'text', text } }],
        },
      });
    }

    return NextResponse.json(
      { jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } },
      { status: 404 }
    );
  } catch (err: any) {
    return NextResponse.json(
      { jsonrpc: '2.0', id, error: { code: -32000, message: err?.message || 'MCP execution error' } },
      { status: 200 }
    );
  }
}

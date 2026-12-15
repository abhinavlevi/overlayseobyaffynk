import * as cheerio from 'cheerio';
import { fetchHtml } from '@/lib/fetchHtml';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { evaluateWorkspacePolicy, type CustomPermissions } from '@/lib/saas/rbac';
import { isUrlAllowedForWorkspaceDomain } from '@/lib/security/domainGuard';
import { TOOL_REGISTRY } from './registry';
import { computeProposalHash, sanitizeUntrustedText } from './security';
import type { AgentEvidenceItem, WorkspaceAgentContext } from './types';

export { computeProposalHash };

export interface ToolRuntimeContext {
  taskId: string;
  workspaceId: string;
  userId: string;
  role: string;
  membershipStatus?: string | null;
  customPermissions?: CustomPermissions | null;
  allowedTools?: string[];
  workspaceContext: WorkspaceAgentContext;
}

export interface ToolExecutionResult {
  tool: string;
  ok: boolean;
  data: Record<string, unknown>;
  evidence: AgentEvidenceItem[];
  error?: string;
}

function redactInput(input: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(input)) {
    if (/key|token|secret|password|auth/i.test(k)) {
      out[k] = '[REDACTED]';
    } else {
      out[k] = typeof v === 'string' ? v.slice(0, 300) : v;
    }
  }
  return out;
}

async function logToolCall(params: {
  runtime: ToolRuntimeContext;
  toolName: string;
  riskLevel: string;
  input: Record<string, unknown>;
  outputSummary: Record<string, unknown>;
  status: 'ok' | 'denied' | 'failed';
  durationMs: number;
  errorMessage?: string;
}) {
  try {
    const supabase = await createSupabaseServerClient();
    await supabase.from('agent_tool_calls').insert({
      task_id: params.runtime.taskId,
      workspace_id: params.runtime.workspaceId,
      user_id: params.runtime.userId,
      tool_name: params.toolName,
      risk_level: params.riskLevel,
      redacted_input: redactInput(params.input),
      output_summary: params.outputSummary,
      status: params.status,
      duration_ms: params.durationMs,
      error_message: (params.errorMessage || '').slice(0, 300),
    });
  } catch {
    // Telemetry must not break execution
  }
}

// computeProposalHash imported from ./security

export async function executeAgentTool(
  toolName: string,
  input: Record<string, unknown>,
  runtime: ToolRuntimeContext
): Promise<ToolExecutionResult> {
  const start = Date.now();
  const def = TOOL_REGISTRY[toolName];
  if (!def) {
    return { tool: toolName, ok: false, data: {}, evidence: [], error: `Unknown tool: ${toolName}` };
  }

  if (runtime.allowedTools && !runtime.allowedTools.includes(toolName) && toolName !== 'audit_internal_overlayseo') {
    await logToolCall({
      runtime,
      toolName,
      riskLevel: def.riskLevel,
      input,
      outputSummary: { denied: 'tool_not_in_workspace_allowlist' },
      status: 'denied',
      durationMs: Date.now() - start,
      errorMessage: 'Tool disabled in workspace Agent Settings.',
    });
    return { tool: toolName, ok: false, data: {}, evidence: [], error: `Tool "${toolName}" is disabled in Agent Settings.` };
  }

  const policy = evaluateWorkspacePolicy({
    role: runtime.role,
    membershipStatus: runtime.membershipStatus,
    customPermissions: runtime.customPermissions,
    permission: def.requiredPermission,
    websiteId: runtime.workspaceContext.websiteId,
  });

  if (!policy.allowed) {
    await logToolCall({
      runtime,
      toolName,
      riskLevel: def.riskLevel,
      input,
      outputSummary: { denied: policy.deniedBy },
      status: 'denied',
      durationMs: Date.now() - start,
      errorMessage: policy.reason,
    });
    return { tool: toolName, ok: false, data: {}, evidence: [], error: policy.reason || 'Permission denied.' };
  }

  const ctx = runtime.workspaceContext;
  const now = new Date().toISOString();

  try {
    if (toolName === 'get_website_overview') {
      const data = {
        workspaceName: ctx.workspaceName,
        rootDomain: ctx.primaryRootDomain,
        websiteUrl: ctx.websiteUrl,
        domainVerified: ctx.domainVerified,
        pagesInDb: ctx.recentPages.length,
        latestAudit: ctx.latestAudit,
        brandProfile: ctx.brandProfile,
        audienceProfile: ctx.audienceProfile,
        pages: ctx.recentPages.slice(0, 8).map((p) => ({
          url: p.url,
          title: p.title,
          wordCount: p.word_count,
          h1Count: p.h1_count,
          missingMeta: p.meta_description.length < 30,
        })),
      };
      const evidence: AgentEvidenceItem[] = ctx.websiteUrl
        ? [
            {
              label: `${ctx.primaryRootDomain || ctx.websiteUrl} workspace profile`,
              url: ctx.websiteUrl,
              source: 'verified_fact',
              timestamp: now,
              detail: `${ctx.recentPages.length} stored pages; domain ${ctx.domainVerified ? 'verified' : 'pending verification'}.`,
            },
          ]
        : [];
      await logToolCall({
        runtime,
        toolName,
        riskLevel: def.riskLevel,
        input,
        outputSummary: { pagesInDb: ctx.recentPages.length, domainVerified: ctx.domainVerified },
        status: 'ok',
        durationMs: Date.now() - start,
      });
      return { tool: toolName, ok: true, data, evidence };
    }

    if (toolName === 'crawl_page_metadata') {
      const targetUrl = String(input.url || ctx.websiteUrl || '').trim();
      if (!targetUrl) throw new Error('No website URL is connected to this workspace.');
      if (ctx.primaryRootDomain) {
        const scope = isUrlAllowedForWorkspaceDomain(targetUrl, ctx.primaryRootDomain);
        if (!scope.allowed) throw new Error(scope.reason || 'Target URL is outside the workspace domain.');
      }

      const res = await fetchHtml(targetUrl);
      const $ = cheerio.load(res.html || '');
      const title = sanitizeUntrustedText($('title').first().text(), 160);
      const metaDescription = sanitizeUntrustedText($("meta[name='description']").attr('content') || '', 300);
      const canonical = sanitizeUntrustedText($("link[rel='canonical']").attr('href') || '', 300);
      const robotsMeta = sanitizeUntrustedText($("meta[name='robots']").attr('content') || '', 100);
      const h1List = $('h1').map((_, el) => sanitizeUntrustedText($(el).text(), 140)).get();
      const h2List = $('h2').slice(0, 8).map((_, el) => sanitizeUntrustedText($(el).text(), 120)).get();
      const bodyText = sanitizeUntrustedText($('body').text(), 1200);
      const wordCount = $('body').text().trim().split(/\s+/).filter(Boolean).length;
      const schemaTypes: string[] = [];
      $('script[type="application/ld+json"]').each((_, el) => {
        try {
          const parsed = JSON.parse($(el).html() || '{}');
          if (typeof parsed['@type'] === 'string') schemaTypes.push(parsed['@type']);
          else if (Array.isArray(parsed['@type'])) schemaTypes.push(...parsed['@type'].map(String));
        } catch {}
      });

      const data = {
        url: targetUrl,
        status: res.status,
        title,
        metaDescription,
        canonical,
        robotsMeta,
        h1Count: h1List.length,
        h1List,
        h2List,
        wordCount,
        schemaTypes: Array.from(new Set(schemaTypes)),
        bodyPreview: bodyText.slice(0, 400),
      };
      const evidence: AgentEvidenceItem[] = [
        {
          label: `Live crawl: ${targetUrl}`,
          url: targetUrl,
          source: 'website_derived',
          timestamp: now,
          detail: `HTTP ${res.status} · Title (${title.length} chars) · ${h1List.length} H1 · ${wordCount} words · Schema: ${schemaTypes.join(', ') || 'None'}`,
        },
      ];
      await logToolCall({
        runtime,
        toolName,
        riskLevel: def.riskLevel,
        input,
        outputSummary: { status: res.status, wordCount, h1Count: h1List.length, schemaCount: schemaTypes.length },
        status: 'ok',
        durationMs: Date.now() - start,
      });
      return { tool: toolName, ok: true, data, evidence };
    }

    if (toolName === 'check_robots_and_sitemap') {
      if (!ctx.websiteUrl) throw new Error('No website URL connected.');
      const origin = new URL(ctx.websiteUrl).origin;
      const [robotsRes, sitemapRes] = await Promise.allSettled([
        fetchHtml(`${origin}/robots.txt`),
        fetchHtml(`${origin}/sitemap.xml`),
      ]);
      const robotsOk = robotsRes.status === 'fulfilled' && robotsRes.value.status < 400;
      const robotsTxt = robotsRes.status === 'fulfilled' ? robotsRes.value.html.slice(0, 1500) : '';
      const sitemapOk = sitemapRes.status === 'fulfilled' && sitemapRes.value.status < 400 && sitemapRes.value.html.includes('<loc>');
      const sitemapUrls = sitemapOk && sitemapRes.status === 'fulfilled'
        ? Array.from(sitemapRes.value.html.matchAll(/<loc>\s*(https?:\/\/[^<\s]+)\s*<\/loc>/gi)).map((m) => m[1])
        : [];
      const blockedAiBots = ['GPTBot', 'ClaudeBot', 'PerplexityBot', 'Google-Extended'].filter((bot) =>
        new RegExp(`User-agent:\\s*${bot}[\\s\\S]*?Disallow:\\s*/`, 'i').test(robotsTxt)
      );

      const data = {
        robotsUrl: `${origin}/robots.txt`,
        robotsReachable: robotsOk,
        sitemapUrl: `${origin}/sitemap.xml`,
        sitemapValid: sitemapOk,
        sitemapUrlCount: sitemapUrls.length,
        blockedAiBots,
      };
      const evidence: AgentEvidenceItem[] = [
        {
          label: 'robots.txt check',
          url: `${origin}/robots.txt`,
          source: 'website_derived',
          timestamp: now,
          detail: robotsOk ? `Reachable · Blocked AI bots: ${blockedAiBots.join(', ') || 'None detected'}` : 'Not reachable or missing',
        },
        {
          label: 'sitemap.xml check',
          url: `${origin}/sitemap.xml`,
          source: 'website_derived',
          timestamp: now,
          detail: sitemapOk ? `Valid XML sitemap with ${sitemapUrls.length} URL(s) sampled` : 'Missing or unreachable',
        },
      ];
      await logToolCall({
        runtime,
        toolName,
        riskLevel: def.riskLevel,
        input,
        outputSummary: { robotsOk, sitemapOk, sitemapUrlCount: sitemapUrls.length },
        status: 'ok',
        durationMs: Date.now() - start,
      });
      return { tool: toolName, ok: true, data, evidence };
    }

    if (toolName === 'check_broken_links') {
      const targetUrl = String(input.url || ctx.websiteUrl || '').trim();
      if (!targetUrl) throw new Error('No website URL connected.');
      const res = await fetchHtml(targetUrl);
      const $ = cheerio.load(res.html || '');
      const origin = new URL(targetUrl).origin;
      const links = new Set<string>();
      $('a[href]').each((_, el) => {
        const href = ($(el).attr('href') || '').trim();
        if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return;
        try {
          const u = new URL(href, origin);
          if (u.protocol === 'http:' || u.protocol === 'https:') links.add(u.toString());
        } catch {}
      });
      const sample = Array.from(links).slice(0, 10);
      const checked = await Promise.all(
        sample.map(async (link) => {
          const isInternal = new URL(link).origin === origin;
          try {
            const r = await fetchHtml(link);
            return { url: link, status: r.status, internal: isInternal, broken: r.status >= 400 };
          } catch (err) {
            return {
              url: link,
              status: 0,
              internal: isInternal,
              broken: true,
              error: err instanceof Error ? err.message : 'Unreachable',
            };
          }
        })
      );
      const broken = checked.filter((c) => c.broken);
      const data = {
        inspectedPage: targetUrl,
        totalUniqueLinksFound: links.size,
        checkedCount: checked.length,
        brokenCount: broken.length,
        brokenLinks: broken,
      };
      const evidence: AgentEvidenceItem[] = [
        {
          label: `Link check on ${targetUrl}`,
          url: targetUrl,
          source: 'website_derived',
          timestamp: now,
          detail: `Checked ${checked.length} of ${links.size} links · ${broken.length} broken/unreachable.`,
        },
      ];
      await logToolCall({
        runtime,
        toolName,
        riskLevel: def.riskLevel,
        input,
        outputSummary: { checked: checked.length, brokenCount: broken.length },
        status: 'ok',
        durationMs: Date.now() - start,
      });
      return { tool: toolName, ok: true, data, evidence };
    }

    if (toolName === 'analyze_aeo_geo_readiness') {
      const targetUrl = String(input.url || ctx.websiteUrl || '').trim();
      if (!targetUrl) throw new Error('No website URL connected.');
      const res = await fetchHtml(targetUrl);
      const $ = cheerio.load(res.html || '');
      const headings = $('h1, h2, h3').map((_, el) => sanitizeUntrustedText($(el).text(), 120)).get();
      const questionHeadings = headings.filter((h) => /\?|^(how|what|why|when|where|which|who|can|does|is)\b/i.test(h));
      const hasFaqSchema = $('script[type="application/ld+json"]').text().toLowerCase().includes('faqpage');
      const hasOrgSchema = $('script[type="application/ld+json"]').text().toLowerCase().includes('organization');
      const listCount = $('ul, ol').length;

      const data = {
        url: targetUrl,
        questionHeadingsCount: questionHeadings.length,
        questionHeadings: questionHeadings.slice(0, 6),
        hasFaqSchema,
        hasOrgSchema,
        structuredListCount: listCount,
        note: 'Measures AEO/GEO structural readiness; does not claim verified live engine citations.',
      };
      const evidence: AgentEvidenceItem[] = [
        {
          label: `AEO/GEO structure on ${targetUrl}`,
          url: targetUrl,
          source: 'website_derived',
          timestamp: now,
          detail: `${questionHeadings.length} question headings · FAQPage schema: ${hasFaqSchema ? 'Yes' : 'No'} · Organization schema: ${hasOrgSchema ? 'Yes' : 'No'}`,
        },
      ];
      await logToolCall({
        runtime,
        toolName,
        riskLevel: def.riskLevel,
        input,
        outputSummary: { questionHeadings: questionHeadings.length, hasFaqSchema, hasOrgSchema },
        status: 'ok',
        durationMs: Date.now() - start,
      });
      return { tool: toolName, ok: true, data, evidence };
    }

    if (toolName === 'analyze_content_gaps') {
      const keywords = (ctx.brandProfile?.targetKeywords || '')
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean);
      const combinedTitles = ctx.recentPages.map((p) => `${p.title} ${p.meta_description}`).join(' ').toLowerCase();
      const uncoveredKeywords = keywords.filter((kw) => !combinedTitles.includes(kw)).slice(0, 10);
      const thinPages = ctx.recentPages.filter((p) => p.word_count > 0 && p.word_count < 300).map((p) => p.url);
      const missingMetaPages = ctx.recentPages.filter((p) => p.meta_description.length < 30).map((p) => p.url);

      const data = {
        totalTargetKeywords: keywords.length,
        uncoveredKeywords,
        thinPages,
        missingMetaPages,
      };
      const evidence: AgentEvidenceItem[] = ctx.websiteUrl
        ? [
            {
              label: 'Workspace content gap scan',
              url: ctx.websiteUrl,
              source: 'verified_fact',
              timestamp: now,
              detail: `${uncoveredKeywords.length} target keywords not yet in page titles/meta · ${thinPages.length} thin pages (<300 words).`,
            },
          ]
        : [];
      await logToolCall({
        runtime,
        toolName,
        riskLevel: def.riskLevel,
        input,
        outputSummary: { uncoveredKeywords: uncoveredKeywords.length, thinPages: thinPages.length },
        status: 'ok',
        durationMs: Date.now() - start,
      });
      return { tool: toolName, ok: true, data, evidence };
    }

    if (toolName === 'create_optimization_proposal') {
      const targetUrl = String(input.targetUrl || ctx.websiteUrl || '');
      const actionType = String(input.actionType || 'metadata_update');
      const beforeSnapshot = (input.beforeSnapshot as Record<string, unknown>) || {};
      const afterProposal = (input.afterProposal as Record<string, unknown>) || {};
      const reason = String(input.reason || 'Improve search & AI discovery clarity.');
      const riskLevel = (input.riskLevel as 'low' | 'medium' | 'high') || 'medium';
      const proposalHash = computeProposalHash({ actionType, targetUrl, afterProposal });

      const supabase = await createSupabaseServerClient();
      const { data: approval, error } = await supabase
        .from('agent_approvals')
        .insert({
          task_id: runtime.taskId,
          workspace_id: runtime.workspaceId,
          action_type: actionType,
          target_url: targetUrl,
          before_snapshot: beforeSnapshot,
          after_proposal: afterProposal,
          proposal_hash: proposalHash,
          risk_level: riskLevel,
          reason,
          required_permission: 'content:write',
          status: 'pending',
        })
        .select('id, status, proposal_hash')
        .single();

      if (error) throw error;
      await logToolCall({
        runtime,
        toolName,
        riskLevel: def.riskLevel,
        input,
        outputSummary: { approvalId: approval?.id, status: 'pending' },
        status: 'ok',
        durationMs: Date.now() - start,
      });
      return {
        tool: toolName,
        ok: true,
        data: { approvalId: approval?.id, proposalHash, status: 'pending' },
        evidence: [],
      };
    }

    if (toolName === 'audit_internal_overlayseo') {
      const origin = (process.env.NEXT_PUBLIC_SITE_URL || 'https://overlayseo.affynk.com').replace(/\/$/, '');
      const routes = ['/', '/guides', '/privacy', '/terms', '/security', '/robots.txt', '/sitemap.xml'];
      const results = await Promise.all(
        routes.map(async (route) => {
          const url = `${origin}${route}`;
          try {
            const res = await fetchHtml(url);
            if (route.endsWith('.txt') || route.endsWith('.xml')) {
              return { route, url, status: res.status, ok: res.status < 400, bytes: res.html.length };
            }
            const $ = cheerio.load(res.html || '');
            const title = sanitizeUntrustedText($('title').first().text(), 120);
            const desc = sanitizeUntrustedText($("meta[name='description']").attr('content') || '', 220);
            const h1Count = $('h1').length;
            const hasSchema = $('script[type="application/ld+json"]').length > 0;
            return {
              route,
              url,
              status: res.status,
              ok: res.status < 400 && title.length > 0 && h1Count >= 1,
              titleLength: title.length,
              metaDescLength: desc.length,
              h1Count,
              hasSchema,
            };
          } catch (err) {
            return {
              route,
              url,
              status: 0,
              ok: false,
              error: err instanceof Error ? err.message : 'Fetch failed',
            };
          }
        })
      );
      const evidence: AgentEvidenceItem[] = results.map((r) => ({
        label: `Internal route ${r.route}`,
        url: r.url,
        source: 'website_derived',
        timestamp: now,
        detail: r.ok
          ? `HTTP ${r.status}${typeof r.titleLength === 'number' ? ` · Title ${r.titleLength}c · Meta ${r.metaDescLength}c · Schema: ${r.hasSchema ? 'Yes' : 'No'}` : ''}`
          : `Issue: ${r.error || `HTTP ${r.status}`}`,
      }));
      await logToolCall({
        runtime,
        toolName,
        riskLevel: def.riskLevel,
        input,
        outputSummary: { routesChecked: results.length, healthy: results.filter((r) => r.ok).length },
        status: 'ok',
        durationMs: Date.now() - start,
      });
      return { tool: toolName, ok: true, data: { origin, results }, evidence };
    }

    throw new Error(`Tool "${toolName}" is not directly runnable in this step.`);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Tool execution failed';
    await logToolCall({
      runtime,
      toolName,
      riskLevel: def.riskLevel,
      input,
      outputSummary: {},
      status: 'failed',
      durationMs: Date.now() - start,
      errorMessage: msg,
    });
    return { tool: toolName, ok: false, data: {}, evidence: [], error: msg };
  }
}

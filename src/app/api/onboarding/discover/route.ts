import { NextResponse } from "next/server";
import * as cheerio from "cheerio";
import { fetchHtml } from "@/lib/fetchHtml";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getActiveWorkspace } from "@/lib/supabase/workspace";
import { calculateAIReadiness } from "@/lib/readiness/score";
import { checkRateLimit, getClientScopeKey } from "@/lib/security/rateLimit";
import { parseWorkspaceDomain, isUrlAllowedForWorkspaceDomain } from "@/lib/security/domainGuard";
import { assertWorkspacePermission } from "@/lib/saas/rbac";
import { recordUsageOnce } from "@/lib/saas/entitlements";
import { diagnoseCrawlFailure } from "@/lib/seo/platformSupport";

export const maxDuration = 60;

interface DiscoveredSection {
  section_type: string;
  label: string;
  selector: string;
  text_content: string;
  word_count: number;
}

function extractSections($: cheerio.CheerioAPI): DiscoveredSection[] {
  const sections: DiscoveredSection[] = [];
  const candidates: Array<{ selector: string; type: string; label: string }> = [
    { selector: "header", type: "header", label: "Site Header" },
    { selector: "nav", type: "navigation", label: "Primary Navigation" },
    { selector: "main h1", type: "hero", label: "Hero Headline" },
    { selector: "section", type: "content_section", label: "Content Section" },
    { selector: "footer", type: "footer", label: "Site Footer" },
  ];

  for (const c of candidates) {
    $(c.selector).slice(0, 3).each((idx, el) => {
      const text = $(el).text().replace(/\s+/g, " ").trim();
      if (text.length > 0) {
        sections.push({
          section_type: c.type,
          label: idx === 0 ? c.label : `${c.label} ${idx + 1}`,
          selector: c.selector,
          text_content: text.slice(0, 400),
          word_count: text.split(/\s+/).filter(Boolean).length,
        });
      }
    });
  }
  return sections;
}

export async function POST(req: Request) {
  const wantsStream = new URL(req.url).searchParams.get("stream") === "1";
  const ctx = await getActiveWorkspace();
  if (!ctx) {
    return NextResponse.json({ ok: false, error: "Authentication required" }, { status: 401 });
  }
  const perm = assertWorkspacePermission(ctx.role, "audit:run");
  if (!perm.allowed) {
    return NextResponse.json({ ok: false, error: perm.reason }, { status: 403 });
  }
  const rl = await checkRateLimit({
    scopeKey: getClientScopeKey(req, ctx?.userId),
    endpoint: "/api/onboarding/discover",
    limit: 15,
    windowSeconds: 60,
  });
  if (!rl.allowed) {
    return NextResponse.json({ ok: false, error: "Discovery rate limit reached. Please wait a minute." }, { status: 429 });
  }

  const runDiscovery = async (emit?: (message: string) => void): Promise<{ statusCode: number; payload: Record<string, unknown> }> => {
    const body = await req.json();
    const rawUrl = String(body?.websiteUrl || "").trim();
    if (!rawUrl) {
      return { statusCode: 400, payload: { ok: false, error: "Website URL is required for discovery." } };
    }

    let parsedDomain;
    try {
      parsedDomain = parseWorkspaceDomain(rawUrl);
    } catch (err) {
      return {
        statusCode: 400,
        payload: { ok: false, error: err instanceof Error ? err.message : "Enter a valid website URL." },
      };
    }

    const supabaseCheck = await createSupabaseServerClient();
    const { data: wsRow } = await supabaseCheck
      .from("workspaces")
      .select("primary_root_domain")
      .eq("id", ctx.workspaceId)
      .maybeSingle();

    const workspaceRoot = (wsRow?.primary_root_domain as string | null) || parsedDomain.rootDomain;
    const domainCheck = isUrlAllowedForWorkspaceDomain(rawUrl, workspaceRoot);
    if (!domainCheck.allowed) {
      return {
        statusCode: 409,
        payload: { ok: false, code: "DOMAIN_LOCKED_TO_WORKSPACE", error: domainCheck.reason },
      };
    }

    const origin = parsedDomain.origin;
    const domain = workspaceRoot;

    // 1. Fetch homepage
    emit?.(`Connecting to ${domain} over HTTPS…`);
    let homeRes;
    try {
      homeRes = await fetchHtml(origin);
    } catch (err) {
      const reason = diagnoseCrawlFailure(0, "", err instanceof Error ? err.message : "Connection failed");
      return { statusCode: 422, payload: { ok: false, error: `Could not crawl ${domain}: ${reason}` } };
    }
    if (homeRes.status >= 400 || !homeRes.html || homeRes.html.trim().length < 40) {
      const reason = diagnoseCrawlFailure(homeRes.status, homeRes.html);
      return { statusCode: 422, payload: { ok: false, error: `Could not crawl ${domain}: ${reason}` } };
    }

    emit?.("Mapping homepage sections, navigation & metadata…");
    const $home = cheerio.load(homeRes.html);
    const homeTitle = $home("title").first().text().trim() || domain;
    const homeMeta = ($home("meta[name='description']").attr("content") || "").trim();
    const homeSections = extractSections($home);

    // 2. Discover internal links from homepage
    const internalUrls = new Set<string>([origin]);
    $home("a[href]").each((_, el) => {
      const href = ($home(el).attr("href") || "").trim();
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return;
      try {
        const u = new URL(href, origin);
        if (isUrlAllowedForWorkspaceDomain(u.toString(), domain).allowed && !u.pathname.match(/\.(png|jpg|jpeg|svg|webp|pdf|zip|css|js)$/i)) {
          u.hash = "";
          internalUrls.add(u.toString());
        }
      } catch {}
    });

    // 3. Probe sitemap.xml for additional real URLs (up to 25)
    emit?.(`Checking ${domain}/sitemap.xml for key pages…`);
    let hasSitemap = false;
    try {
      const smRes = await fetchHtml(`${origin}/sitemap.xml`);
      if (smRes.status === 200 && smRes.html.includes("<loc>")) {
        hasSitemap = true;
        const locs = Array.from(smRes.html.matchAll(/<loc>\s*(https?:\/\/[^<\s]+)\s*<\/loc>/gi)).map((m) => m[1]);
        for (const loc of locs.slice(0, 25)) {
          if (isUrlAllowedForWorkspaceDomain(loc, domain).allowed) {
            internalUrls.add(loc);
          }
        }
      }
    } catch {}

    const discoveredList = Array.from(internalUrls);
    // Crawl up to 5 real pages in addition to homepage for real metrics
    const pagesToAnalyze = discoveredList.slice(0, 6);
    const analyzedPages: Array<{
      url: string;
      canonical_url: string;
      status_code: number;
      title: string;
      meta_description: string;
      h1_count: number;
      h2_count: number;
      word_count: number;
      schema_types: string[];
      missingMeta: boolean;
    }> = [];

    const topicTokens = new Set<string>();
    const stopWords = new Set(["about", "home", "your", "with", "from", "this", "that", "more", "learn", "page", "site", "privacy", "terms"]);

    for (let idx = 0; idx < pagesToAnalyze.length; idx++) {
      const pageUrl = pagesToAnalyze[idx];
      try {
        const shortPath = new URL(pageUrl).pathname || "/";
        emit?.(`Analyzing page ${idx + 1} of ${pagesToAnalyze.length}: ${shortPath}…`);
        const res = pageUrl === origin ? homeRes : await fetchHtml(pageUrl);
        if (res.status >= 400 || !res.html) continue;
        const $p = pageUrl === origin ? $home : cheerio.load(res.html);
        const title = $p("title").first().text().trim();
        const metaDesc = ($p("meta[name='description']").attr("content") || "").trim();
        const canonical = ($p("link[rel='canonical']").attr("href") || pageUrl).trim();
        const h1Count = $p("h1").length;
        const h2Count = $p("h2").length;
        const bodyText = $p("body").text().replace(/\s+/g, " ").trim();
        const wordCount = bodyText.split(/\s+/).filter(Boolean).length;

        const schemaTypes: string[] = [];
        $p('script[type="application/ld+json"]').each((_, el) => {
          try {
            const parsedJson = JSON.parse($p(el).html() || "{}");
            const t = parsedJson["@type"];
            if (typeof t === "string") schemaTypes.push(t);
            else if (Array.isArray(t)) schemaTypes.push(...t.filter((x) => typeof x === "string"));
          } catch {}
        });

        `${title} ${$p("h1, h2").text()}`
          .toLowerCase()
          .replace(/[^a-z0-9\s]/g, " ")
          .split(/\s+/)
          .filter((w) => w.length > 4 && !stopWords.has(w))
          .slice(0, 5)
          .forEach((w) => topicTokens.add(w));

        analyzedPages.push({
          url: pageUrl,
          canonical_url: canonical,
          status_code: res.status || 200,
          title,
          meta_description: metaDesc,
          h1_count: h1Count,
          h2_count: h2Count,
          word_count: wordCount,
          schema_types: Array.from(new Set(schemaTypes)),
          missingMeta: metaDesc.length < 30,
        });
      } catch {}
    }

    const pagesDiscovered = discoveredList.length;
    const pagesAnalyzed = Math.max(1, analyzedPages.length);
    const sectionsIdentified = homeSections.length;
    const topicsFound = Math.max(topicTokens.size, Array.isArray(body?.targetKeywords) ? body.targetKeywords.length : 0);
    const missingMetaCount = analyzedPages.filter((p) => p.missingMeta).length;

    // Compute real scores from crawled pages
    emit?.("Calculating Traditional SEO, AEO, GEO & AI Readiness…");
    const avgWords = analyzedPages.reduce((s, p) => s + p.word_count, 0) / pagesAnalyzed;
    const hasSchema = analyzedPages.some((p) => p.schema_types.length > 0);
    const tradScore = Math.min(96, Math.round(52 + (homeMeta ? 14 : 0) + (hasSitemap ? 10 : 0) + (hasSchema ? 10 : 0) + Math.min(10, pagesAnalyzed * 2)));
    const aeoScore = Math.min(95, Math.round(40 + (hasSchema ? 18 : 0) + Math.min(20, sectionsIdentified * 3) + (avgWords > 250 ? 12 : 4)));
    const geoScore = Math.min(95, Math.round(38 + (topicsFound >= 4 ? 18 : topicsFound * 4) + (avgWords > 300 ? 18 : 6) + (hasSchema ? 12 : 0)));
    const overallAuditScore = Math.round((tradScore + aeoScore + geoScore) / 3);

    const kwList = Array.isArray(body?.targetKeywords)
      ? body.targetKeywords
      : String(body?.targetKeywords || "")
          .split(",")
          .map((s: string) => s.trim())
          .filter(Boolean);

    const assessment = calculateAIReadiness({
      websiteConnected: true,
      businessDescription: String(body?.businessDescription || homeMeta || ""),
      niche: String(body?.niche || ""),
      businessConfirmed: Boolean(body?.businessDescription && String(body.businessDescription).trim().length >= 25),
      primaryAudience: String(body?.primaryAudience || ""),
      customerProblemsCount: String(body?.customerProblem || "").trim() ? 1 : 0,
      audienceConfirmed: Boolean(body?.primaryAudience && String(body.primaryAudience).trim().length >= 10),
      toneStyle: String(body?.toneStyle || ""),
      voiceConfirmed: Boolean(body?.toneStyle && String(body.toneStyle).trim().length > 0),
      pagesCrawledCount: pagesDiscovered,
      sectionsAnalyzedCount: sectionsIdentified,
      targetKeywordsCount: Math.max(kwList.length, topicsFound),
      seoGoalsCount: Array.isArray(body?.seoGoals) ? body.seoGoals.length : body?.conversionGoal ? 1 : 0,
      conversionGoal: String(body?.conversionGoal || (Array.isArray(body?.seoGoals) ? body.seoGoals[0] : "") || ""),
      userFeedbackCount: 1,
    });

    let jobId: string | null = null;
    let websiteId: string | null = null;

    if (ctx) {
      const supabase = await createSupabaseServerClient();
      const { data: existingSite } = await supabase
        .from("websites")
        .select("id")
        .eq("workspace_id", ctx.workspaceId)
        .eq("domain", domain)
        .maybeSingle();

      websiteId = existingSite?.id ?? null;

      if (!websiteId) {
        const { data: created } = await supabase
          .from("websites")
          .insert({
            workspace_id: ctx.workspaceId,
            domain,
            root_url: origin,
            name: String(body?.websiteName || homeTitle || domain).slice(0, 80),
            site_title: homeTitle.slice(0, 140),
            last_crawled_at: new Date().toISOString(),
          })
          .select("id")
          .single();
        websiteId = created?.id ?? null;
      } else {
        await supabase
          .from("websites")
          .update({
            site_title: homeTitle.slice(0, 140),
            last_crawled_at: new Date().toISOString(),
            onboarding_completed: true,
            onboarding_step: 8,
          })
          .eq("id", websiteId);
      }

      if (websiteId) {
        // Persist crawled pages
        if (analyzedPages.length > 0) {
          await supabase.from("website_pages").upsert(
            analyzedPages.map((p) => ({
              website_id: websiteId,
              url: p.url,
              canonical_url: p.canonical_url,
              status_code: p.status_code,
              title: p.title,
              meta_description: p.meta_description,
              h1_count: p.h1_count,
              h2_count: p.h2_count,
              word_count: p.word_count,
              schema_types: p.schema_types,
              last_crawled_at: new Date().toISOString(),
            })),
            { onConflict: "website_id,url" }
          );
        }

        // Persist sections
        if (homeSections.length > 0) {
          await supabase.from("website_sections").insert(
            homeSections.map((s) => ({
              workspace_id: ctx.workspaceId,
              website_id: websiteId,
              ...s,
            }))
          );
        }

        // Persist knowledge document
        await supabase.from("website_knowledge_documents").insert({
          workspace_id: ctx.workspaceId,
          website_id: websiteId,
          source_type: "crawl",
          title: `${domain}: Initial Discovery Snapshot`,
          content: `Title: ${homeTitle}\nDescription: ${homeMeta}\nTopics: ${Array.from(topicTokens).join(", ")}\nPages discovered: ${pagesDiscovered}`,
          metadata: {
            hasSitemap,
            pagesDiscovered,
            pagesAnalyzed,
            sectionsIdentified,
            topicsFound,
          },
        });

        // Persist audit_runs
        await supabase.from("audit_runs").insert({
          website_id: websiteId,
          mode: "quick",
          status: "completed",
          pages_discovered: pagesDiscovered,
          pages_analyzed: pagesAnalyzed,
          scores: { overall: overallAuditScore, trad: tradScore, aeo: aeoScore, geo: geoScore },
          summary: { hasSitemap, discoveredUrls: discoveredList.slice(0, 60) },
          completed_at: new Date().toISOString(),
        });

        // Persist readiness assessment
        await supabase.from("ai_readiness_assessments").upsert(
          {
            website_id: websiteId,
            overall_score: assessment.overallScore,
            state: assessment.state,
            dimensions: assessment.dimensions,
            missing_items: assessment.missingItems,
          },
          { onConflict: "website_id" }
        );

        // Persist background job record
        const { data: job } = await supabase
          .from("background_jobs")
          .insert({
            workspace_id: ctx.workspaceId,
            website_id: websiteId,
            job_type: "onboarding_discovery",
            status: "completed",
            payload: { url: origin },
            result: {
              pagesDiscovered,
              pagesAnalyzed,
              sectionsIdentified,
              topicsFound,
              hasSitemap,
              missingMetaCount,
              scores: { overall: overallAuditScore, trad: tradScore, aeo: aeoScore, geo: geoScore },
            },
            started_at: new Date().toISOString(),
            completed_at: new Date().toISOString(),
          })
          .select("id")
          .single();

        jobId = job?.id ?? null;
      }
    }

    return {
      statusCode: 200,
      payload: {
        ok: true,
        jobId,
        websiteId,
        discovery: {
          domain,
          origin,
          hasSitemap,
          pagesDiscovered,
          pagesAnalyzed,
          sectionsIdentified,
          topicsFound,
          missingMetaCount,
          topics: Array.from(topicTokens),
          discoveredUrls: discoveredList.slice(0, 12),
          scores: { overall: overallAuditScore, trad: tradScore, aeo: aeoScore, geo: geoScore },
        },
        assessment,
      },
    };
  };

  if (wantsStream) {
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        const send = (obj: unknown) => {
          controller.enqueue(encoder.encode(`${JSON.stringify(obj)}\n`));
        };
        try {
          const out = await runDiscovery((message) => send({ type: "progress", message }));
          send({ type: "result", data: out.payload });
        } catch (err) {
          send({
            type: "result",
            data: { ok: false, error: err instanceof Error ? err.message : "Website discovery failed." },
          });
        } finally {
          controller.close();
        }
      },
    });
    return new Response(stream, {
      headers: {
        "Content-Type": "application/x-ndjson; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
      },
    });
  }

  try {
    const out = await runDiscovery();
    return NextResponse.json(out.payload, { status: out.statusCode });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Website discovery failed." },
      { status: 500 }
    );
  }
}

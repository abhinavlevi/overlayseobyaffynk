import { NextResponse } from "next/server";
import * as cheerio from "cheerio";
import { fetchHtml } from "@/lib/fetchHtml";
import { checkRateLimit, getClientScopeKey } from "@/lib/security/rateLimit";
import { getActiveWorkspace } from "@/lib/supabase/workspace";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { parseWorkspaceDomain, isUrlAllowedForWorkspaceDomain } from "@/lib/security/domainGuard";
import { detectWebsitePlatform, diagnoseCrawlFailure } from "@/lib/seo/platformSupport";
import { apiErrorResponse } from "@/lib/errors/apiResponse";

function inferIndustryAndTopics(title: string, description: string, bodyText: string) {
  const combined = `${title} ${description} ${bodyText}`.toLowerCase();
  const industryMap: Array<{ label: string; keywords: string[]; audience: string; problems: string }> = [
    {
      label: "B2B SaaS & Cloud Software",
      keywords: ["saas", "software", "platform", "api", "cloud", "workflow", "automation", "dashboard", "analytics"],
      audience: "Engineering, product, and growth teams at software companies",
      problems: "Slow manual workflows, disconnected tools, and lack of visibility",
    },
    {
      label: "E-Commerce & Retail",
      keywords: ["shop", "store", "cart", "checkout", "shipping", "collection", "price", "buy now"],
      audience: "Online shoppers looking for quality products and fast delivery",
      problems: "Finding trustworthy products with clear pricing and fast shipping",
    },
    {
      label: "Marketing & SEO Agency",
      keywords: ["seo", "marketing", "agency", "traffic", "rankings", "growth", "conversion", "leads"],
      audience: "Founders, CMOs, and marketing leaders seeking predictable pipeline",
      problems: "Stagnant organic growth and low conversion rates",
    },
    {
      label: "Developer Tools & Infrastructure",
      keywords: ["sdk", "cli", "deploy", "kubernetes", "git", "runtime", "database", "open source"],
      audience: "Software engineers, DevOps teams, and technical founders",
      problems: "Complex infrastructure setup and slow deployment pipelines",
    },
    {
      label: "Fintech & Financial Services",
      keywords: ["payments", "billing", "invoice", "banking", "treasury", "compliance", "fintech"],
      audience: "Finance teams, founders, and businesses managing payments",
      problems: "Payment friction, compliance overhead, and manual reconciliation",
    },
    {
      label: "Education & Knowledge",
      keywords: ["learn", "course", "academy", "training", "students", "certification", "curriculum"],
      audience: "Learners, professionals, and teams building new skills",
      problems: "Finding structured, practical learning resources",
    },
  ];

  let matched = industryMap[0];
  let bestHits = 0;
  for (const item of industryMap) {
    const hits = item.keywords.reduce((acc, kw) => acc + (combined.includes(kw) ? 1 : 0), 0);
    if (hits > bestHits) {
      bestHits = hits;
      matched = item;
    }
  }

  // Extract top candidate keywords from title/h1/description
  const stop = new Set(["the", "and", "for", "with", "your", "that", "this", "from", "into", "about", "home", "page", "more", "best", "build", "make"]);
  const words = `${title} ${description}`
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 3 && !stop.has(w));
  const uniqueTopics = Array.from(new Set(words)).slice(0, 6);

  return {
    industry: bestHits > 0 ? matched.label : "Digital Business & Services",
    suggestedAudience: bestHits > 0 ? matched.audience : "Businesses and customers searching online for your offerings",
    suggestedProblems: bestHits > 0 ? matched.problems : "Finding clear, trustworthy answers and solutions online",
    suggestedTopics: uniqueTopics,
  };
}

export async function POST(req: Request) {
  const wantsStream = new URL(req.url).searchParams.get("stream") === "1";
  const ctx = await getActiveWorkspace();
  if (!ctx) {
    return NextResponse.json({ ok: false, error: "Authentication required" }, { status: 401 });
  }

  const rl = await checkRateLimit({
    scopeKey: getClientScopeKey(req, ctx.userId),
    endpoint: "/api/onboarding/validate-website",
    limit: 30,
    windowSeconds: 60,
  });
  if (!rl.allowed) {
    return NextResponse.json({ ok: false, error: "Rate limit exceeded. Wait a moment and try again." }, { status: 429 });
  }

  const runValidation = async (emit?: (message: string) => void) => {
    const body = await req.json();
    const rawUrl = String(body?.url || "").trim();
    if (!rawUrl) {
      return { statusCode: 400, payload: { ok: false, error: "Please enter a website URL." } };
    }

    emit?.("Validating domain format…");
    let parsedDomain;
    try {
      parsedDomain = parseWorkspaceDomain(rawUrl);
    } catch (err) {
      return {
        statusCode: 400,
        payload: {
          ok: false,
          error: err instanceof Error ? err.message : "That doesn't look like a valid domain or URL (e.g. yourwebsite.com).",
        },
      };
    }

    emit?.(`Checking workspace rules for ${parsedDomain.rootDomain}…`);
    const supabase = await createSupabaseServerClient();
    const { data: workspace } = await supabase
      .from("workspaces")
      .select("primary_root_domain")
      .eq("id", ctx.workspaceId)
      .maybeSingle();

    if (workspace?.primary_root_domain) {
      const match = isUrlAllowedForWorkspaceDomain(rawUrl, workspace.primary_root_domain);
      if (!match.allowed) {
        return {
          statusCode: 409,
          payload: { ok: false, code: "DOMAIN_LOCKED_TO_WORKSPACE", error: match.reason },
        };
      }
    }

    const domain = parsedDomain.rootDomain;
    emit?.(`Connecting to ${domain} over HTTPS…`);
    let html = "";
    let status = 0;
    let fetchErrMsg = "";
    try {
      const res = await fetchHtml(parsedDomain.origin);
      html = res.html;
      status = res.status;
    } catch (err) {
      fetchErrMsg = err instanceof Error ? err.message : "Connection failed";
    }

    if (status >= 400 || !html || html.trim().length < 40) {
      emit?.(`Checking fallback diagnostics for ${domain}…`);
      const cleanBrand =
        domain.split(".")[0]?.replace(/^./, (c) => c.toUpperCase()) || domain;
      const reason = diagnoseCrawlFailure(status, html, fetchErrMsg);
      const platformGuess = detectWebsitePlatform(html, parsedDomain.hostname);
      return {
        statusCode: 200,
        payload: {
          ok: true,
          reachable: false,
          warning: `Connected ${domain}, but it could not be crawled automatically: ${reason}`,
          platformSupported: platformGuess.supported,
          supportNote: platformGuess.supportNote || null,
          website: {
            normalizedUrl: parsedDomain.origin,
            domain: parsedDomain.hostname,
            rootDomain: parsedDomain.rootDomain,
            brandName: cleanBrand.slice(0, 60),
            siteTitle: cleanBrand,
            metaDescription: "",
            faviconUrl: `${parsedDomain.origin}/favicon.ico`,
            detectedPlatform: platformGuess.platform === "Custom Web" ? "" : platformGuess.platform,
            h1: "",
          },
          inferred: {},
        },
      };
    }

    emit?.("Reading title, headings & platform signals…");
    const $ = cheerio.load(html);
    const title = ($("title").first().text() || $("meta[property='og:title']").attr("content") || domain).trim();
    const metaDescription = ($("meta[name='description']").attr("content") || $("meta[property='og:description']").attr("content") || "").trim();
    const h1 = $("h1").first().text().trim();
    const bodySnippet = $("p").slice(0, 4).map((_, el) => $(el).text().trim()).get().join(" ").slice(0, 500);

    const iconHref =
      $("link[rel='icon']").attr("href") ||
      $("link[rel='shortcut icon']").attr("href") ||
      $("link[rel='apple-touch-icon']").attr("href") ||
      "/favicon.ico";

    let faviconUrl = `${parsedDomain.origin}/favicon.ico`;
    try {
      faviconUrl = new URL(iconHref, parsedDomain.origin).toString();
    } catch {}

    emit?.("Inferring industry, audience & core topics…");
    const platformInfo = detectWebsitePlatform(html, parsedDomain.hostname);
    const detectedPlatform = platformInfo.platform;
    const inferred = inferIndustryAndTopics(title, metaDescription, `${h1} ${bodySnippet}`);

    const cleanBrand =
      title.split(/[|\-–—·:]/)[0]?.trim() ||
      domain.split(".")[0]?.replace(/^./, (c) => c.toUpperCase()) ||
      domain;

    return {
      statusCode: 200,
      payload: {
        ok: true,
        reachable: true,
        platformSupported: platformInfo.supported,
        supportNote: platformInfo.supportNote || null,
        warning: platformInfo.supported ? null : platformInfo.supportNote,
        website: {
          normalizedUrl: parsedDomain.origin,
          domain: parsedDomain.hostname,
          rootDomain: parsedDomain.rootDomain,
          brandName: cleanBrand.slice(0, 60),
          siteTitle: title.slice(0, 140),
          metaDescription: metaDescription.slice(0, 300),
          faviconUrl,
          detectedPlatform,
          h1: h1.slice(0, 160),
        },
        inferred: {
          industry: inferred.industry,
          businessDescription: metaDescription || (h1 ? `${cleanBrand}: ${h1}` : ""),
          primaryAudience: inferred.suggestedAudience,
          customerProblems: inferred.suggestedProblems,
          topics: inferred.suggestedTopics,
        },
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
          const out = await runValidation((message) => send({ type: "progress", message }));
          send({ type: "result", data: out.payload });
        } catch (err) {
          send({
            type: "result",
            data: { ok: false, error: err instanceof Error ? err.message : "Validation failed" },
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
    const out = await runValidation();
    return NextResponse.json(out.payload, { status: out.statusCode });
  } catch (err) {
    return apiErrorResponse(err, {
      route: "/api/onboarding/validate-website",
      operation: "validate_website",
      status: 422,
    });
  }
}

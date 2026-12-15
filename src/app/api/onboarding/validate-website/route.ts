import { NextResponse } from "next/server";
import * as cheerio from "cheerio";
import { fetchHtml } from "@/lib/fetchHtml";
import { checkRateLimit, getClientScopeKey } from "@/lib/security/rateLimit";
import { getActiveWorkspace } from "@/lib/supabase/workspace";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { parseWorkspaceDomain, isUrlAllowedForWorkspaceDomain } from "@/lib/security/domainGuard";
import { apiErrorResponse } from "@/lib/errors/apiResponse";

function detectPlatform(html: string): string {
  const lower = html.toLowerCase();
  if (lower.includes("__next_data__") || lower.includes("/_next/static")) return "Next.js";
  if (lower.includes("wp-content") || lower.includes("wp-includes")) return "WordPress";
  if (lower.includes("cdn.shopify.com") || lower.includes("shopify-section")) return "Shopify";
  if (lower.includes("w-webflow-badge") || lower.includes("data-wf-site")) return "Webflow";
  if (lower.includes("framerusercontent.com") || lower.includes("data-framer-")) return "Framer";
  if (lower.includes("wixstatic.com") || lower.includes("x-wix-")) return "Wix";
  if (lower.includes("ghost-url") || lower.includes("content=\"ghost")) return "Ghost";
  return "Custom Web";
}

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

  try {
    const body = await req.json();
    const rawUrl = String(body?.url || "").trim();
    if (!rawUrl) {
      return NextResponse.json({ ok: false, error: "Please enter a website URL." }, { status: 400 });
    }

    let parsedDomain;
    try {
      parsedDomain = parseWorkspaceDomain(rawUrl);
    } catch (err) {
      return NextResponse.json(
        { ok: false, error: err instanceof Error ? err.message : "That doesn't look like a valid domain or URL (e.g. yourwebsite.com)." },
        { status: 400 }
      );
    }

    const supabase = await createSupabaseServerClient();
    const { data: workspace } = await supabase
      .from("workspaces")
      .select("primary_root_domain")
      .eq("id", ctx.workspaceId)
      .maybeSingle();

    if (workspace?.primary_root_domain) {
      const match = isUrlAllowedForWorkspaceDomain(rawUrl, workspace.primary_root_domain);
      if (!match.allowed) {
        return NextResponse.json({ ok: false, code: "DOMAIN_LOCKED_TO_WORKSPACE", error: match.reason }, { status: 409 });
      }
    }

    const domain = parsedDomain.rootDomain;
    let html = "";
    let status = 0;
    try {
      const res = await fetchHtml(parsedDomain.origin);
      html = res.html;
      status = res.status;
    } catch {
      // Allow domain connection to proceed if the domain is valid/public but blocks datacenter crawlers
    }

    if (status >= 400 || !html || html.trim().length < 40) {
      const cleanBrand =
        domain.split(".")[0]?.replace(/^./, (c) => c.toUpperCase()) || domain;
      return NextResponse.json({
        ok: true,
        reachable: false,
        warning: `Connected ${domain}. Live preview could not be fetched (HTTP ${status || "firewall/TLS"}), so you can verify ownership via DNS TXT.`,
        website: {
          normalizedUrl: parsedDomain.origin,
          domain: parsedDomain.hostname,
          rootDomain: parsedDomain.rootDomain,
          brandName: cleanBrand.slice(0, 60),
          siteTitle: cleanBrand,
          metaDescription: "",
          faviconUrl: `${parsedDomain.origin}/favicon.ico`,
          detectedPlatform: "",
          h1: "",
        },
        inferred: {},
      });
    }

    const $ = cheerio.load(html);
    const title = ($("title").first().text() || $("meta[property='og:title']").attr("content") || domain).trim();
    const metaDescription = ($("meta[name='description']").attr("content") || $("meta[property='og:description']").attr("content") || "").trim();
    const h1 = $("h1").first().text().trim();
    const bodySnippet = $("p").slice(0, 4).map((_, el) => $(el).text().trim()).get().join(" ").slice(0, 500);

    // Resolve favicon
    const iconHref =
      $("link[rel='icon']").attr("href") ||
      $("link[rel='shortcut icon']").attr("href") ||
      $("link[rel='apple-touch-icon']").attr("href") ||
      "/favicon.ico";

    let faviconUrl = `${parsedDomain.origin}/favicon.ico`;
    try {
      faviconUrl = new URL(iconHref, parsedDomain.origin).toString();
    } catch {}

    const detectedPlatform = detectPlatform(html);
    const inferred = inferIndustryAndTopics(title, metaDescription, `${h1} ${bodySnippet}`);

    const cleanBrand =
      title.split(/[|\-–—·:]/)[0]?.trim() ||
      domain.split(".")[0]?.replace(/^./, (c) => c.toUpperCase()) ||
      domain;

    return NextResponse.json({
      ok: true,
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
    });
  } catch (err) {
    return apiErrorResponse(err, {
      route: "/api/onboarding/validate-website",
      operation: "validate_website",
      status: 422,
    });
  }
}

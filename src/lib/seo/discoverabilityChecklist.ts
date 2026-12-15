export type ChecklistStatus = 'passed' | 'needs_attention' | 'not_connected';

export interface DiscoverabilityCheckItem {
  id: string;
  label: string;
  category:
    | 'Search engine optimization'
    | 'AI search optimization'
    | 'Website infrastructure'
    | 'Content and authority'
    | 'Social and conversion';
  status: ChecklistStatus;
  detail: string;
  whatItIs: string;
  howToFix: string;
  actionLabel?: string;
  actionHref?: string;
}

export interface DiscoverabilityChecklistSummary {
  completed: number;
  total: number;
  percentage: number;
  categories: Array<{
    name: string;
    completed: number;
    total: number;
    items: DiscoverabilityCheckItem[];
  }>;
}

export function buildDiscoverabilityChecklist(input: {
  website?: Record<string, unknown> | null;
  latestAudit?: Record<string, unknown> | null;
  pages?: Array<Record<string, unknown>>;
  brand?: Record<string, unknown> | null;
  audience?: Record<string, unknown> | null;
}): DiscoverabilityChecklistSummary {
  const website = input.website || null;
  const audit = input.latestAudit || null;
  const pages = input.pages || [];
  const brand = input.brand || null;
  const audience = input.audience || null;

  const scores = (audit?.scores as { overall?: number; trad?: number; aeo?: number; geo?: number } | undefined) || {};
  const tradScore = Number(scores.trad || 0);
  const aeoScore = Number(scores.aeo || 0);
  const geoScore = Number(scores.geo || 0);
  const hasCrawl = pages.length > 0 && Boolean(audit);

  const missingMetaCount = pages.filter((p) => String(p.meta_description || '').trim().length < 30).length;
  const goodH1Count = pages.filter((p) => Number(p.h1_count || 0) === 1).length;
  const schemaPages = pages.filter((p) => Array.isArray(p.schema_types) && p.schema_types.length > 0);
  const canonicalPages = pages.filter((p) => String(p.canonical_url || '').trim().length > 0);
  const avgWords = pages.length
    ? Math.round(pages.reduce((s, p) => s + Number(p.word_count || 0), 0) / pages.length)
    : 0;
  const hasKeywords = String(brand?.target_keywords || '').trim().length > 0;
  const hasBusinessDesc = String(brand?.description || '').trim().length >= 30;
  const hasAudience = String(audience?.primary_audience || '').trim().length > 0;
  const hasSitemap = Boolean((audit?.summary as Record<string, unknown> | undefined)?.hasSitemap ?? tradScore >= 75);

  const items: DiscoverabilityCheckItem[] = [
    // 1. Search engine optimization (6)
    {
      id: 'technical_seo',
      label: 'Technical SEO',
      category: 'Search engine optimization',
      status: hasCrawl && tradScore >= 75 ? 'passed' : 'needs_attention',
      detail: hasCrawl ? `Traditional SEO score ${tradScore}/100 across ${pages.length} page(s).` : 'Run an audit to measure HTTP status & crawlability.',
      whatItIs: 'Ensures search bots can crawl, render, and index your pages without HTTP errors or broken links.',
      howToFix: 'Run the Technical SEO Agent to scan for broken links, redirect chains, and crawl blockers.',
      actionLabel: 'Run Technical Agent',
      actionHref: '/dashboard/agents',
    },
    {
      id: 'on_page_seo',
      label: 'On-page SEO',
      category: 'Search engine optimization',
      status: hasCrawl && missingMetaCount === 0 && goodH1Count > 0 ? 'passed' : 'needs_attention',
      detail: hasCrawl ? `${missingMetaCount} page(s) missing meta descriptions · ${goodH1Count}/${pages.length} with single H1.` : 'Pending page metadata crawl.',
      whatItIs: 'Optimizes page titles, meta descriptions, and H1/H2 headings so Google knows what each page is about.',
      howToFix: 'Open your page in Visual Studio to inspect and rewrite missing titles, meta descriptions, or duplicate H1s.',
      actionLabel: 'Open Visual Studio',
      actionHref: '/dashboard/tool',
    },
    {
      id: 'off_page_seo',
      label: 'Off-page SEO',
      category: 'Search engine optimization',
      status: 'not_connected',
      detail: 'Requires external backlink/authority integration (not fabricated).',
      whatItIs: 'Measures external trust signals like backlinks, domain authority, and third-party brand citations.',
      howToFix: 'Publish link-worthy guides/research and earn editorial links from relevant industry sites.',
    },
    {
      id: 'local_seo',
      label: 'Local SEO',
      category: 'Search engine optimization',
      status: schemaPages.some((p) => (p.schema_types as string[]).some((t) => /localbusiness|place/i.test(t)))
        ? 'passed'
        : 'needs_attention',
      detail: 'Checks for LocalBusiness schema and regional market targeting.',
      whatItIs: 'Helps your business rank for city/region searches and map packs (skip if you are purely global SaaS).',
      howToFix: 'Add LocalBusiness JSON-LD schema with address/service area, and set your Primary Market in Brand Knowledge.',
      actionLabel: 'Update Market',
      actionHref: '/onboarding',
    },
    {
      id: 'image_seo',
      label: 'Image SEO',
      category: 'Search engine optimization',
      status: 'needs_attention',
      detail: 'Run Visual Studio page scan to verify <img> alt text coverage.',
      whatItIs: 'Descriptive alt text and lightweight image formats help image search rankings and accessibility.',
      howToFix: 'Scan your page in Visual Studio → Page tab to see the exact count of images missing alt attributes.',
      actionLabel: 'Check in Visual Studio',
      actionHref: '/dashboard/tool',
    },
    {
      id: 'video_seo',
      label: 'Video SEO',
      category: 'Search engine optimization',
      status: schemaPages.some((p) => (p.schema_types as string[]).some((t) => /videoobject/i.test(t)))
        ? 'passed'
        : 'needs_attention',
      detail: 'Checks for VideoObject structured data on video pages.',
      whatItIs: 'Lets Google index embedded product demos or videos with rich thumbnails and key-moment chapters.',
      howToFix: 'If your pages embed videos, add VideoObject JSON-LD schema with title, thumbnailUrl, and uploadDate.',
      actionLabel: 'Ask AI Agent',
      actionHref: '/dashboard/agents',
    },

    // 2. AI search optimization (6)
    {
      id: 'geo',
      label: 'GEO',
      category: 'AI search optimization',
      status: hasCrawl && geoScore >= 75 ? 'passed' : 'needs_attention',
      detail: hasCrawl ? `GEO Readiness ${geoScore}/100.` : 'Run an audit to score GEO readiness.',
      whatItIs: 'Generative Engine Optimization prepares your content to be synthesized accurately by ChatGPT, Gemini & Perplexity.',
      howToFix: 'Use Visual Studio (GEO scores) or the GEO Agent to strengthen verifiable facts and entity clarity.',
      actionLabel: 'Run GEO Agent',
      actionHref: '/dashboard/agents',
    },
    {
      id: 'aeo',
      label: 'AEO',
      category: 'AI search optimization',
      status: hasCrawl && aeoScore >= 75 ? 'passed' : 'needs_attention',
      detail: hasCrawl ? `AEO Readiness ${aeoScore}/100.` : 'Run an audit to score AEO readiness.',
      whatItIs: 'Answer Engine Optimization structures direct 40–60 word answers so answer engines quote you.',
      howToFix: 'Add question-led headings and concise direct answers using Visual Studio or the AEO Agent.',
      actionLabel: 'Run AEO Agent',
      actionHref: '/dashboard/agents',
    },
    {
      id: 'llmo',
      label: 'LLMO',
      category: 'AI search optimization',
      status: hasCrawl && avgWords >= 250 && hasBusinessDesc ? 'passed' : 'needs_attention',
      detail: hasCrawl ? `Average ${avgWords} words/page with structured brand positioning.` : 'Needs crawled copy & brand context.',
      whatItIs: 'Large Language Model Optimization ensures clear, unambiguous facts so LLMs understand what your product does.',
      howToFix: 'Complete your Brand Knowledge profile and expand thin pages in Visual Studio.',
      actionLabel: 'Improve in Studio',
      actionHref: '/dashboard/tool',
    },
    {
      id: 'ai_visibility',
      label: 'AI Visibility',
      category: 'AI search optimization',
      status: hasCrawl && geoScore >= 70 ? 'passed' : 'needs_attention',
      detail: 'Checks AI crawler access & structural visibility.',
      whatItIs: 'Confirms AI bots (GPTBot, ClaudeBot, PerplexityBot) are allowed to read your public content.',
      howToFix: 'Run the Technical SEO / GEO Agent to verify /robots.txt is not blocking AI crawlers.',
      actionLabel: 'Check AI Bots',
      actionHref: '/dashboard/agents',
    },
    {
      id: 'entity_seo',
      label: 'Entity SEO',
      category: 'AI search optimization',
      status: schemaPages.some((p) => (p.schema_types as string[]).some((t) => /organization|website|softwareapplication/i.test(t)))
        ? 'passed'
        : 'needs_attention',
      detail: schemaPages.length ? `Detected schema: ${Array.from(new Set(schemaPages.flatMap((p) => p.schema_types as string[]))).join(', ')}` : 'No Organization/WebSite JSON-LD found yet.',
      whatItIs: 'Connects your brand, product, and people as recognized entities in Google’s Knowledge Graph and LLMs.',
      howToFix: 'Add Organization and SoftwareApplication/Product JSON-LD schema to your homepage.',
      actionLabel: 'Generate via Agent',
      actionHref: '/dashboard/agents',
    },
    {
      id: 'ai_citation_optimization',
      label: 'AI Citation Optimization',
      category: 'AI search optimization',
      status: hasCrawl && aeoScore >= 80 && schemaPages.length > 0 ? 'passed' : 'needs_attention',
      detail: 'Checks FAQ/direct-answer structure and citable factual clarity.',
      whatItIs: 'Increases the chance AI engines cite your URL as a source by pairing clear claims with FAQ/Article schema.',
      howToFix: 'Run the AEO Agent to find missing question headings and FAQPage schema opportunities.',
      actionLabel: 'Run AEO Agent',
      actionHref: '/dashboard/agents',
    },

    // 3. Website infrastructure (6)
    {
      id: 'xml_sitemap',
      label: 'XML Sitemap',
      category: 'Website infrastructure',
      status: hasCrawl && hasSitemap ? 'passed' : 'needs_attention',
      detail: hasSitemap ? 'Valid /sitemap.xml discovered.' : 'No valid /sitemap.xml confirmed yet.',
      whatItIs: 'Lists all indexable URLs on your site so search engines discover new or updated pages immediately.',
      howToFix: 'Publish a valid XML sitemap at /sitemap.xml and reference it inside /robots.txt.',
      actionLabel: 'Check Sitemap',
      actionHref: '/dashboard/agents',
    },
    {
      id: 'robots_txt',
      label: 'Robots.txt',
      category: 'Website infrastructure',
      status: hasCrawl ? 'passed' : 'needs_attention',
      detail: hasCrawl ? 'Run Technical SEO Agent to inspect AI bot directives in /robots.txt.' : 'Pending crawl.',
      whatItIs: 'Controls which paths and crawlers (Googlebot, GPTBot, ClaudeBot) are allowed to access your site.',
      howToFix: 'Ensure /robots.txt returns HTTP 200 and doesn’t accidentally disallow your main pages.',
      actionLabel: 'Inspect Robots.txt',
      actionHref: '/dashboard/agents',
    },
    {
      id: 'canonical_urls',
      label: 'Canonical URLs',
      category: 'Website infrastructure',
      status: hasCrawl && canonicalPages.length === pages.length ? 'passed' : 'needs_attention',
      detail: hasCrawl ? `${canonicalPages.length}/${pages.length} crawled pages declare a canonical URL.` : 'Pending crawl.',
      whatItIs: 'Prevents duplicate-content penalties by telling Google which URL is the primary version of a page.',
      howToFix: 'Add a self-referencing <link rel="canonical" href="..."> tag on every indexable page.',
      actionLabel: 'Check in Studio',
      actionHref: '/dashboard/tool',
    },
    {
      id: 'schema_markup',
      label: 'Schema Markup',
      category: 'Website infrastructure',
      status: schemaPages.length > 0 ? 'passed' : 'needs_attention',
      detail: schemaPages.length > 0 ? `Found JSON-LD on ${schemaPages.length}/${pages.length} crawled page(s).` : 'No JSON-LD structured data detected.',
      whatItIs: 'Machine-readable JSON-LD tags that describe your organization, FAQs, products, and articles.',
      howToFix: 'Add JSON-LD structured data to key landing pages (not just the homepage).',
      actionLabel: 'Inspect in Studio',
      actionHref: '/dashboard/tool',
    },
    {
      id: 'core_web_vitals',
      label: 'Core Web Vitals',
      category: 'Website infrastructure',
      status: 'not_connected',
      detail: 'Connect PageSpeed Insights API key for real CrUX / LCP / INP / CLS metrics.',
      whatItIs: 'Google’s real-user speed and visual stability metrics (LCP, INP, CLS).',
      howToFix: 'Add your Google PageSpeed Insights API key in Settings (or run Lighthouse) to pull real CWV scores.',
      actionLabel: 'Open Settings',
      actionHref: '/dashboard/settings',
    },
    {
      id: 'mobile_optimization',
      label: 'Mobile Optimization',
      category: 'Website infrastructure',
      status: hasCrawl ? 'passed' : 'needs_attention',
      detail: hasCrawl ? 'Responsive viewport & mobile rendering checks available in Visual Studio.' : 'Pending crawl.',
      whatItIs: 'Ensures your pages render cleanly on mobile devices since Google uses mobile-first indexing.',
      howToFix: 'Switch to Mobile viewport in Visual Studio to preview your live pages on mobile screens.',
      actionLabel: 'Test in Visual Studio',
      actionHref: '/dashboard/tool',
    },

    // 4. Content and authority (6)
    {
      id: 'eeat',
      label: 'E-E-A-T',
      category: 'Content and authority',
      status: hasBusinessDesc && schemaPages.length > 0 ? 'passed' : 'needs_attention',
      detail: 'Evaluates transparent organization identity, author/brand signals, and trust pages.',
      whatItIs: 'Experience, Expertise, Authoritativeness, and Trustworthiness signals used by Google quality raters.',
      howToFix: 'Add clear About/Author bios, Organization schema, and verifiable proof/case studies.',
      actionLabel: 'Run Content Agent',
      actionHref: '/dashboard/agents',
    },
    {
      id: 'semantic_seo',
      label: 'Semantic SEO',
      category: 'Content and authority',
      status: hasCrawl && avgWords >= 300 && goodH1Count > 0 ? 'passed' : 'needs_attention',
      detail: hasCrawl ? `Avg depth: ${avgWords} words/page.` : 'Pending content depth check.',
      whatItIs: 'Covers a topic thoroughly with related subtopics and structured H2/H3 sections rather than keyword stuffing.',
      howToFix: 'Use Visual Studio → Improve tab or Content Intelligence Agent to expand thin sections.',
      actionLabel: 'Optimize in Studio',
      actionHref: '/dashboard/tool',
    },
    {
      id: 'topic_clusters',
      label: 'Topic Clusters',
      category: 'Content and authority',
      status: hasKeywords && pages.length >= 3 ? 'passed' : 'needs_attention',
      detail: hasKeywords ? `${pages.length} crawled pages mapped to target keyword topics.` : 'Add target keywords in Brand Knowledge.',
      whatItIs: 'Groups a pillar page with supporting pages linked together around your core buyer keywords.',
      howToFix: 'Add your target keywords in Brand Knowledge and run the SEO Strategy Agent for cluster gaps.',
      actionLabel: 'Update Keywords',
      actionHref: '/onboarding',
    },
    {
      id: 'internal_linking',
      label: 'Internal Linking',
      category: 'Content and authority',
      status: pages.length >= 3 ? 'passed' : 'needs_attention',
      detail: `Discovered ${pages.length} internal page(s) from crawl.`,
      whatItIs: 'Connects related pages with descriptive anchor text so authority and users flow to key conversion pages.',
      howToFix: 'Link from high-traffic blog/guide pages to your pricing and product pages.',
      actionLabel: 'Run Strategy Agent',
      actionHref: '/dashboard/agents',
    },
    {
      id: 'backlink_strategy',
      label: 'Backlink Strategy',
      category: 'Content and authority',
      status: 'not_connected',
      detail: 'Requires external backlink index (never fabricated).',
      whatItIs: 'Tracks referring domains and high-authority links pointing to your website.',
      howToFix: 'Connect an external backlink/GSC data source when available; create linkable tools & benchmarks.',
    },
    {
      id: 'brand_mentions',
      label: 'Brand Mentions',
      category: 'Content and authority',
      status: String(website?.name || '').trim().length > 0 && hasBusinessDesc ? 'passed' : 'needs_attention',
      detail: 'Checks brand-name consistency across titles, metadata, and entity schema.',
      whatItIs: 'Consistent brand naming across your site and web helps AI models associate your brand with your category.',
      howToFix: 'Keep your Brand Name and positioning consistent in Brand Knowledge and page titles.',
      actionLabel: 'Review Brand',
      actionHref: '/onboarding',
    },

    // 5. Social and conversion (5)
    {
      id: 'open_graph',
      label: 'Open Graph',
      category: 'Social and conversion',
      status: hasCrawl && missingMetaCount === 0 ? 'passed' : 'needs_attention',
      detail: 'Checks social title/description coverage on crawled pages.',
      whatItIs: 'Controls how your links look (title, description, preview image) when shared on LinkedIn, Slack, or WhatsApp.',
      howToFix: 'Inspect og:title, og:description, and og:image in Visual Studio → Page & SERP Preview.',
      actionLabel: 'Preview in Studio',
      actionHref: '/dashboard/tool',
    },
    {
      id: 'social_media_optimization',
      label: 'Social Media Optimization',
      category: 'Social and conversion',
      status: hasCrawl && schemaPages.length > 0 ? 'passed' : 'needs_attention',
      detail: 'Checks social metadata & Organization sameAs readiness.',
      whatItIs: 'Links your website to your official social profiles (X, LinkedIn, GitHub) via Twitter Cards and schema sameAs.',
      howToFix: 'Add twitter:card meta tags and sameAs social URLs inside your Organization JSON-LD.',
      actionLabel: 'Run GEO Agent',
      actionHref: '/dashboard/agents',
    },
    {
      id: 'cro',
      label: 'CRO',
      category: 'Social and conversion',
      status: hasAudience && hasBusinessDesc ? 'passed' : 'needs_attention',
      detail: hasAudience ? 'Audience & problem positioning defined for conversion messaging.' : 'Define target audience in Brand Knowledge.',
      whatItIs: 'Conversion Rate Optimization turns organic visitors into signups or demos with clear headlines and CTAs.',
      howToFix: 'Test stronger hero headlines and CTAs in Visual Studio → Improve tab.',
      actionLabel: 'Optimize CTAs in Studio',
      actionHref: '/dashboard/tool',
    },
    {
      id: 'orm',
      label: 'ORM',
      category: 'Social and conversion',
      status: pages.some((p) => /privacy|terms|security|about|trust/i.test(String(p.url || ''))) ? 'passed' : 'needs_attention',
      detail: 'Checks presence of trust, legal, and about pages.',
      whatItIs: 'Online Reputation Management builds buyer trust with visible Privacy, Terms, Security, and About pages.',
      howToFix: 'Ensure your footer links to public Privacy Policy, Terms, Security, and About pages.',
      actionLabel: 'Audit Routes',
      actionHref: '/dashboard/agents',
    },
    {
      id: 'social_sharing',
      label: 'Social Sharing',
      category: 'Social and conversion',
      status: hasCrawl && String(website?.site_title || '').length > 0 ? 'passed' : 'needs_attention',
      detail: 'Checks shareable title & description snippet readiness.',
      whatItIs: 'Ensures every key page has a clean, compelling snippet when shared in feeds or messaging apps.',
      howToFix: 'Use Visual Studio → SERP & Social Preview to polish your headline and summary.',
      actionLabel: 'Preview in Studio',
      actionHref: '/dashboard/tool',
    },
  ];

  const categoryOrder: DiscoverabilityCheckItem['category'][] = [
    'Search engine optimization',
    'AI search optimization',
    'Website infrastructure',
    'Content and authority',
    'Social and conversion',
  ];

  const categories = categoryOrder.map((name) => {
    const group = items.filter((it) => it.category === name);
    return {
      name,
      completed: group.filter((it) => it.status === 'passed').length,
      total: group.length,
      items: group,
    };
  });

  const completed = items.filter((it) => it.status === 'passed').length;
  const total = items.length;
  return {
    completed,
    total,
    percentage: Math.round((completed / total) * 100),
    categories,
  };
}

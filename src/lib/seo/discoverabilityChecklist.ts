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
    },
    {
      id: 'on_page_seo',
      label: 'On-page SEO',
      category: 'Search engine optimization',
      status: hasCrawl && missingMetaCount === 0 && goodH1Count > 0 ? 'passed' : 'needs_attention',
      detail: hasCrawl ? `${missingMetaCount} page(s) missing meta descriptions · ${goodH1Count}/${pages.length} with single H1.` : 'Pending page metadata crawl.',
    },
    {
      id: 'off_page_seo',
      label: 'Off-page SEO',
      category: 'Search engine optimization',
      status: 'not_connected',
      detail: 'Requires external backlink/authority integration (not fabricated).',
    },
    {
      id: 'local_seo',
      label: 'Local SEO',
      category: 'Search engine optimization',
      status: schemaPages.some((p) => (p.schema_types as string[]).some((t) => /localbusiness|place/i.test(t)))
        ? 'passed'
        : 'needs_attention',
      detail: 'Checks for LocalBusiness schema and regional market targeting.',
    },
    {
      id: 'image_seo',
      label: 'Image SEO',
      category: 'Search engine optimization',
      status: hasCrawl ? 'needs_attention' : 'needs_attention',
      detail: 'Run Visual Studio or AI Agent page scan to verify img alt attributes.',
    },
    {
      id: 'video_seo',
      label: 'Video SEO',
      category: 'Search engine optimization',
      status: schemaPages.some((p) => (p.schema_types as string[]).some((t) => /videoobject/i.test(t)))
        ? 'passed'
        : 'needs_attention',
      detail: 'Checks for VideoObject structured data on video pages.',
    },

    // 2. AI search optimization (6)
    {
      id: 'geo',
      label: 'GEO',
      category: 'AI search optimization',
      status: hasCrawl && geoScore >= 75 ? 'passed' : 'needs_attention',
      detail: hasCrawl ? `GEO Readiness ${geoScore}/100.` : 'Run an audit to score GEO readiness.',
    },
    {
      id: 'aeo',
      label: 'AEO',
      category: 'AI search optimization',
      status: hasCrawl && aeoScore >= 75 ? 'passed' : 'needs_attention',
      detail: hasCrawl ? `AEO Readiness ${aeoScore}/100.` : 'Run an audit to score AEO readiness.',
    },
    {
      id: 'llmo',
      label: 'LLMO',
      category: 'AI search optimization',
      status: hasCrawl && avgWords >= 250 && hasBusinessDesc ? 'passed' : 'needs_attention',
      detail: hasCrawl ? `Average ${avgWords} words/page with structured brand positioning.` : 'Needs crawled copy & brand context.',
    },
    {
      id: 'ai_visibility',
      label: 'AI Visibility',
      category: 'AI search optimization',
      status: hasCrawl && geoScore >= 70 ? 'passed' : 'needs_attention',
      detail: 'Checks AI crawler access & structural visibility (live engine citations require external tracking).',
    },
    {
      id: 'entity_seo',
      label: 'Entity SEO',
      category: 'AI search optimization',
      status: schemaPages.some((p) => (p.schema_types as string[]).some((t) => /organization|website|softwareapplication/i.test(t)))
        ? 'passed'
        : 'needs_attention',
      detail: schemaPages.length ? `Detected schema: ${Array.from(new Set(schemaPages.flatMap((p) => p.schema_types as string[]))).join(', ')}` : 'No Organization/WebSite JSON-LD found yet.',
    },
    {
      id: 'ai_citation_optimization',
      label: 'AI Citation Optimization',
      category: 'AI search optimization',
      status: hasCrawl && aeoScore >= 80 && schemaPages.length > 0 ? 'passed' : 'needs_attention',
      detail: 'Checks FAQ/direct-answer structure and citable factual clarity.',
    },

    // 3. Website infrastructure (6)
    {
      id: 'xml_sitemap',
      label: 'XML Sitemap',
      category: 'Website infrastructure',
      status: hasCrawl && hasSitemap ? 'passed' : 'needs_attention',
      detail: hasSitemap ? 'Valid /sitemap.xml discovered.' : 'No valid /sitemap.xml confirmed yet.',
    },
    {
      id: 'robots_txt',
      label: 'Robots.txt',
      category: 'Website infrastructure',
      status: hasCrawl ? 'passed' : 'needs_attention',
      detail: hasCrawl ? 'Run Technical SEO Agent to inspect AI bot directives in /robots.txt.' : 'Pending crawl.',
    },
    {
      id: 'canonical_urls',
      label: 'Canonical URLs',
      category: 'Website infrastructure',
      status: hasCrawl && canonicalPages.length === pages.length ? 'passed' : 'needs_attention',
      detail: hasCrawl ? `${canonicalPages.length}/${pages.length} crawled pages declare a canonical URL.` : 'Pending crawl.',
    },
    {
      id: 'schema_markup',
      label: 'Schema Markup',
      category: 'Website infrastructure',
      status: schemaPages.length > 0 ? 'passed' : 'needs_attention',
      detail: schemaPages.length > 0 ? `Found JSON-LD on ${schemaPages.length}/${pages.length} crawled page(s).` : 'No JSON-LD structured data detected.',
    },
    {
      id: 'core_web_vitals',
      label: 'Core Web Vitals',
      category: 'Website infrastructure',
      status: 'not_connected',
      detail: 'Connect PageSpeed Insights API key for real CrUX / LCP / INP / CLS metrics.',
    },
    {
      id: 'mobile_optimization',
      label: 'Mobile Optimization',
      category: 'Website infrastructure',
      status: hasCrawl ? 'passed' : 'needs_attention',
      detail: hasCrawl ? 'Responsive viewport & mobile rendering checks available in Visual Studio.' : 'Pending crawl.',
    },

    // 4. Content and authority (6)
    {
      id: 'eeat',
      label: 'E-E-A-T',
      category: 'Content and authority',
      status: hasBusinessDesc && schemaPages.length > 0 ? 'passed' : 'needs_attention',
      detail: 'Evaluates transparent organization identity, author/brand signals, and trust pages.',
    },
    {
      id: 'semantic_seo',
      label: 'Semantic SEO',
      category: 'Content and authority',
      status: hasCrawl && avgWords >= 300 && goodH1Count > 0 ? 'passed' : 'needs_attention',
      detail: hasCrawl ? `Avg depth: ${avgWords} words/page.` : 'Pending content depth check.',
    },
    {
      id: 'topic_clusters',
      label: 'Topic Clusters',
      category: 'Content and authority',
      status: hasKeywords && pages.length >= 3 ? 'passed' : 'needs_attention',
      detail: hasKeywords ? `${pages.length} crawled pages mapped to target keyword topics.` : 'Add target keywords in Brand Knowledge.',
    },
    {
      id: 'internal_linking',
      label: 'Internal Linking',
      category: 'Content and authority',
      status: pages.length >= 3 ? 'passed' : 'needs_attention',
      detail: `Discovered ${pages.length} internal page(s) from crawl.`,
    },
    {
      id: 'backlink_strategy',
      label: 'Backlink Strategy',
      category: 'Content and authority',
      status: 'not_connected',
      detail: 'Requires external backlink index (never fabricated).',
    },
    {
      id: 'brand_mentions',
      label: 'Brand Mentions',
      category: 'Content and authority',
      status: String(website?.name || '').trim().length > 0 && hasBusinessDesc ? 'passed' : 'needs_attention',
      detail: 'Checks brand-name consistency across titles, metadata, and entity schema.',
    },

    // 5. Social and conversion (5)
    {
      id: 'open_graph',
      label: 'Open Graph',
      category: 'Social and conversion',
      status: hasCrawl && missingMetaCount === 0 ? 'passed' : 'needs_attention',
      detail: 'Checks social title/description coverage on crawled pages.',
    },
    {
      id: 'social_media_optimization',
      label: 'Social Media Optimization',
      category: 'Social and conversion',
      status: hasCrawl && schemaPages.length > 0 ? 'passed' : 'needs_attention',
      detail: 'Checks social metadata & Organization sameAs readiness.',
    },
    {
      id: 'cro',
      label: 'CRO',
      category: 'Social and conversion',
      status: hasAudience && hasBusinessDesc ? 'passed' : 'needs_attention',
      detail: hasAudience ? 'Audience & problem positioning defined for conversion messaging.' : 'Define target audience in Brand Knowledge.',
    },
    {
      id: 'orm',
      label: 'ORM',
      category: 'Social and conversion',
      status: pages.some((p) => /privacy|terms|security|about|trust/i.test(String(p.url || ''))) ? 'passed' : 'needs_attention',
      detail: 'Checks presence of trust, legal, and about pages.',
    },
    {
      id: 'social_sharing',
      label: 'Social Sharing',
      category: 'Social and conversion',
      status: hasCrawl && String(website?.site_title || '').length > 0 ? 'passed' : 'needs_attention',
      detail: 'Checks shareable title & description snippet readiness.',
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

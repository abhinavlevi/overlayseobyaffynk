import { SITE_URL, SITE_NAME, BRAND_ORG } from './siteConfig';

export function getOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: BRAND_ORG,
    url: SITE_URL,
    logo: `${SITE_URL}/brand/logo-symbol.svg`,
    email: 'privacy@affynk.com',
    description:
      'Affynk builds OverlaySEO, a visual website auditing and optimization platform for Traditional SEO, Answer Engine Optimization (AEO), and Generative Engine Optimization (GEO).',
  };
}

export function getWebSiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    publisher: {
      '@id': `${SITE_URL}/#organization`,
    },
  };
}

export function getSoftwareApplicationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: SITE_NAME,
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    url: `${SITE_URL}/`,
    description:
      'Visual SEO, AEO, and GEO website auditing studio with live Surf Mode, element-level Audit Mode, bot-view diagnostics, SERP & AI previews, and Markdown/JSON report exports.',
    publisher: {
      '@id': `${SITE_URL}/#organization`,
    },
    offers: [
      {
        '@type': 'Offer',
        name: 'Starter',
        price: '149',
        priceCurrency: 'USD',
      },
      {
        '@type': 'Offer',
        name: 'Growth',
        price: '490',
        priceCurrency: 'USD',
      },
    ],
  };
}

export function getFaqSchema(faqs: { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };
}

export function getBreadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.path === '/' ? `${SITE_URL}/` : `${SITE_URL}${item.path}`,
    })),
  };
}

export function getArticleSchema(input: {
  headline: string;
  description: string;
  path: string;
  datePublished: string;
  dateModified: string;
  keywords?: string[];
}) {
  const url = `${SITE_URL}${input.path}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: input.headline,
    description: input.description,
    url,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': url,
    },
    datePublished: input.datePublished,
    dateModified: input.dateModified,
    author: {
      '@id': `${SITE_URL}/#organization`,
    },
    publisher: {
      '@id': `${SITE_URL}/#organization`,
    },
    image: `${SITE_URL}/og/overlayseo-og.png`,
    ...(input.keywords?.length ? { keywords: input.keywords.join(', ') } : {}),
  };
}

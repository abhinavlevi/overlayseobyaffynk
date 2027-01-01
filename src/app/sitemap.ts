import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo/siteConfig';

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date('2026-12-15');
  return [
    {
      url: `${SITE_URL}/`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/guides`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/blog`,
      lastModified: new Date('2026-12-20'),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/blog/seo-vs-aeo-vs-geo`,
      lastModified: new Date('2026-12-20'),
      changeFrequency: 'monthly',
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/blog/how-to-get-website-visible-in-ai-search`,
      lastModified: new Date('2026-12-20'),
      changeFrequency: 'monthly',
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/blog/javascript-seo`,
      lastModified: new Date('2026-12-22'),
      changeFrequency: 'monthly',
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/blog/schema-markup-for-ai-search`,
      lastModified: new Date('2026-12-22'),
      changeFrequency: 'monthly',
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/blog/core-web-vitals-explained`,
      lastModified: new Date('2026-12-23'),
      changeFrequency: 'monthly',
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/blog/why-google-not-indexing-pages`,
      lastModified: new Date('2026-12-23'),
      changeFrequency: 'monthly',
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/blog/keyword-cannibalization`,
      lastModified: new Date('2026-12-24'),
      changeFrequency: 'monthly',
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/blog/topical-authority-in-seo`,
      lastModified: new Date('2026-12-24'),
      changeFrequency: 'monthly',
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/blog/robots-txt-vs-xml-sitemap`,
      lastModified: new Date('2026-12-25'),
      changeFrequency: 'monthly',
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/blog/broken-internal-links-seo-guide`,
      lastModified: new Date('2026-12-25'),
      changeFrequency: 'monthly',
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/blog/canonical-tags-seo-guide`,
      lastModified: new Date('2026-12-26'),
      changeFrequency: 'monthly',
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/blog/image-seo-optimization-guide`,
      lastModified: new Date('2026-12-26'),
      changeFrequency: 'monthly',
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/blog/website-migration-seo-checklist`,
      lastModified: new Date('2026-12-28'),
      changeFrequency: 'monthly',
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/blog/pagination-seo-guide`,
      lastModified: new Date('2026-12-28'),
      changeFrequency: 'monthly',
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/blog/hreflang-tags-international-seo-guide`,
      lastModified: new Date('2026-12-30'),
      changeFrequency: 'monthly',
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/blog/crawl-budget-optimization-guide`,
      lastModified: new Date('2026-12-30'),
      changeFrequency: 'monthly',
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/blog/pdf-seo-guide`,
      lastModified: new Date('2026-12-31'),
      changeFrequency: 'monthly',
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/blog/orphan-pages-seo-guide`,
      lastModified: new Date('2026-12-31'),
      changeFrequency: 'monthly',
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/blog/http-status-codes-seo-guide`,
      lastModified: new Date('2027-01-01'),
      changeFrequency: 'monthly',
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/blog/seo-friendly-url-structure-guide`,
      lastModified: new Date('2027-01-01'),
      changeFrequency: 'monthly',
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/privacy`,
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/terms`,
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/security`,
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
  ];
}

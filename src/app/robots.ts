import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo/siteConfig';

const PRIVATE_DISALLOW = [
  '/api/',
  '/dashboard',
  '/tool',
  '/tools',
  '/studio',
  '/onboarding',
  '/settings',
  '/account',
  '/analyzer',
  '/audit',
  '/reports',
  '/monitoring',
  '/integrations',
  '/billing',
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/guides', '/privacy', '/terms', '/security'],
        disallow: PRIVATE_DISALLOW,
      },
      {
        userAgent: ['Googlebot', 'Bingbot', 'OAI-SearchBot', 'PerplexityBot', 'ClaudeBot', 'Applebot'],
        allow: ['/', '/guides', '/privacy', '/terms', '/security'],
        disallow: PRIVATE_DISALLOW,
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}

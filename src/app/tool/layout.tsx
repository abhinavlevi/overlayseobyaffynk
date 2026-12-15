import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo/siteConfig';
import { getBreadcrumbSchema } from '@/lib/seo/schema';

export const metadata: Metadata = buildPageMetadata({
  title: 'OverlaySEO Studio — Live Website Audit, Surf Mode & AI Search Inspector',
  description:
    'Scan any live website URL, browse in Surf Mode across Desktop/Tablet/Mobile, inspect DOM elements in Audit Mode, and preview Google, ChatGPT & Perplexity results.',
  path: '/tool',
});

export default function ToolLayout({ children }: { children: React.ReactNode }) {
  const breadcrumb = getBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'OverlaySEO Studio', path: '/tool' },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
      {children}
    </>
  );
}

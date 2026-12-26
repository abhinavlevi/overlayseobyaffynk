import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  Clock,
  ExternalLink,
  Link2,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { Breadcrumbs, GuideContainer } from '@/components/layout/Containers';
import { ReadingProgressBar } from '@/components/blog/ReadingProgressBar';
import { ArticleShareBar } from '@/components/blog/ArticleShareBar';
import { ArticleFigure } from '@/components/blog/ArticleFigure';
import { ArticleFaqSection, type FaqItem } from '@/components/blog/ArticleFaqSection';
import { ArticleFooterNav } from '@/components/blog/ArticleFooterNav';
import { CanonicalAuditChecklist } from '@/components/blog/CanonicalAuditChecklist';
import { CanonicalSignalDiagram } from '@/components/blog/ArticleDiagrams';
import { SITE_URL, buildPageMetadata } from '@/lib/seo/siteConfig';
import { getArticleSchema, getBreadcrumbSchema, getFaqSchema } from '@/lib/seo/schema';

const ARTICLE_PATH = '/blog/canonical-tags-seo-guide';
const ARTICLE_URL = `${SITE_URL}${ARTICLE_PATH}`;
const OG_IMAGE_URL = `${SITE_URL}/og/canonical-tags-seo-guide-og.png`;
const META_TITLE = 'Canonical Tags Explained: Complete SEO Guide for 2027';
const META_DESCRIPTION =
  'Learn what canonical tags are, how rel=canonical works, how to fix duplicate URLs, and how to prevent conflicting canonical signals.';
const KEYWORDS = [
  'canonical tags SEO',
  'canonical URL',
  'rel canonical tag',
  'duplicate content SEO',
  'canonicalization',
  'Google canonical URL',
];

const baseMeta = buildPageMetadata({
  title: META_TITLE,
  description: META_DESCRIPTION,
  path: ARTICLE_PATH,
});

export const metadata: Metadata = {
  ...baseMeta,
  keywords: KEYWORDS,
  openGraph: {
    ...baseMeta.openGraph,
    type: 'article',
    publishedTime: '2026-12-26T00:00:00.000Z',
    modifiedTime: '2026-12-26T00:00:00.000Z',
    authors: ['Affynk'],
    tags: ['Canonical Tags', 'Duplicate Content', 'Technical SEO', 'Indexing', 'URL Optimization'],
    images: [
      {
        url: OG_IMAGE_URL,
        width: 1200,
        height: 630,
        alt: 'Canonical Tags Explained: How to Fix Duplicate Content and Choose the Right URL',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: META_TITLE,
    description: META_DESCRIPTION,
    images: [OG_IMAGE_URL],
  },
};

const BENEFITS = [
  {
    title: 'A. Helps manage duplicate URLs',
    desc: 'Duplicate URLs occur naturally from filters, tracking parameters, or sorting options. Canonical tags communicate which version should be treated as primary.',
  },
  {
    title: 'B. Consolidates signals',
    desc: 'When appropriate, canonicalization helps consolidate signals from duplicate or alternate URLs toward a single preferred version.',
  },
  {
    title: 'C. Improves URL consistency',
    desc: 'Establishes one consistent preferred URL across internal links, XML sitemaps, and external references.',
  },
  {
    title: 'D. Makes large websites easier to manage',
    desc: 'Sites with thousands of product pages and dynamic parameters reduce ambiguity around which URLs represent main content.',
  },
];

const URL_TABLE = [
  { url: '/products/laptop', purpose: 'Main product page' },
  { url: '/products/laptop?color=black', purpose: 'Filtered variation' },
  { url: '/products/laptop?utm_campaign=sale', purpose: 'Campaign tracking' },
  { url: '/products/laptop?sort=popular', purpose: 'Sorted listing' },
];

const METHOD_COMPARISON = [
  {
    method: 'Canonical tag',
    whatItDoes: 'Signals the preferred version',
    whenToUse: 'Duplicate or similar pages that should remain accessible',
  },
  {
    method: '301 redirect',
    whatItDoes: 'Permanently redirects visitors and crawlers',
    whenToUse: 'A URL has permanently moved',
  },
  {
    method: 'Noindex',
    whatItDoes: 'Requests that a page not appear in search results',
    whenToUse: 'A page should remain accessible but not be indexed',
  },
];

const MISTAKES = [
  {
    title: 'Mistake 1: Pointing every page to the homepage',
    desc: 'Blog articles, product pages, and service pages should not point to the homepage unless they genuinely duplicate the homepage.',
  },
  {
    title: 'Mistake 2: Creating canonical chains',
    desc: 'Avoid Page A -> Page B -> Page C. Point directly to the final preferred URL.',
  },
  {
    title: 'Mistake 3: Creating canonical loops',
    desc: 'Avoid Page A -> Page B while Page B -> Page A. Keep canonical relationships consistent.',
  },
  {
    title: 'Mistake 4: Using a canonical URL that redirects',
    desc: 'Your canonical should point directly to the final preferred URL, not a URL that redirects elsewhere.',
  },
  {
    title: 'Mistake 5: Mixing HTTP and HTTPS',
    desc: 'If HTTPS is your preferred version, keep protocol and hostname consistent across all canonical tags.',
  },
  {
    title: 'Mistake 6: Including non-canonical URLs in your sitemap',
    desc: 'Your XML sitemap should list preferred, canonical URLs rather than alternate parameter URLs.',
  },
  {
    title: 'Mistake 7: Using different canonical tags across systems',
    desc: 'Ensure HTML source, framework metadata, and CMS plugins do not emit conflicting canonical tags. Always inspect the rendered page.',
  },
];

const FAQS: FaqItem[] = [
  {
    q: 'Does a canonical tag guarantee that Google will index my preferred URL?',
    a: 'No. It is a signal that helps Google understand your preferred URL. Google may choose another canonical based on its own evaluation.',
  },
  {
    q: 'Should every page have a canonical tag?',
    a: 'For most indexable pages, a self-referencing canonical is a sensible practice. Special cases may require a different canonical strategy.',
  },
  {
    q: 'Can two pages have the same canonical URL?',
    a: 'Yes. This is common when multiple URLs represent duplicate or substantially similar content and one URL is preferred.',
  },
  {
    q: 'Does a canonical tag prevent duplicate content?',
    a: 'It helps communicate which version should be preferred. It does not remove duplicate pages or guarantee that search engines will ignore every alternate URL.',
  },
  {
    q: 'Should canonical URLs be included in XML sitemaps?',
    a: 'Generally, yes. Sitemaps should list the preferred canonical URLs you want search engines to discover.',
  },
  {
    q: 'Can I canonicalize a page to another domain?',
    a: 'Yes. Cross-domain canonicalization is supported, but it should only be used when the pages genuinely represent duplicate or substantially similar content and the target is appropriate.',
  },
  {
    q: 'Is canonical better than a 301 redirect?',
    a: 'Neither is universally better. Use canonical tags when alternate pages should remain accessible. Use redirects when a URL has permanently moved and the old URL should no longer serve independently.',
  },
];

const TOC_ITEMS = [
  { id: 'what-is-canonical', label: '1. What Is a Canonical Tag?' },
  { id: 'why-important', label: '2. Why Canonical Tags Matter' },
  { id: 'how-it-works', label: '3. How a Canonical Tag Works' },
  { id: 'self-referencing', label: '4. Self-Referencing Canonicals' },
  { id: 'vs-redirects-noindex', label: '5. Canonical vs 301 vs Noindex' },
  { id: 'common-mistakes', label: '6. Seven Common Mistakes' },
  { id: 'how-to-implement', label: '7. How to Implement Canonical Tags' },
  { id: 'how-to-audit', label: '8. How to Audit Canonical Tags' },
  { id: 'how-overlayseo-helps', label: '9. How OverlaySEO Helps' },
  { id: 'faq', label: 'Frequently Asked Questions' },
];

export default function CanonicalTagsSeoGuidePage() {
  const schemas = [
    {
      ...getArticleSchema({
        headline: 'Canonical Tags Explained: How to Fix Duplicate Content and Choose the Right URL',
        description: META_DESCRIPTION,
        path: ARTICLE_PATH,
        datePublished: '2026-12-26T00:00:00.000Z',
        dateModified: '2026-12-26T00:00:00.000Z',
        keywords: KEYWORDS,
      }),
      image: OG_IMAGE_URL,
      articleSection: 'Technical SEO',
    },
    getBreadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Blog', path: '/blog' },
      { name: 'Canonical Tags Explained', path: ARTICLE_PATH },
    ]),
    getFaqSchema(FAQS),
  ];

  return (
    <PublicLayout>
      <ReadingProgressBar />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemas) }}
      />
      <GuideContainer className="py-12 sm:py-16 space-y-12">
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: 'Blog', href: '/blog' },
            { label: 'Canonical Tags Explained' },
          ]}
        />

        <article className="space-y-12 max-w-4xl">
          {/* Header */}
          <header className="space-y-5 pb-8 border-b border-[var(--border-hairline)]">
            <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] font-medium text-[var(--text-secondary)]">
                <Link2 className="w-3.5 h-3.5 text-sky-500" />
                Technical SEO
              </span>
              <span className="inline-flex items-center gap-1">
                <UserCheck className="w-3.5 h-3.5" />
                Affynk Editorial Team
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                Published Dec 26, 2026
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                10 min read
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-[var(--text-primary)] leading-[1.15]">
              Canonical Tags Explained: How to Fix Duplicate Content and Choose the Right URL
            </h1>

            <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
              {META_DESCRIPTION}
            </p>

            <ArticleShareBar url={ARTICLE_URL} title={META_TITLE} />

            <ArticleFigure
              src="/blog/canonical-tags/hero.jpg"
              alt="Editorial illustration showing duplicate URL variations consolidating via rel=canonical to one preferred URL"
              caption="Canonical tags communicate your preferred URL when tracking parameters, filters, or sorting options generate duplicate paths."
              priority
            />
          </header>

          {/* Table of Contents */}
          <nav
            aria-label="Article contents"
            className="p-5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]"
          >
            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-3">
              In this guide
            </div>
            <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2 text-sm">
              {TOC_ITEMS.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className="text-[var(--text-secondary)] hover:text-emerald-500 transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Intro */}
          <section className="space-y-4 text-base text-[var(--text-secondary)] leading-relaxed">
            <p>
              Your website has one product page, yet Google discovers four different URLs showing almost identical content because of tracking parameters, filters, pagination, or URL variations. Without clear canonical signals, search engines have to decide which version should be treated as primary.
            </p>
            <p>
              A canonical tag helps communicate your preferred URL. Let&apos;s understand how it works and how to implement it correctly.
            </p>
          </section>

          {/* 1. What Is a Canonical Tag */}
          <section id="what-is-canonical" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              1. What Is a Canonical Tag?
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              A canonical tag is an HTML element placed inside the <code className="text-xs px-1.5 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-hairline)]">&lt;head&gt;</code> section that indicates the preferred URL for a page when multiple URLs contain duplicate or substantially similar content:
            </p>
            <pre className="p-4 sm:p-5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-xs sm:text-sm font-mono text-[var(--text-secondary)] overflow-x-auto leading-relaxed">
{`<link
  rel="canonical"
  href="https://example.com/products/shoes"
/>`}
            </pre>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              When URLs such as <code className="text-xs">?color=black</code>, <code className="text-xs">?utm_source=instagram</code>, or <code className="text-xs">?ref=homepage</code> display the same product, each alternate version can reference <code className="text-xs">https://example.com/products/shoes</code> as canonical.
            </p>
            <p className="text-sm font-medium text-[var(--text-primary)]">
              Important: Canonical tags are signals, not absolute commands. Search engines may select a different canonical URL based on other signals.
            </p>
          </section>

          {/* 2. Why Important */}
          <section id="why-important" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              2. Why Are Canonical Tags Important for SEO?
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {BENEFITS.map((b) => (
                <div
                  key={b.title}
                  className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-1.5"
                >
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">{b.title}</h3>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{b.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* 3. How It Works */}
          <section id="how-it-works" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              3. How Does a Canonical Tag Work?
            </h2>
            <div className="overflow-x-auto rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">URL</th>
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">Purpose</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {URL_TABLE.map((r) => (
                    <tr key={r.url}>
                      <td className="py-3 px-4 font-mono text-xs text-[var(--text-primary)]">{r.url}</td>
                      <td className="py-3 px-4 text-[var(--text-secondary)]">{r.purpose}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <CanonicalSignalDiagram />
          </section>

          {/* 4. Self-Referencing */}
          <section id="self-referencing" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              4. Self-Referencing Canonical Tags: Do You Need Them?
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              A self-referencing canonical points to the URL of the page itself. For most indexable pages, a self-referencing canonical is a sensible default because it makes your preferred URL explicit even when no duplicates are known yet.
            </p>
            <pre className="p-4 sm:p-5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-xs sm:text-sm font-mono text-[var(--text-secondary)] overflow-x-auto leading-relaxed">
{`<!-- On https://example.com/about -->
<link rel="canonical" href="https://example.com/about" />`}
            </pre>
          </section>

          {/* 5. Canonical vs 301 vs Noindex */}
          <section id="vs-redirects-noindex" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              5. Canonical Tags vs 301 Redirects vs Noindex
            </h2>
            <div className="overflow-x-auto rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
                    <th className="py-3.5 px-4 font-semibold text-[var(--text-primary)]">Method</th>
                    <th className="py-3.5 px-4 font-semibold text-[var(--text-primary)]">What it does</th>
                    <th className="py-3.5 px-4 font-semibold text-[var(--text-primary)]">When to use it</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {METHOD_COMPARISON.map((row) => (
                    <tr key={row.method}>
                      <td className="py-3 px-4 font-medium text-[var(--text-primary)] whitespace-nowrap">{row.method}</td>
                      <td className="py-3 px-4 text-[var(--text-secondary)]">{row.whatItDoes}</td>
                      <td className="py-3 px-4 text-[var(--text-secondary)]">{row.whenToUse}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-sm text-[var(--text-muted)]">
              Do not use canonical tags and noindex interchangeably. Use 301 redirects when an old URL no longer needs to serve independently, and review our{' '}
              <Link href="/blog/broken-internal-links-seo-guide" className="text-emerald-500 hover:underline font-medium">
                broken internal links guide
              </Link>{' '}
              when migrating URLs.
            </p>
          </section>

          {/* 6. Common Mistakes */}
          <section id="common-mistakes" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-500">
              <AlertTriangle className="w-4 h-4" />
              Avoid These Pitfalls
            </div>
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              6. Seven Common Canonical Tag Mistakes
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {MISTAKES.map((m) => (
                <div
                  key={m.title}
                  className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-1.5"
                >
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">{m.title}</h3>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{m.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* 7. How to Implement */}
          <section id="how-to-implement" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              7. How to Implement Canonical Tags
            </h2>

            <div className="space-y-4">
              <h3 className="text-base font-semibold text-[var(--text-primary)]">HTML websites</h3>
              <pre className="p-4 sm:p-5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-xs sm:text-sm font-mono text-[var(--text-secondary)] overflow-x-auto leading-relaxed">
{`<head>
  <title>Complete SEO Guide</title>
  <link rel="canonical" href="https://example.com/seo-guide" />
</head>`}
              </pre>

              <h3 className="text-base font-semibold text-[var(--text-primary)] pt-2">Next.js websites (Metadata API)</h3>
              <pre className="p-4 sm:p-5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-xs sm:text-sm font-mono text-[var(--text-secondary)] overflow-x-auto leading-relaxed">
{`import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Complete SEO Guide",
  alternates: {
    canonical: "https://example.com/seo-guide",
  },
};`}
              </pre>

              <h3 className="text-base font-semibold text-[var(--text-primary)] pt-2">WordPress websites</h3>
              <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                SEO plugins commonly provide canonical URL settings. After configuring them, always inspect the rendered HTML to confirm the expected canonical tag is present.
              </p>
            </div>
          </section>

          {/* 8. How to Audit */}
          <section id="how-to-audit" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              8. How to Audit Canonical Tags
            </h2>
            <CanonicalAuditChecklist />
            <p className="text-sm text-[var(--text-secondary)]">
              You can also use{' '}
              <a
                href="https://search.google.com/search-console/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-500 hover:underline inline-flex items-center gap-1"
              >
                Google Search Console URL Inspection
                <ExternalLink className="w-3.5 h-3.5" />
              </a>{' '}
              to compare the user-declared canonical with the Google-selected canonical, and review our{' '}
              <Link href="/blog/robots-txt-vs-xml-sitemap" className="text-emerald-500 hover:underline font-medium">
                robots.txt and XML sitemap guide
              </Link>{' '}
              to keep sitemaps aligned.
            </p>
          </section>

          {/* 9. How OverlaySEO Helps */}
          <section id="how-overlayseo-helps" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              9. How OverlaySEO Helps With Canonical Audits
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Canonical mistakes are not always visible when browsing a website.{' '}
              <Link href="/" className="text-emerald-500 hover:underline font-medium">
                OverlaySEO
              </Link>{' '}
              helps inspect live canonical URLs, robots directives, titles, descriptions, headings, and internal links inside{' '}
              <Link href="/dashboard/tool" className="text-emerald-500 hover:underline font-medium">
                Visual Studio
              </Link>.
            </p>
          </section>

          {/* FAQ */}
          <section id="faq" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              Frequently Asked Questions
            </h2>
            <ArticleFaqSection faqs={FAQS} />
          </section>

          {/* Final Thoughts & CTA */}
          <section className="p-6 sm:p-8 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-4">
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              Final thoughts
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed max-w-2xl">
              Canonical tags are small HTML elements with an important job. Audit your URLs, check your rendered HTML, and make sure your canonical signals agree with your website structure. Your website should make it clear which version deserves to be discovered.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/dashboard/tool"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[var(--accent)] text-[var(--accent-fg)] text-sm font-medium hover:opacity-90 transition-opacity"
              >
                Try OverlaySEO
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/blog/broken-internal-links-seo-guide"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                Broken Internal Links Guide
              </Link>
            </div>
          </section>

          <ArticleFooterNav
            prev={{
              href: '/blog/broken-internal-links-seo-guide',
              label: 'Previous Guide',
              title: 'Broken Internal Links: How to Find and Fix Them for Better SEO',
            }}
            next={{
              href: '/blog/image-seo-optimization-guide',
              label: 'Next Guide',
              title: 'Image SEO: How to Optimize Images for Google, Accessibility and Website Speed',
            }}
          />
        </article>
      </GuideContainer>
    </PublicLayout>
  );
}

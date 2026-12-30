import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  Clock,
  Globe2,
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
import { InternationalSeoChecklist } from '@/components/blog/InternationalSeoChecklist';
import { HreflangReciprocalDiagram } from '@/components/blog/ArticleDiagrams';
import { SITE_URL, buildPageMetadata } from '@/lib/seo/siteConfig';
import { getArticleSchema, getBreadcrumbSchema, getFaqSchema } from '@/lib/seo/schema';

const ARTICLE_PATH = '/blog/hreflang-tags-international-seo-guide';
const ARTICLE_URL = `${SITE_URL}${ARTICLE_PATH}`;
const OG_IMAGE_URL = `${SITE_URL}/og/hreflang-tags-international-seo-guide-og.png`;
const META_TITLE = 'Hreflang Tags Explained: International SEO Guide';
const META_DESCRIPTION =
  'Learn how hreflang tags work, how to target different languages and countries, and how to avoid common international SEO implementation mistakes.';
const KEYWORDS = [
  'hreflang tags',
  'hreflang SEO',
  'international SEO',
  'language targeting SEO',
  'hreflang implementation',
  'multilingual website SEO',
  'regional SEO',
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
    publishedTime: '2026-12-30T00:00:00.000Z',
    modifiedTime: '2026-12-30T00:00:00.000Z',
    authors: ['Affynk'],
    tags: ['Hreflang', 'International SEO', 'Multilingual SEO', 'Technical SEO', 'Global Websites'],
    images: [
      {
        url: OG_IMAGE_URL,
        width: 1200,
        height: 630,
        alt: 'Hreflang Tags Explained: How to Target Multiple Countries and Languages',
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

const HREFLANG_CODES = [
  { code: 'en-in', audience: 'English-speaking users in India' },
  { code: 'en-us', audience: 'English-speaking users in the United States' },
  { code: 'en-gb', audience: 'English-speaking users in the United Kingdom' },
  { code: 'de-de', audience: 'German-speaking users in Germany' },
];

const HREFLANG_VS_CANONICAL = [
  {
    feature: 'Main purpose',
    hreflang: 'Identifies language or regional alternatives',
    canonical: 'Signals preferred URL among duplicate or similar pages',
  },
  {
    feature: 'Main use',
    hreflang: 'International SEO',
    canonical: 'Duplicate URL management',
  },
  {
    feature: 'Identifies language',
    hreflang: 'Yes',
    canonical: 'No',
  },
  {
    feature: 'Identifies region',
    hreflang: 'Yes, optionally',
    canonical: 'No',
  },
  {
    feature: 'Connects alternate versions',
    hreflang: 'Yes',
    canonical: 'No',
  },
  {
    feature: 'Guarantees indexing',
    hreflang: 'No',
    canonical: 'No',
  },
];

const MISTAKES = [
  {
    title: 'Mistake 1: Using invalid language or country codes',
    desc: 'Hreflang values follow specific language and region code standards. en-in and en-us are valid, while en-uk is incorrect for the United Kingdom (use en-gb).',
  },
  {
    title: 'Mistake 2: Forgetting self-referencing annotations',
    desc: 'Every localized page should generally include an hreflang reference to itself alongside its alternate versions.',
  },
  {
    title: 'Mistake 3: Missing return links',
    desc: 'If page A points to page B, page B should point back to page A as part of the alternate set.',
  },
  {
    title: 'Mistake 4: Using redirected URLs',
    desc: 'Alternate URLs should generally point directly to the intended final pages. Avoid using URLs that redirect to another destination.',
  },
  {
    title: 'Mistake 5: Pointing all localized pages to one canonical URL',
    desc: 'Different language versions should not automatically canonicalize to one language version. Use appropriate canonical URLs for genuinely distinct localized pages.',
  },
  {
    title: 'Mistake 6: Including nonexistent language versions',
    desc: 'Do not declare a translated page that does not exist or is not accessible. Every alternate URL should work and contain the intended content.',
  },
  {
    title: 'Mistake 7: Translating only the navigation',
    desc: 'A page that changes a few menu labels but leaves the main content in another language may not provide a meaningful localized experience.',
  },
];

const URL_STRUCTURES = [
  {
    structure: 'Country-code domains',
    example: 'example.de',
    advantage: 'Clear country targeting',
  },
  {
    structure: 'Subdomains',
    example: 'de.example.com',
    advantage: 'Separate regional sections',
  },
  {
    structure: 'Subdirectories',
    example: 'example.com/de/',
    advantage: 'Centralized domain structure',
  },
  {
    structure: 'URL parameters',
    example: 'example.com?lang=de',
    advantage: 'Flexible but can be harder to manage',
  },
];

const FAQS: FaqItem[] = [
  {
    q: 'Does hreflang directly improve Google rankings?',
    a: 'Hreflang is not a direct ranking boost. It helps Google understand language and regional alternatives so it can serve appropriate versions to users.',
  },
  {
    q: 'Is hreflang required for multilingual websites?',
    a: 'It is not strictly required, but it is strongly recommended when you have multiple language or regional versions of similar pages.',
  },
  {
    q: 'What is x-default in hreflang?',
    a: 'x-default identifies a fallback page for users whose language or region does not match another specified version.',
  },
  {
    q: 'Can I use hreflang with different domains?',
    a: 'Yes. Hreflang can connect pages across different domains, subdomains, and subdirectories.',
  },
  {
    q: 'Should translated pages have self-referencing canonical tags?',
    a: 'Generally, yes. Each distinct localized page should normally identify itself as its preferred canonical URL.',
  },
  {
    q: 'Can hreflang work without a sitemap?',
    a: 'Yes. Hreflang can be implemented using HTML link elements or HTTP headers. XML sitemaps are another supported method.',
  },
  {
    q: 'How can I check whether hreflang is working?',
    a: 'Inspect the rendered HTML or XML sitemap, validate language and region codes, check reciprocal annotations, and investigate important URLs using available search engine tools.',
  },
];

export default function HreflangTagsInternationalSeoGuidePage() {
  const articleSchema = getArticleSchema({
    headline: 'Hreflang Tags Explained: How to Target Multiple Countries and Languages',
    description: META_DESCRIPTION,
    path: ARTICLE_PATH,
    datePublished: '2026-12-30T00:00:00.000Z',
    dateModified: '2026-12-30T00:00:00.000Z',
    keywords: KEYWORDS,
  });

  const breadcrumbSchema = getBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Blog', path: '/blog' },
    { name: 'Hreflang Tags Guide', path: ARTICLE_PATH },
  ]);

  const faqSchema = getFaqSchema(FAQS);

  return (
    <PublicLayout>
      <ReadingProgressBar />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([articleSchema, breadcrumbSchema, faqSchema]),
        }}
      />

      <GuideContainer className="py-10 sm:py-16 space-y-10">
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: 'Blog', href: '/blog' },
            { label: 'Hreflang Tags' },
          ]}
        />

        <article className="space-y-10">
          {/* Header */}
          <header className="space-y-6 pb-8 border-b border-[var(--border-hairline)]">
            <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-[var(--text-muted)]">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                International SEO
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                December 30, 2026
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                11 min read
              </span>
              <span className="inline-flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5" />
                By Affynk
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[var(--text-primary)] leading-[1.15]">
              Hreflang Tags Explained: How to Target Multiple Countries and Languages
            </h1>

            <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed max-w-3xl">
              Imagine running a website serving customers in India, the United States, the United Kingdom, and Germany. Hreflang helps communicate which language and regional versions of a page are intended for different users so search engines understand how your localized pages relate.
            </p>

            <ArticleShareBar
              title="Hreflang Tags Explained: How to Target Multiple Countries and Languages"
              url={ARTICLE_URL}
            />
          </header>

          {/* Hero Visual */}
          <ArticleFigure
            src="/blog/hreflang-seo/hero.jpg"
            alt="Reciprocal hreflang architecture connecting en-in, en-us, en-gb, de-de, and x-default fallback pages"
            caption="Reciprocal hreflang annotations connect regional and language variants while keeping self-referencing canonicals intact."
          />

          {/* Section 1 */}
          <section id="what-are-hreflang-tags" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              1. What Are Hreflang Tags?
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              Hreflang is an HTML attribute that communicates the language and, optionally, regional targeting of a webpage. It helps search engines understand the relationship between different language or regional versions of similar content.
            </p>
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 overflow-x-auto">
              <pre className="text-xs sm:text-sm font-mono text-[var(--text-primary)] leading-relaxed">
{`<link rel="alternate" hreflang="en-in" href="https://example.com/in/" />
<link rel="alternate" hreflang="en-us" href="https://example.com/us/" />
<link rel="alternate" hreflang="en-gb" href="https://example.com/uk/" />
<link rel="alternate" hreflang="de-de" href="https://example.com/de/" />`}
              </pre>
            </div>
            <div className="overflow-x-auto rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-elevated)]">
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">Hreflang</th>
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">Target audience</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {HREFLANG_CODES.map((row) => (
                    <tr key={row.code}>
                      <td className="py-3 px-4 font-mono text-emerald-500 font-medium">{row.code}</td>
                      <td className="py-3 px-4 text-[var(--text-secondary)]">{row.audience}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              The first part identifies the language. The second part identifies the region. You do not need a country code in every case: <code className="px-1.5 py-0.5 rounded bg-[var(--bg-surface)] text-xs font-mono">en</code> can target English speakers without specifying a particular country.
            </p>
          </section>

          {/* Section 2 */}
          <section id="why-hreflang-matters" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              2. Why Is Hreflang Important for International SEO?
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              A multilingual website needs more than translated content. It needs a structure that helps search engines understand which pages belong to which audience.
            </p>
            <div className="grid sm:grid-cols-3 gap-3">
              {[
                {
                  title: 'Right language version',
                  desc: 'Someone searching from Germany benefits more from a German version of your website than an English version.',
                },
                {
                  title: 'Distinguishes regional versions',
                  desc: 'Indian and US English versions often differ in pricing, currency, shipping, product availability, contact details, and legal terms.',
                },
                {
                  title: 'Manages similar localized pages',
                  desc: 'Communicates the relationship between closely adapted regional pages without guaranteeing which version Google displays.',
                },
              ].map((card) => (
                <div
                  key={card.title}
                  className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-1.5"
                >
                  <div className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
                    <Globe2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    {card.title}
                  </div>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">{card.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Section 3 */}
          <section id="hreflang-vs-canonical" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              3. Hreflang vs Canonical Tags: What&apos;s the Difference?
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              These two tags are often confused, yet they serve different purposes.
            </p>
            <div className="overflow-x-auto rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-elevated)]">
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">Feature</th>
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">Hreflang</th>
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">Canonical</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {HREFLANG_VS_CANONICAL.map((row) => (
                    <tr key={row.feature}>
                      <td className="py-3 px-4 font-medium text-[var(--text-primary)]">{row.feature}</td>
                      <td className="py-3 px-4 text-[var(--text-secondary)]">{row.hreflang}</td>
                      <td className="py-3 px-4 text-[var(--text-secondary)]">{row.canonical}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="p-4 rounded-xl border border-amber-500/30 bg-amber-500/5 text-sm text-[var(--text-secondary)] leading-relaxed">
              <strong className="text-[var(--text-primary)]">Important:</strong> Do not canonicalize every translated page to the English homepage simply because the pages contain similar information. Each genuinely localized page should generally have its own self-referencing canonical. Read our{' '}
              <Link href="/blog/canonical-tags-seo-guide" className="text-emerald-500 hover:underline font-medium">
                Canonical Tags SEO Guide
              </Link>{' '}
              for full details.
            </div>
          </section>

          {/* Section 4 */}
          <section id="how-to-implement-hreflang" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              4. How to Implement Hreflang Tags
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              There are three primary ways to implement hreflang annotations:
            </p>
            <div className="space-y-4">
              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-2 overflow-x-auto">
                <div className="text-sm font-semibold text-[var(--text-primary)]">Method 1: HTML Head Tags</div>
                <pre className="text-xs sm:text-sm font-mono text-[var(--text-secondary)] leading-relaxed">
{`<head>
  <title>Example Website - India</title>
  <link rel="alternate" hreflang="en-in" href="https://example.com/in/" />
  <link rel="alternate" hreflang="en-us" href="https://example.com/us/" />
  <link rel="alternate" hreflang="de-de" href="https://example.com/de/" />
  <link rel="alternate" hreflang="x-default" href="https://example.com/" />
</head>`}
                </pre>
              </div>
              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-2 overflow-x-auto">
                <div className="text-sm font-semibold text-[var(--text-primary)]">Method 2: XML Sitemap</div>
                <pre className="text-xs sm:text-sm font-mono text-[var(--text-secondary)] leading-relaxed">
{`<url>
  <loc>https://example.com/in/</loc>
  <xhtml:link rel="alternate" hreflang="en-in" href="https://example.com/in/" />
  <xhtml:link rel="alternate" hreflang="en-us" href="https://example.com/us/" />
  <xhtml:link rel="alternate" hreflang="de-de" href="https://example.com/de/" />
</url>`}
                </pre>
              </div>
              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-1.5">
                <div className="text-sm font-semibold text-[var(--text-primary)]">Method 3: HTTP Headers</div>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                  Useful for non-HTML documents such as PDFs that have language alternatives. For most websites, HTML annotations or XML sitemaps are more common.
                </p>
              </div>
            </div>
          </section>

          {/* Section 5 */}
          <section id="understand-return-links" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              5. Understand Return Links
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              One of the most important hreflang requirements is reciprocal annotation. If your Indian page identifies the US page as an alternate, the US page must also identify the Indian page as an alternate, and every page must reference itself.
            </p>
            <HreflangReciprocalDiagram />
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              Missing return links can cause search engines to ignore the annotations.
            </p>
          </section>

          {/* Section 6 */}
          <section id="common-hreflang-mistakes" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              6. Seven Common Hreflang Mistakes
            </h2>
            <div className="space-y-3">
              {MISTAKES.map((item) => (
                <div
                  key={item.title}
                  className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-1.5"
                >
                  <div className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                    {item.title}
                  </div>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Section 7 */}
          <section id="international-seo-structure" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              7. How to Build a Strong International SEO Structure
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              Before implementing hreflang, plan your URL architecture carefully and create genuinely localized content (currency, shipping, contact details, terminology, cultural context, and legal requirements).
            </p>
            <div className="overflow-x-auto rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-elevated)]">
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">Structure</th>
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">Example</th>
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">Advantage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {URL_STRUCTURES.map((row) => (
                    <tr key={row.structure}>
                      <td className="py-3 px-4 font-medium text-[var(--text-primary)]">{row.structure}</td>
                      <td className="py-3 px-4 font-mono text-xs text-emerald-500">{row.example}</td>
                      <td className="py-3 px-4 text-[var(--text-secondary)]">{row.advantage}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Section 8 */}
          <section id="international-seo-audit-checklist" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              8. International SEO Audit Checklist
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              Before launching a multilingual website, walk through each verification check below.
            </p>
            <InternationalSeoChecklist />
          </section>

          {/* Section 9 */}
          <section id="overlayseo-international-audits" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              9. How OverlaySEO Fits Into International SEO Audits
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              Managing several language versions creates more technical complexity. A single incorrect canonical or inconsistent URL can create problems across many localized pages.{' '}
              <Link href="/dashboard/tool" className="text-emerald-500 hover:underline font-medium">
                OverlaySEO Visual Studio
              </Link>{' '}
              helps inspect canonical tags, robots directives, page titles and descriptions, heading hierarchy, internal link structure, and live page content as part of your wider international SEO audit.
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
              International SEO is about making your website understandable to audiences across different languages and regions. Use valid codes, maintain reciprocal references, keep canonical signals consistent, and make sure every regional version delivers genuine value.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/dashboard/tool"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[var(--accent)] text-[var(--accent-fg)] text-sm font-medium hover:opacity-90 transition-opacity"
              >
                Explore OverlaySEO
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/blog/pagination-seo-guide"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                Pagination SEO Guide
              </Link>
            </div>
          </section>

          <ArticleFooterNav
            prev={{
              href: '/blog/pagination-seo-guide',
              label: 'Previous Guide',
              title: 'Pagination SEO: How to Handle Paginated Pages Without Creating Indexing Problems',
            }}
            next={{
              href: '/blog/crawl-budget-optimization-guide',
              label: 'Next Guide',
              title: 'Crawl Budget Explained: How to Help Search Engines Crawl Your Important Pages',
            }}
          />
        </article>
      </GuideContainer>
    </PublicLayout>
  );
}

import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileCode2,
  ShieldAlert,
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
import { RobotsVsSitemapDiagram } from '@/components/blog/ArticleDiagrams';
import { SITE_URL, buildPageMetadata } from '@/lib/seo/siteConfig';
import { getArticleSchema, getBreadcrumbSchema, getFaqSchema } from '@/lib/seo/schema';

const ARTICLE_PATH = '/blog/robots-txt-vs-xml-sitemap';
const ARTICLE_URL = `${SITE_URL}${ARTICLE_PATH}`;
const OG_IMAGE_URL = `${SITE_URL}/og/robots-txt-vs-xml-sitemap-og.png`;
const META_TITLE = 'Robots.txt vs XML Sitemap: SEO Guide for 2027';
const META_DESCRIPTION =
  'Understand the difference between robots.txt and XML sitemaps, how they work, common mistakes to avoid, and how to configure both for better SEO.';
const KEYWORDS = [
  'robots.txt vs XML sitemap',
  'robots.txt SEO',
  'XML sitemap guide',
  'sitemap optimization',
  'search engine crawling',
  'website indexing',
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
    publishedTime: '2026-12-25T00:00:00.000Z',
    modifiedTime: '2026-12-25T00:00:00.000Z',
    authors: ['Affynk'],
    tags: ['Robots.txt', 'XML Sitemap', 'Technical SEO', 'Crawling', 'Indexing'],
    images: [
      {
        url: OG_IMAGE_URL,
        width: 1200,
        height: 630,
        alt: "Robots.txt vs XML Sitemap: What's the Difference and How to Use Both for SEO?",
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

const DIRECTIVES = [
  { directive: 'User-agent: *', purpose: 'Applies rules to all matching crawlers' },
  { directive: 'Disallow', purpose: 'Requests that crawlers avoid specified paths' },
  { directive: 'Allow', purpose: 'Allows crawling of specified paths' },
  { directive: 'Sitemap', purpose: 'Points crawlers to your XML sitemap' },
];

const COMPARISON_ROWS = [
  { feature: 'Main purpose', robots: 'Communicates crawling rules', sitemap: 'Helps discover URLs' },
  { feature: 'Format', robots: 'Plain text', sitemap: 'XML' },
  { feature: 'Controls crawling', robots: 'Yes, for compliant crawlers', sitemap: 'No' },
  { feature: 'Prevents indexing', robots: 'No', sitemap: 'No' },
  { feature: 'Lists website pages', robots: 'No', sitemap: 'Yes' },
  { feature: 'Typical location', robots: '/robots.txt', sitemap: '/sitemap.xml' },
  { feature: 'Supports crawler discovery', robots: 'Yes', sitemap: 'Yes' },
];

const MISTAKES = [
  {
    title: 'Mistake 1: Blocking important pages',
    desc: 'A broad rule such as Disallow: / can prevent compliant crawlers from crawling your entire website. Always review rules before deploying.',
  },
  {
    title: 'Mistake 2: Blocking CSS and JavaScript resources unnecessarily',
    desc: 'Search engines may need access to scripts and stylesheets to understand how a page renders. Blocking essential files interferes with content discovery.',
  },
  {
    title: 'Mistake 3: Adding redirected URLs to your sitemap',
    desc: 'Your sitemap should contain final, canonical destination URLs rather than URLs that redirect elsewhere.',
  },
  {
    title: 'Mistake 4: Including noindex pages',
    desc: 'A sitemap should focus on URLs you want indexed. Including pages marked noindex creates conflicting signals.',
  },
  {
    title: 'Mistake 5: Forgetting to update the sitemap',
    desc: 'When you publish new content or remove old pages, automate sitemap generation so it stays aligned with live URLs.',
  },
  {
    title: 'Mistake 6: Treating robots.txt as website security',
    desc: 'A disallowed URL is not private; anyone can request a publicly accessible URL directly. Use proper authentication and authorization for sensitive areas.',
  },
  {
    title: 'Mistake 7: Assuming submission guarantees indexing',
    desc: 'Submitting a sitemap does not guarantee that Google will crawl or index every listed URL. Search engines decide based on accessibility, quality, and duplication.',
  },
];

const FAQS: FaqItem[] = [
  {
    q: 'Is robots.txt more important than an XML sitemap?',
    a: 'Neither replaces the other. Robots.txt communicates crawling rules, while an XML sitemap helps search engines discover URLs.',
  },
  {
    q: 'Can a sitemap override robots.txt?',
    a: 'No. A sitemap does not override crawling restrictions. Listing a blocked URL does not make it crawlable.',
  },
  {
    q: 'Does robots.txt prevent Google from indexing a page?',
    a: 'Not reliably. A blocked URL can still appear in search results if Google discovers it through other signals. Use an appropriate noindex directive on crawlable pages instead.',
  },
  {
    q: 'Where should I place my XML sitemap?',
    a: 'Usually at the root of your domain, such as https://example.com/sitemap.xml. You can also reference it inside robots.txt.',
  },
  {
    q: 'How many URLs can an XML sitemap contain?',
    a: 'A standard sitemap can contain up to 50,000 URLs and be up to 50 MB uncompressed. Larger websites can use multiple sitemap files and a sitemap index.',
  },
  {
    q: 'Should every page be included in a sitemap?',
    a: 'No. Focus on important, canonical, indexable URLs that you want search engines to discover.',
  },
  {
    q: 'How often should I update my sitemap?',
    a: 'Update it when meaningful URL changes happen, such as publishing new pages, removing content, or changing important URLs.',
  },
];

const TOC_ITEMS = [
  { id: 'what-is-robots-txt', label: '1. What Is Robots.txt?' },
  { id: 'what-is-xml-sitemap', label: '2. What Is an XML Sitemap?' },
  { id: 'key-differences', label: '3. Key Differences' },
  { id: 'do-you-need-both', label: '4. Do You Need Both Files?' },
  { id: 'common-mistakes', label: '5. Seven Common Mistakes' },
  { id: 'how-to-check', label: '6. How to Check Both Files' },
  { id: 'how-overlayseo-helps', label: '7. How OverlaySEO Can Help' },
  { id: 'faq', label: 'Frequently Asked Questions' },
];

export default function RobotsTxtVsXmlSitemapPage() {
  const schemas = [
    {
      ...getArticleSchema({
        headline: "Robots.txt vs XML Sitemap: What's the Difference and How to Use Both for SEO?",
        description: META_DESCRIPTION,
        path: ARTICLE_PATH,
        datePublished: '2026-12-25T00:00:00.000Z',
        dateModified: '2026-12-25T00:00:00.000Z',
        keywords: KEYWORDS,
      }),
      image: OG_IMAGE_URL,
      articleSection: 'Technical SEO',
    },
    getBreadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Blog', path: '/blog' },
      { name: 'Robots.txt vs XML Sitemap', path: ARTICLE_PATH },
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
            { label: 'Robots.txt vs XML Sitemap' },
          ]}
        />

        <article className="space-y-12 max-w-4xl">
          {/* Header */}
          <header className="space-y-5 pb-8 border-b border-[var(--border-hairline)]">
            <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] font-medium text-[var(--text-secondary)]">
                <FileCode2 className="w-3.5 h-3.5 text-emerald-500" />
                Technical SEO
              </span>
              <span className="inline-flex items-center gap-1">
                <UserCheck className="w-3.5 h-3.5" />
                Affynk Editorial Team
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                Published Dec 25, 2026
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                9 min read
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-[var(--text-primary)] leading-[1.15]">
              Robots.txt vs XML Sitemap: What&apos;s the Difference and How to Use Both for SEO?
            </h1>

            <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
              {META_DESCRIPTION}
            </p>

            <ArticleShareBar url={ARTICLE_URL} title={META_TITLE} />

            <ArticleFigure
              src="/blog/robots-sitemap/hero.jpg"
              alt="Editorial illustration contrasting robots.txt crawling rules and sitemap.xml URL discovery index"
              caption="Robots.txt communicates crawling preferences while sitemap.xml highlights canonical URLs for discovery."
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
              Your website might have hundreds of useful pages, but that doesn&apos;t automatically mean search engines will discover all of them. Two small files play an important role in helping search engines understand how to explore your website: <code className="text-xs px-1.5 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-hairline)]">robots.txt</code> and <code className="text-xs px-1.5 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-hairline)]">sitemap.xml</code>.
            </p>
            <p>
              They are often mentioned together, but they solve different problems. One communicates crawling rules. The other provides a list of URLs you want search engines to discover. Confusing them can lead to crawling problems, missed pages, and unnecessary SEO headaches.
            </p>
          </section>

          {/* 1. What Is Robots.txt */}
          <section id="what-is-robots-txt" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              1. What Is Robots.txt?
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              A <code className="text-xs px-1.5 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-hairline)]">robots.txt</code> file is a plain-text file located at the root of your website (<code className="text-xs px-1.5 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-hairline)]">https://example.com/robots.txt</code>). It tells compatible crawlers which parts of your website they are allowed or not allowed to crawl.
            </p>
            <pre className="p-4 sm:p-5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-xs sm:text-sm font-mono text-[var(--text-secondary)] overflow-x-auto leading-relaxed">
{`User-agent: *
Disallow: /admin/
Disallow: /private/
Allow: /

Sitemap: https://example.com/sitemap.xml`}
            </pre>

            <div className="overflow-x-auto rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">Directive</th>
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">Purpose</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {DIRECTIVES.map((d) => (
                    <tr key={d.directive}>
                      <td className="py-3 px-4 font-mono text-xs text-[var(--text-primary)] whitespace-nowrap">{d.directive}</td>
                      <td className="py-3 px-4 text-[var(--text-secondary)]">{d.purpose}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-5 rounded-xl border border-amber-500/30 bg-amber-500/5 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-500">
                <ShieldAlert className="w-4 h-4" />
                What robots.txt does not do
              </div>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                Robots.txt is not a security system, and it does not guarantee that a URL will disappear from search results. A blocked URL may still be indexed if Google discovers it through external links. To prevent indexing, use an appropriate <code className="text-xs px-1 py-0.5 rounded bg-[var(--bg-canvas)] border border-[var(--border-hairline)]">noindex</code> directive on a crawlable page, and never use robots.txt as a replacement for authentication.
              </p>
            </div>
          </section>

          {/* 2. What Is an XML Sitemap */}
          <section id="what-is-xml-sitemap" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              2. What Is an XML Sitemap?
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              An XML sitemap (<code className="text-xs px-1.5 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-hairline)]">https://example.com/sitemap.xml</code>) lists important canonical URLs on your website. It helps search engines discover pages, especially on sites with hundreds or thousands of pages, deep structures, frequently updated content, or limited internal links.
            </p>
            <pre className="p-4 sm:p-5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-xs font-mono text-[var(--text-secondary)] overflow-x-auto leading-relaxed">
{`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://example.com/</loc>
    <lastmod>2026-12-20</lastmod>
  </url>
  <url>
    <loc>https://example.com/blog/</loc>
    <lastmod>2026-12-22</lastmod>
  </url>
  <url>
    <loc>https://example.com/pricing/</loc>
    <lastmod>2026-12-23</lastmod>
  </url>
</urlset>`}
            </pre>
            <p className="text-sm text-[var(--text-muted)]">
              The <code className="text-xs">&lt;loc&gt;</code> element contains the URL, while the optional <code className="text-xs">&lt;lastmod&gt;</code> element communicates when the page was last significantly updated. Only update <code className="text-xs">lastmod</code> when meaningful changes occur.
            </p>
          </section>

          {/* 3. Key Differences */}
          <section id="key-differences" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              3. Robots.txt vs XML Sitemap: Key Differences
            </h2>
            <div className="overflow-x-auto rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
                    <th className="py-3.5 px-4 font-semibold text-[var(--text-primary)]">Feature</th>
                    <th className="py-3.5 px-4 font-semibold text-amber-500">Robots.txt</th>
                    <th className="py-3.5 px-4 font-semibold text-emerald-500">XML Sitemap</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {COMPARISON_ROWS.map((row) => (
                    <tr key={row.feature}>
                      <td className="py-3 px-4 font-medium text-[var(--text-primary)]">{row.feature}</td>
                      <td className="py-3 px-4 text-[var(--text-secondary)]">{row.robots}</td>
                      <td className="py-3 px-4 text-[var(--text-secondary)]">{row.sitemap}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <RobotsVsSitemapDiagram />
            <p className="text-base font-medium text-[var(--text-primary)]">
              Robots.txt tells crawlers where they should avoid going. A sitemap tells them which important pages you want them to discover. Neither guarantees crawling or indexing.
            </p>
          </section>

          {/* 4. Do You Need Both */}
          <section id="do-you-need-both" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              4. Do You Need Both Files?
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              For most websites, yes. They complement each other. For example, an e-commerce site with 500 product pages, 50 blog articles, 20 category pages, private account routes, and an admin dashboard should list canonical indexable pages in <code className="text-xs">sitemap.xml</code> while disallowing <code className="text-xs">/admin/</code> and <code className="text-xs">/account/</code> in <code className="text-xs">robots.txt</code>.
            </p>
            <pre className="p-4 sm:p-5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-xs sm:text-sm font-mono text-[var(--text-secondary)] overflow-x-auto leading-relaxed">
{`User-agent: *
Disallow: /admin/
Disallow: /account/

Sitemap: https://example.com/sitemap.xml`}
            </pre>
            <p className="text-sm text-[var(--text-muted)]">
              Do not include private, redirected, broken, duplicate, or noindex URLs in your sitemap.
            </p>
          </section>

          {/* 5. Seven Common Mistakes */}
          <section id="common-mistakes" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-500">
              <AlertTriangle className="w-4 h-4" />
              Avoid These Pitfalls
            </div>
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              5. Seven Common Sitemap and Robots.txt Mistakes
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

          {/* 6. How to Check */}
          <section id="how-to-check" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              6. How to Check Your Robots.txt and Sitemap
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-1.5">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">Step 1: Open robots.txt</h3>
                <p className="text-sm text-[var(--text-secondary)]">
                  Visit <code className="text-xs">/robots.txt</code> on your domain and confirm important public sections or assets are not unintentionally blocked.
                </p>
              </div>
              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-1.5">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">Step 2: Open your sitemap</h3>
                <p className="text-sm text-[var(--text-secondary)]">
                  Visit <code className="text-xs">/sitemap.xml</code> and verify it loads cleanly with valid canonical URLs.
                </p>
              </div>
              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-1.5">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">Step 3: Check Google Search Console</h3>
                <p className="text-sm text-[var(--text-secondary)]">
                  Open the Sitemaps report in{' '}
                  <a
                    href="https://search.google.com/search-console/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-500 hover:underline inline-flex items-center gap-1"
                  >
                    Google Search Console
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  , submit your sitemap, and inspect individual URLs.
                </p>
              </div>
              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-1.5">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">Step 4: Review canonical &amp; indexing signals</h3>
                <p className="text-sm text-[var(--text-secondary)]">
                  Verify HTTP 200 status, accurate canonical URLs, no unintended <code className="text-xs">noindex</code>, and crawler accessibility. See our{' '}
                  <Link href="/blog/why-google-not-indexing-pages" className="text-emerald-500 hover:underline font-medium">
                    Google indexing troubleshooting guide
                  </Link>.
                </p>
              </div>
            </div>
          </section>

          {/* 7. How OverlaySEO Can Help */}
          <section id="how-overlayseo-helps" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              7. How OverlaySEO Can Help
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Finding technical SEO problems manually across dozens of URLs can become time-consuming.{' '}
              <Link href="/" className="text-emerald-500 hover:underline font-medium">
                OverlaySEO
              </Link>{' '}
              helps website owners inspect canonical tags, robots directives, page titles and descriptions, heading hierarchy, internal links, and live page content inside{' '}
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
              Robots.txt and XML sitemaps are two basic but important parts of technical SEO. Set them up correctly, monitor them regularly, and avoid treating either as a guarantee of indexing. A technically accessible website is a better starting point for search visibility.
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
                href="/blog/topical-authority-in-seo"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                Topical Authority Guide
              </Link>
            </div>
          </section>

          <ArticleFooterNav
            prev={{
              href: '/blog/topical-authority-in-seo',
              label: 'Previous Guide',
              title: 'Topical Authority in SEO: How to Build a Website Google Can Understand and Trust',
            }}
            next={{
              href: '/blog/broken-internal-links-seo-guide',
              label: 'Next Guide',
              title: 'Broken Internal Links: How to Find and Fix Them for Better SEO',
            }}
          />
        </article>
      </GuideContainer>
    </PublicLayout>
  );
}

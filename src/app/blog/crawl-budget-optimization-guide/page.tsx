import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Cpu,
  Search,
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
import { CrawlBudgetChecklist } from '@/components/blog/CrawlBudgetChecklist';
import { CrawlBudgetDiagram } from '@/components/blog/ArticleDiagrams';
import { SITE_URL, buildPageMetadata } from '@/lib/seo/siteConfig';
import { getArticleSchema, getBreadcrumbSchema, getFaqSchema } from '@/lib/seo/schema';

const ARTICLE_PATH = '/blog/crawl-budget-optimization-guide';
const ARTICLE_URL = `${SITE_URL}${ARTICLE_PATH}`;
const OG_IMAGE_URL = `${SITE_URL}/og/crawl-budget-optimization-guide-og.png`;
const META_TITLE = 'Crawl Budget Explained: How to Optimize Website Crawling';
const META_DESCRIPTION =
  'Understand crawl budget, how Google crawls websites, what wastes crawl resources, and how to improve crawl efficiency for large websites.';
const KEYWORDS = [
  'crawl budget optimization',
  'crawl budget SEO',
  'Google crawl budget',
  'website crawling',
  'crawl efficiency',
  'crawl optimization',
  'search engine bots',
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
    tags: ['Crawl Budget', 'Technical SEO', 'Googlebot', 'Website Crawling', 'Indexing'],
    images: [
      {
        url: OG_IMAGE_URL,
        width: 1200,
        height: 630,
        alt: 'Crawl Budget Explained: How to Help Search Engines Crawl Your Important Pages',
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

const CRAWL_VS_INDEXING = [
  { concept: 'Crawling', meaning: 'Search engine accesses a URL' },
  { concept: 'Rendering', meaning: 'Search engine processes the page and its resources' },
  { concept: 'Indexing', meaning: 'Search engine evaluates and may store a page in its index' },
  { concept: 'Crawl budget', meaning: 'Resources and demand associated with crawling a website' },
];

const OPTIMIZATION_STEPS = [
  {
    step: 'Step 1: Improve website architecture',
    desc: 'Make sure important pages are reachable through clear internal links (Homepage to Products/Categories or Resources/Guides) without confusing navigation or unnecessary interaction steps.',
  },
  {
    step: 'Step 2: Control URL parameters',
    desc: 'Review tracking, sorting, filter, session, and duplicate URL variations. Do not automatically block every parameter; evaluate each pattern by its content and purpose.',
  },
  {
    step: 'Step 3: Fix server performance problems',
    desc: 'Monitor server response times, HTTP 5xx errors, timeouts, availability, and response consistency so Googlebot does not reduce crawl capacity.',
  },
  {
    step: 'Step 4: Fix broken URLs and redirects',
    desc: 'Prioritize important pages returning 404, redirect loops, long redirect chains, broken navigation links, and internal links pointing to obsolete URLs.',
  },
  {
    step: 'Step 5: Maintain clean XML sitemaps',
    desc: 'Include appropriate canonical, indexable URLs and avoid redirecting URLs, broken pages, duplicates, noindex pages, or unnecessary parameter combinations.',
  },
  {
    step: 'Step 6: Use robots.txt carefully',
    desc: 'Robots.txt communicates which areas crawlers should avoid, but blocking a URL does not guarantee removal from search results and prevents crawlers from seeing a noindex directive.',
  },
  {
    step: 'Step 7: Keep important content updated',
    desc: 'Use accurate lastmod values in your sitemap when important pages genuinely change rather than updating every timestamp artificially.',
  },
];

const FAQS: FaqItem[] = [
  {
    q: 'Does every website need crawl budget optimization?',
    a: 'No. Most small websites do not need to actively optimize crawl budget. It is more relevant for large websites with many URLs, duplicate variations, or crawling inefficiencies.',
  },
  {
    q: 'Does crawl budget affect rankings?',
    a: 'Crawl budget is not a direct ranking factor. However, efficient crawling can help search engines discover and refresh important content.',
  },
  {
    q: 'Can robots.txt improve crawl efficiency?',
    a: 'It can communicate which URL patterns crawlers should avoid. But use it carefully, because blocked URLs may still be discovered and cannot be crawled to see a noindex directive.',
  },
  {
    q: 'Does submitting an XML sitemap increase crawl budget?',
    a: 'A sitemap helps search engines discover URLs, but it does not guarantee more crawling or indexing.',
  },
  {
    q: 'Do 404 errors waste crawl budget?',
    a: 'Repeated crawling of unnecessary broken URLs can contribute to inefficient crawling, particularly at scale. Fix broken internal links and ensure removed pages return appropriate responses.',
  },
  {
    q: 'How can I see how often Google crawls my website?',
    a: "Google Search Console's Crawl Stats report provides information about Google's crawling activity for eligible properties.",
  },
  {
    q: 'Should I block all filtered URLs?',
    a: 'No. Some filtered pages may provide useful content and search value. Evaluate each URL pattern before deciding whether it should be crawlable or indexed.',
  },
];

export default function CrawlBudgetOptimizationGuidePage() {
  const articleSchema = getArticleSchema({
    headline: 'Crawl Budget Explained: How to Help Search Engines Crawl Your Important Pages',
    description: META_DESCRIPTION,
    path: ARTICLE_PATH,
    datePublished: '2026-12-30T00:00:00.000Z',
    dateModified: '2026-12-30T00:00:00.000Z',
    keywords: KEYWORDS,
  });

  const breadcrumbSchema = getBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Blog', path: '/blog' },
    { name: 'Crawl Budget Guide', path: ARTICLE_PATH },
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
            { label: 'Crawl Budget' },
          ]}
        />

        <article className="space-y-10">
          {/* Header */}
          <header className="space-y-6 pb-8 border-b border-[var(--border-hairline)]">
            <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-[var(--text-muted)]">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                Technical SEO
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                December 30, 2026
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                12 min read
              </span>
              <span className="inline-flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5" />
                By Affynk
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[var(--text-primary)] leading-[1.15]">
              Crawl Budget Explained: How to Help Search Engines Crawl Your Important Pages
            </h1>

            <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed max-w-3xl">
              Imagine a website with 50,000 URLs where high-value products and guides compete against duplicate filter combinations, tracking parameters, and redirect chains. Learn how crawl budget works, what wastes crawling resources, and how to make large websites easier for search engines to crawl.
            </p>

            <ArticleShareBar
              title="Crawl Budget Explained: How to Help Search Engines Crawl Your Important Pages"
              url={ARTICLE_URL}
            />
          </header>

          {/* Hero Visual */}
          <ArticleFigure
            src="/blog/crawl-budget/hero.jpg"
            alt="Crawl budget allocation comparing high-value canonical URLs against filter bloat, tracking parameters, and redirect chains"
            caption="Prioritizing canonical product and guide URLs over parameter bloat and redirect chains keeps Googlebot focused on pages that matter."
          />

          {/* Section 1 */}
          <section id="what-is-crawl-budget" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              1. What Is Crawl Budget?
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              Crawl budget generally refers to the number of URLs Google can and wants to crawl on a website over a given period. Google describes crawl budget through two important concepts: crawl capacity limit and crawl demand.
            </p>
            <CrawlBudgetDiagram />
            <div className="p-4 rounded-xl border border-amber-500/30 bg-amber-500/5 text-sm text-[var(--text-secondary)] leading-relaxed">
              <strong className="text-[var(--text-primary)]">Important:</strong> Crawl budget is not usually something small websites need to obsess over. Google has stated that most websites do not need to worry about crawl budget. It becomes relevant when a site has a very large number of URLs or significant crawling inefficiencies.
            </div>
          </section>

          {/* Section 2 */}
          <section id="why-crawl-budget-matters" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              2. Why Does Crawl Budget Matter?
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              Search engines need to discover and crawl pages before evaluating their content for indexing. If a large e-commerce store has 5,000 product pages, 500 categories, and 1,000 blog articles alongside 100,000 filter combinations and thousands of tracking URLs, managing unnecessary URL variations makes the website much easier to explore efficiently.
            </p>
          </section>

          {/* Section 3 */}
          <section id="what-wastes-crawl-resources" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              3. What Wastes Crawl Resources?
            </h2>
            <div className="space-y-3">
              {[
                {
                  title: 'A. Duplicate URL parameters',
                  desc: 'Variations like ?sort=price, ?ref=homepage, and ?utm_source=email often serve substantially similar content and expose unnecessary URL duplicates.',
                },
                {
                  title: 'B. Endless filter combinations',
                  desc: 'Multi-attribute filters (?color=black&size=9&brand=nike&sort=price) can generate exponential URL combinations that need a deliberate faceted-navigation strategy.',
                },
                {
                  title: 'C. Broken internal links',
                  desc: 'Linking to pages that no longer exist causes crawlers to repeatedly encounter unnecessary 404 errors.',
                },
                {
                  title: 'D. Redirect chains',
                  desc: 'Multi-hop redirects (/page-a -> /page-b -> /page-c) add avoidable crawl hops. Update internal links to point directly to the final destination.',
                },
                {
                  title: 'E. Low-value or automatically generated URLs',
                  desc: 'Empty search results, internal search pages, session-specific URLs, and unnecessary sorting combinations rarely merit independent crawling.',
                },
              ].map((item) => (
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

          {/* Section 4 */}
          <section id="how-to-optimize-crawl-budget" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              4. How to Optimize Crawl Budget
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              Follow these seven practical steps to improve crawling efficiency across large websites:
            </p>
            <div className="space-y-3">
              {OPTIMIZATION_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-1.5"
                >
                  <div className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    {item.step}
                  </div>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              For deeper guidance on sitemap hygiene and crawl directives, read our{' '}
              <Link href="/blog/robots-txt-vs-xml-sitemap" className="text-emerald-500 hover:underline font-medium">
                Robots.txt vs XML Sitemap Guide
              </Link>
              .
            </p>
          </section>

          {/* Section 5 */}
          <section id="crawl-budget-vs-indexing" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              5. Crawl Budget vs Indexing: What&apos;s the Difference?
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              These concepts are related but not interchangeable. Fixing crawl budget problems does not guarantee that every page will be indexed, because content still needs to meet the search engine&apos;s indexing criteria.
            </p>
            <div className="overflow-x-auto rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-elevated)]">
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">Concept</th>
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">Meaning</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {CRAWL_VS_INDEXING.map((row) => (
                    <tr key={row.concept}>
                      <td className="py-3 px-4 font-medium text-[var(--text-primary)]">{row.concept}</td>
                      <td className="py-3 px-4 text-[var(--text-secondary)]">{row.meaning}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Section 6 */}
          <section id="monitor-crawling-gsc" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              6. How to Monitor Crawling in Google Search Console
            </h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {[
                {
                  title: 'Crawl Stats report',
                  desc: 'Investigate total crawl requests, average response time, download size, response codes, file types, and host status.',
                  icon: Cpu,
                },
                {
                  title: 'Page Indexing & URL Inspection',
                  desc: 'Review indexed, excluded, and non-indexed URLs, and inspect Google-selected canonicals for important pages.',
                  icon: Search,
                },
              ].map((card) => (
                <div
                  key={card.title}
                  className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-1.5"
                >
                  <div className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
                    <card.icon className="w-4 h-4 text-emerald-500 shrink-0" />
                    {card.title}
                  </div>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">{card.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Section 7 */}
          <section id="crawl-budget-checklist" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              7. Crawl Budget Checklist for Large Websites
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              Use this interactive checklist during a technical SEO audit to review architecture, technical health, URL management, and Search Console monitoring.
            </p>
            <CrawlBudgetChecklist />
          </section>

          {/* Section 8 */}
          <section id="overlayseo-crawl-efficiency" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              8. How OverlaySEO Can Help With Crawl Efficiency Audits
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              Crawl efficiency is influenced by multiple technical signals across a website.{' '}
              <Link href="/dashboard/tool" className="text-emerald-500 hover:underline font-medium">
                OverlaySEO Visual Studio
              </Link>{' '}
              helps inspect canonical tags, robots directives, internal link balance, page titles and meta descriptions, heading hierarchy, and live page content as part of a larger crawl and indexing audit alongside Google Search Console.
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
              Focus on making important pages accessible, keeping URL structures clean, and removing unnecessary technical obstacles so search engines do not have to work harder to discover the pages that matter.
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
                href="/blog/hreflang-tags-international-seo-guide"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                Hreflang Tags Guide
              </Link>
            </div>
          </section>

          <ArticleFooterNav
            prev={{
              href: '/blog/hreflang-tags-international-seo-guide',
              label: 'Previous Guide',
              title: 'Hreflang Tags Explained: How to Target Multiple Countries and Languages',
            }}
            next={{
              href: '/blog/pdf-seo-guide',
              label: 'Next Guide',
              title: 'PDF SEO: How to Make Your PDF Documents Discoverable in Google',
            }}
          />
        </article>
      </GuideContainer>
    </PublicLayout>
  );
}

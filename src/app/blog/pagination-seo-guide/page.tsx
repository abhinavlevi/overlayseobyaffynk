import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Layers,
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
import { PaginationAuditChecklist } from '@/components/blog/PaginationAuditChecklist';
import { PaginationFlowDiagram } from '@/components/blog/ArticleDiagrams';
import { SITE_URL, buildPageMetadata } from '@/lib/seo/siteConfig';
import { getArticleSchema, getBreadcrumbSchema, getFaqSchema } from '@/lib/seo/schema';

const ARTICLE_PATH = '/blog/pagination-seo-guide';
const ARTICLE_URL = `${SITE_URL}${ARTICLE_PATH}`;
const OG_IMAGE_URL = `${SITE_URL}/og/pagination-seo-guide-og.png`;
const META_TITLE = 'Pagination SEO: Best Practices for Paginated Pages';
const META_DESCRIPTION =
  'Learn pagination SEO best practices for blogs, e-commerce websites, and large content libraries. Understand crawling, indexing, canonical tags, and internal links.';
const KEYWORDS = [
  'pagination SEO',
  'paginated pages SEO',
  'SEO pagination best practices',
  'pagination canonical tags',
  'crawlable pagination',
  'e-commerce pagination SEO',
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
    publishedTime: '2026-12-28T00:00:00.000Z',
    modifiedTime: '2026-12-28T00:00:00.000Z',
    authors: ['Affynk'],
    tags: ['Pagination SEO', 'Technical SEO', 'Crawling', 'Indexing', 'E-commerce SEO'],
    images: [
      {
        url: OG_IMAGE_URL,
        width: 1200,
        height: 630,
        alt: 'Pagination SEO: How to Handle Paginated Pages Without Creating Indexing Problems',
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

const COMPARISON_ROWS = [
  {
    feature: 'Navigation',
    traditional: 'Numbered pages',
    infinite: 'Automatically loads more content',
  },
  {
    feature: 'URL structure',
    traditional: 'Usually separate URLs',
    infinite: 'May use dynamic loading',
  },
  {
    feature: 'Crawl discovery',
    traditional: 'Links between pages',
    infinite: 'Requires crawlable URL alternatives',
  },
  {
    feature: 'User experience',
    traditional: 'Predictable navigation',
    infinite: 'Continuous browsing',
  },
  {
    feature: 'Implementation',
    traditional: 'Relatively straightforward',
    infinite: 'More complex',
  },
];

const MISTAKES = [
  {
    title: 'Mistake 1: Canonicalizing every page to page 1',
    desc: 'This can send confusing signals when each page contains different products or content. Use an appropriate canonical strategy for each page.',
  },
  {
    title: 'Mistake 2: Blocking paginated URLs',
    desc: 'If important content is accessible only through paginated pages, blocking those URLs may prevent crawlers from discovering it.',
  },
  {
    title: 'Mistake 3: Using JavaScript-only navigation',
    desc: 'Make sure pagination exposes normal crawlable links.',
  },
  {
    title: 'Mistake 4: Creating duplicate page URLs',
    desc: 'URLs like /shoes?page=2, /shoes/?page=2, and /shoes?page=02 can represent the same pagination state. Choose a consistent URL structure and avoid unnecessary duplicates.',
  },
  {
    title: 'Mistake 5: Forgetting internal links',
    desc: 'Users and crawlers should be able to move between relevant pages. Avoid pagination systems that leave later pages isolated.',
  },
  {
    title: 'Mistake 6: Loading identical content on every page',
    desc: 'Each paginated page should represent its intended section of the collection. Avoid accidentally displaying the same products or articles on every page.',
  },
  {
    title: 'Mistake 7: Returning broken pages',
    desc: 'Check that valid pagination URLs return successful responses and invalid page numbers are handled appropriately. For example, page 9999 should not silently return the same products as page 1 while pretending to be a normal page.',
  },
];

const FAQS: FaqItem[] = [
  {
    q: 'Is pagination bad for SEO?',
    a: 'No. Pagination is a normal way to organize large collections of content. Problems usually come from poor URL structures, inaccessible pages, or incorrect canonical implementation.',
  },
  {
    q: 'Should paginated pages have self-referencing canonical tags?',
    a: 'When paginated pages contain distinct content and are intended to remain independently accessible, self-referencing canonicals are generally a sensible approach.',
  },
  {
    q: 'Does Google still use rel="next" and rel="prev"?',
    a: 'Google announced that it stopped using these attributes as pagination indexing signals. They may still be useful for other systems, but they should not be treated as a Google pagination SEO requirement.',
  },
  {
    q: 'Should page 2 and page 3 be indexed?',
    a: 'It depends on whether those pages provide useful, distinct content and whether you want them to appear in search results.',
  },
  {
    q: 'Is infinite scroll SEO-friendly?',
    a: 'It can be, provided that important content is also accessible through crawlable URLs and appropriate navigation.',
  },
  {
    q: 'Should I use noindex on paginated pages?',
    a: 'Not automatically. Evaluate whether those pages contain useful content and whether they need to be discovered through search. A blanket noindex rule can make important content harder to surface.',
  },
  {
    q: 'How can I check whether Google can discover my paginated pages?',
    a: 'Inspect the links and URLs, review crawl data where available, and use Google Search Console to investigate important paginated URLs.',
  },
];

export default function PaginationSeoGuidePage() {
  const articleSchema = getArticleSchema({
    headline: 'Pagination SEO: How to Handle Paginated Pages Without Creating Indexing Problems',
    description: META_DESCRIPTION,
    path: ARTICLE_PATH,
    datePublished: '2026-12-28T00:00:00.000Z',
    dateModified: '2026-12-28T00:00:00.000Z',
    keywords: KEYWORDS,
  });

  const breadcrumbSchema = getBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Blog', path: '/blog' },
    { name: 'Pagination SEO Guide', path: ARTICLE_PATH },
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
            { label: 'Pagination SEO' },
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
                December 28, 2026
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                10 min read
              </span>
              <span className="inline-flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5" />
                By Affynk
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[var(--text-primary)] leading-[1.15]">
              Pagination SEO: How to Handle Paginated Pages Without Creating Indexing Problems
            </h1>

            <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed max-w-3xl">
              You open an online store with 300 products in one category. Instead of displaying everything on one page, the website splits the products across <code className="px-1.5 py-0.5 rounded bg-[var(--bg-surface)] text-xs font-mono">?page=1</code>, <code className="px-1.5 py-0.5 rounded bg-[var(--bg-surface)] text-xs font-mono">?page=2</code>, and beyond. Here is how to handle paginated URLs so search engines can discover every important item cleanly.
            </p>

            <ArticleShareBar
              title="Pagination SEO: How to Handle Paginated Pages Without Creating Indexing Problems"
              url={ARTICLE_URL}
            />
          </header>

          {/* Hero Visual */}
          <ArticleFigure
            src="/blog/pagination-seo/hero.jpg"
            alt="Crawlable pagination architecture showing category root linking to page=1, page=2, and page=3 with self-referencing canonical tags"
            caption="Crawlable pagination connects category roots to numbered pages using standard anchor links and consistent canonical signals."
          />

          {/* Section 1 */}
          <section id="what-is-pagination" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              1. What Is Pagination in SEO?
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              Pagination is the process of dividing a collection of content into multiple pages. It is commonly used on e-commerce category pages, blog archives, news websites, product listings, forum discussions, and large resource libraries.
            </p>
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 overflow-x-auto">
              <pre className="text-xs sm:text-sm font-mono text-[var(--text-primary)] leading-relaxed">
{`/blog?page=1
/blog?page=2
/blog?page=3`}
              </pre>
            </div>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              Each page displays a different section of the content collection. Pagination helps users navigate large amounts of information without loading everything at once. From an SEO perspective, each paginated URL should be accessible, internally linked, and implemented consistently.
            </p>
          </section>

          {/* Section 2 */}
          <section id="why-pagination-matters" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              2. Why Does Pagination Matter for SEO?
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              Pagination affects how both users and search engines navigate your website:
            </p>
            <div className="grid sm:grid-cols-2 gap-3">
              {[
                {
                  title: 'Helps discover more content',
                  desc: 'A well-implemented pagination system creates links between pages so search engines can discover additional products, articles, or listings.',
                },
                {
                  title: 'Improves navigation',
                  desc: 'Instead of forcing visitors to scroll through hundreds of products, pagination creates manageable sections.',
                },
                {
                  title: 'Supports large websites',
                  desc: 'Websites with extensive content libraries need a scalable way to organize and present that content.',
                },
                {
                  title: 'Maintains content accessibility',
                  desc: 'If important products or articles only appear on later pages, those pages need discoverable links so content does not become isolated.',
                },
              ].map((card) => (
                <div
                  key={card.title}
                  className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-1.5"
                >
                  <div className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
                    <Layers className="w-4 h-4 text-emerald-500 shrink-0" />
                    {card.title}
                  </div>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">{card.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Section 3 */}
          <section id="how-pagination-works" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              3. How Pagination Works
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              Imagine an online store with 120 products and 20 products per page. Each page should have navigation that allows visitors and crawlers to move between the available pages.
            </p>
            <PaginationFlowDiagram />
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 overflow-x-auto">
              <pre className="text-xs sm:text-sm font-mono text-[var(--text-primary)] leading-relaxed">
{`<nav aria-label="Pagination">
  <a href="/shoes?page=1">1</a>
  <a href="/shoes?page=2">2</a>
  <a href="/shoes?page=3">3</a>
  <a href="/shoes?page=2">Next</a>
</nav>`}
              </pre>
            </div>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              The links should use crawlable URLs. Avoid relying exclusively on JavaScript interactions that do not expose discoverable links.
            </p>
          </section>

          {/* Section 4 */}
          <section id="should-paginated-pages-be-indexed" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              4. Should Paginated Pages Be Indexed?
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              There is no single universal answer. It depends on the purpose and content of your paginated pages. For example, an e-commerce category page may have useful products on page 2, page 3, and beyond. If those products are important and the paginated URLs provide useful content, making the pages accessible to search engines can be valuable.
            </p>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              However, some websites use pagination for internal interfaces, repetitive listings, or content that does not need independent search visibility. Evaluate the pages based on their content and purpose.
            </p>
            <div className="p-4 rounded-xl border border-amber-500/30 bg-amber-500/5 text-sm text-[var(--text-secondary)] leading-relaxed">
              <strong className="text-[var(--text-primary)]">Important:</strong> Google no longer uses{' '}
              <code className="px-1.5 py-0.5 rounded bg-[var(--bg-canvas)] text-xs font-mono">rel=&quot;next&quot;</code> and{' '}
              <code className="px-1.5 py-0.5 rounded bg-[var(--bg-canvas)] text-xs font-mono">rel=&quot;prev&quot;</code> as pagination indexing signals. Do not rely on those attributes as a solution to pagination SEO.
            </div>
          </section>

          {/* Section 5 */}
          <section id="canonical-tags-on-paginated-pages" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              5. Canonical Tags on Paginated Pages
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              One of the most common pagination mistakes is pointing every paginated page to page 1. This may be inappropriate when each page contains different products or content. If paginated pages represent distinct content, a self-referencing canonical is generally a better starting point.
            </p>
            <div className="grid sm:grid-cols-2 gap-3">
              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 overflow-x-auto space-y-2">
                <div className="text-xs font-semibold text-[var(--text-primary)]">Page 2</div>
                <pre className="text-xs font-mono text-[var(--text-secondary)] leading-relaxed">
{`<link
  rel="canonical"
  href="https://example.com/shoes?page=2"
/>`}
                </pre>
              </div>
              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 overflow-x-auto space-y-2">
                <div className="text-xs font-semibold text-[var(--text-primary)]">Page 3</div>
                <pre className="text-xs font-mono text-[var(--text-secondary)] leading-relaxed">
{`<link
  rel="canonical"
  href="https://example.com/shoes?page=3"
/>`}
                </pre>
              </div>
            </div>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              The canonical strategy should reflect the actual content and URL structure. Do not automatically canonicalize every paginated page to the first page. Learn more in our{' '}
              <Link href="/blog/canonical-tags-seo-guide" className="text-emerald-500 hover:underline font-medium">
                Canonical Tags SEO Guide
              </Link>
              .
            </p>
          </section>

          {/* Section 6 */}
          <section id="pagination-vs-infinite-scroll" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              6. Pagination vs Infinite Scroll
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              Modern websites often use infinite scrolling instead of traditional pagination. Both can create good user experiences, but their technical implementations differ significantly.
            </p>
            <div className="overflow-x-auto rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-elevated)]">
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">Feature</th>
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">Traditional pagination</th>
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">Infinite scroll</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {COMPARISON_ROWS.map((row) => (
                    <tr key={row.feature}>
                      <td className="py-3 px-4 font-medium text-[var(--text-primary)]">{row.feature}</td>
                      <td className="py-3 px-4 text-[var(--text-secondary)]">{row.traditional}</td>
                      <td className="py-3 px-4 text-[var(--text-secondary)]">{row.infinite}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              If a website loads additional articles only when a visitor scrolls without providing accessible URLs for those sections, search engines may not discover all the content. A better implementation provides crawlable paginated URLs alongside the infinite-scroll experience (such as <code className="px-1.5 py-0.5 rounded bg-[var(--bg-surface)] text-xs font-mono">/articles?page=1</code>, <code className="px-1.5 py-0.5 rounded bg-[var(--bg-surface)] text-xs font-mono">/articles?page=2</code>).
            </p>
          </section>

          {/* Section 7 */}
          <section id="common-pagination-mistakes" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              7. Seven Common Pagination SEO Mistakes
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

          {/* Section 8 */}
          <section id="ecommerce-pagination-best-practices" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              8. Pagination Best Practices for E-commerce Websites
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              E-commerce websites often depend heavily on pagination to surface products across large catalogs. Follow these recommendations:
            </p>
            <ul className="space-y-3">
              {[
                {
                  title: 'Keep product links crawlable',
                  desc: 'Every important product should have a discoverable path through category pages or other internal links.',
                },
                {
                  title: 'Use descriptive category titles',
                  desc: 'Each category page should communicate what products visitors can find.',
                },
                {
                  title: 'Manage filter parameters carefully',
                  desc: 'Filters can generate huge numbers of URL combinations. Decide which filtered pages deserve independent search visibility and manage the others appropriately.',
                },
                {
                  title: 'Maintain consistent canonical URLs',
                  desc: 'Avoid unnecessary URL variations and conflicting canonical signals.',
                },
                {
                  title: 'Make navigation accessible',
                  desc: 'Provide clear previous, next, and page-number navigation for both visitors and crawlers.',
                },
              ].map((tip) => (
                <li
                  key={tip.title}
                  className="flex items-start gap-3 p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-1" />
                  <div className="space-y-1">
                    <div className="text-sm font-semibold text-[var(--text-primary)]">{tip.title}</div>
                    <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">{tip.desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {/* Section 9 */}
          <section id="pagination-seo-checklist" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              9. Pagination SEO Checklist
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              Use this interactive checklist during your next technical SEO audit to verify crawlability, canonicalization, and URL hygiene across paginated collections.
            </p>
            <PaginationAuditChecklist />
          </section>

          {/* Section 10 */}
          <section id="overlayseo-pagination-signals" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              10. How OverlaySEO Helps You Inspect Pagination Signals
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              Pagination is part of a website&apos;s larger technical structure. When reviewing a paginated website, you should inspect canonical URLs, robots directives, page titles and descriptions, heading hierarchy, internal linking structure, and live page content.{' '}
              <Link href="/dashboard/tool" className="text-emerald-500 hover:underline font-medium">
                OverlaySEO Visual Studio
              </Link>{' '}
              helps inspect these signals so you can identify inconsistencies and investigate pages that may need improvement.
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
              Pagination helps websites organize large collections of content. Build crawlable navigation, use appropriate canonical signals, and avoid unnecessary URL duplication so every important page remains easier to discover.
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
                href="/blog/website-migration-seo-checklist"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                Website Migration Checklist
              </Link>
            </div>
          </section>

          <ArticleFooterNav
            prev={{
              href: '/blog/website-migration-seo-checklist',
              label: 'Previous Guide',
              title: 'Website Migration SEO Checklist: How to Change Your Website Without Losing Rankings',
            }}
            next={{
              href: '/blog/hreflang-tags-international-seo-guide',
              label: 'Next Guide',
              title: 'Hreflang Tags Explained: How to Target Multiple Countries and Languages',
            }}
          />
        </article>
      </GuideContainer>
    </PublicLayout>
  );
}

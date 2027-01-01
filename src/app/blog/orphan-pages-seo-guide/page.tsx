import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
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
import { OrphanPageAuditChecklist } from '@/components/blog/OrphanPageAuditChecklist';
import { OrphanPageGraphDiagram } from '@/components/blog/ArticleDiagrams';
import { SITE_URL, buildPageMetadata } from '@/lib/seo/siteConfig';
import { getArticleSchema, getBreadcrumbSchema, getFaqSchema } from '@/lib/seo/schema';

const ARTICLE_PATH = '/blog/orphan-pages-seo-guide';
const ARTICLE_URL = `${SITE_URL}${ARTICLE_PATH}`;
const OG_IMAGE_URL = `${SITE_URL}/og/orphan-pages-seo-guide-og.png`;
const META_TITLE = 'Orphan Pages in SEO: How to Find and Fix Them';
const META_DESCRIPTION =
  'Learn what orphan pages are, why they matter for SEO, how to find them using a website crawl, and how to reconnect important pages.';
const KEYWORDS = [
  'orphan pages SEO',
  'orphan pages',
  'find orphan pages',
  'internal linking SEO',
  'website architecture',
  'crawlable pages',
  'SEO site audit',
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
    publishedTime: '2026-12-31T00:00:00.000Z',
    modifiedTime: '2026-12-31T00:00:00.000Z',
    authors: ['Affynk'],
    tags: ['Orphan Pages', 'Internal Linking', 'Technical SEO', 'Website Audit', 'Site Architecture'],
    images: [
      {
        url: OG_IMAGE_URL,
        width: 1200,
        height: 630,
        alt: 'Orphan Pages in SEO: How to Find and Fix Pages With No Internal Links',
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

const CAUSES_ROWS = [
  { cause: 'Old content', example: 'An old article is removed from category pages' },
  { cause: 'Website redesign', example: 'Navigation links are removed during a redesign' },
  { cause: 'New publishing workflow', example: 'A blog post is published without related links' },
  { cause: 'Deleted categories', example: 'Pages remain live after their category is removed' },
  { cause: 'Landing pages', example: 'Campaign pages are created without internal navigation' },
  { cause: 'CMS changes', example: 'Existing URLs are published but not connected to the new site structure' },
  { cause: 'Product changes', example: 'Old product documentation remains accessible after a redesign' },
];

const FINDING_STEPS = [
  {
    step: 'Step 1: Crawl your website',
    desc: 'Use a website crawler to collect URLs reachable through internal links. Record page URL, HTTP status code, page title, incoming internal link count, and crawl depth.',
  },
  {
    step: 'Step 2: Collect URLs from your XML sitemap',
    desc: 'Download your XML sitemap and extract all listed URLs. Sitemaps often reveal pages that your crawler did not discover through internal links.',
  },
  {
    step: 'Step 3: Compare the URL lists',
    desc: 'A URL present in the sitemap but absent from the internal crawl is a potential orphan page. Investigate before classifying it as a confirmed issue.',
  },
  {
    step: 'Step 4: Check analytics and Search Console',
    desc: 'Analytics can reveal pages still receiving visits despite having no internal links, while Google Search Console shows discovery, indexing, and search impressions.',
  },
  {
    step: 'Step 5: Review important URLs manually',
    desc: 'Confirm whether the page is still relevant, provides useful information, is duplicated elsewhere, or is intentionally isolated.',
  },
];

const FIX_OPTIONS = [
  {
    title: 'Fix 1: Add relevant internal links',
    desc: 'Link to useful orphan guides from related pages using descriptive anchor text such as "Learn how to perform a technical SEO audit" instead of "Read more here."',
  },
  {
    title: 'Fix 2: Add the page to a relevant category',
    desc: 'Connect articles, services, or resources to their matching category hub (for example, /blog/technical-seo/) so visitors and crawlers can reach them naturally.',
  },
  {
    title: 'Fix 3: Add it to your website navigation where appropriate',
    desc: 'Core services, documentation, pricing, and key landing pages may belong in main navigation or the footer, while keeping menus focused and usable.',
  },
  {
    title: 'Fix 4: Consolidate outdated content',
    desc: 'If another page covers the topic better, merge the content and use a relevant redirect where appropriate rather than redirecting every old URL to the homepage.',
  },
  {
    title: 'Fix 5: Remove pages that no longer serve a purpose',
    desc: 'If a page is genuinely unnecessary, return a 404 or 410 response or redirect it to a genuinely equivalent replacement.',
  },
];

const ORPHAN_VS_UNINDEXED = [
  {
    orphan: 'Has no incoming internal links',
    unindexed: 'Is not included in the search engine index',
  },
  {
    orphan: 'May still be indexed',
    unindexed: 'May have several internal links',
  },
  {
    orphan: 'Can be discovered through a sitemap or external link',
    unindexed: 'May be excluded for technical or quality reasons',
  },
  {
    orphan: 'Primarily a site structure issue',
    unindexed: 'Primarily an indexing outcome',
  },
];

const FAQS: FaqItem[] = [
  {
    q: 'What is an orphan page in SEO?',
    a: 'An orphan page is a webpage that has no incoming internal links from other pages on the same website.',
  },
  {
    q: 'Can Google index orphan pages?',
    a: 'Yes. Google can discover orphan pages through XML sitemaps, external backlinks, and other sources. Being orphaned does not automatically prevent indexing.',
  },
  {
    q: 'How do I find orphan pages?',
    a: 'Compare URLs discovered through a website crawl against URLs from your XML sitemap and other known sources. Investigate URLs that appear in the sitemap but are missing from the internal crawl.',
  },
  {
    q: 'Are all orphan pages bad?',
    a: 'No. Some pages, such as private campaign landing pages or intentionally isolated resources, may not need normal internal navigation. Focus on important pages that should be discoverable.',
  },
  {
    q: 'Do internal links improve SEO?',
    a: 'Useful internal links help search engines discover pages and understand relationships between content. They also help visitors navigate your website. They do not guarantee ranking improvements.',
  },
  {
    q: 'How often should I check for orphan pages?',
    a: 'For smaller websites, checking during regular SEO audits is a sensible approach. Larger websites with frequent publishing or URL changes may benefit from more frequent automated checks.',
  },
];

export default function OrphanPagesSeoGuidePage() {
  const articleSchema = getArticleSchema({
    headline: 'Orphan Pages in SEO: How to Find and Fix Pages With No Internal Links',
    description: META_DESCRIPTION,
    path: ARTICLE_PATH,
    datePublished: '2026-12-31T00:00:00.000Z',
    dateModified: '2026-12-31T00:00:00.000Z',
    keywords: KEYWORDS,
  });

  const breadcrumbSchema = getBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Blog', path: '/blog' },
    { name: 'Orphan Pages Guide', path: ARTICLE_PATH },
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
            { label: 'Orphan Pages' },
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
                December 31, 2026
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
              Orphan Pages in SEO: How to Find and Fix Pages With No Internal Links
            </h1>

            <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed max-w-3xl">
              You publish a thoroughly researched article, yet no other page on your site links to it. An orphan page can still load directly by URL, but without internal links it is disconnected from visitors and search engine crawlers alike. Here is how to find and reconnect orphan pages.
            </p>

            <ArticleShareBar
              title="Orphan Pages in SEO: How to Find and Fix Pages With No Internal Links"
              url={ARTICLE_URL}
            />
          </header>

          {/* Hero Visual */}
          <ArticleFigure
            src="/blog/orphan-pages/hero.jpg"
            alt="Internal link graph comparing connected pages against an isolated orphan page with zero incoming internal links"
            caption="Comparing internal site crawl links against your XML sitemap reveals valuable pages that have become disconnected."
          />

          {/* Section 1 */}
          <section id="what-is-an-orphan-page" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              1. What Is an Orphan Page?
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              An orphan page is a webpage that has no internal links pointing to it from other pages on the same website. It may still be accessible directly, listed in an XML sitemap, or linked externally, which is why an orphan page is not necessarily an unindexed page. The core issue is that your own website provides no internal path to reach it.
            </p>
            <OrphanPageGraphDiagram />
          </section>

          {/* Section 2 */}
          <section id="why-orphan-pages-matter" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              2. Why Are Orphan Pages a Problem for SEO?
            </h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {[
                {
                  title: 'A. Harder for search engines to discover',
                  desc: 'Search engines commonly discover URLs by following links. An XML sitemap helps, but it does not replace a clear internal linking structure.',
                },
                {
                  title: 'B. Visitors may never find the content',
                  desc: 'Without contextual links between related guides, visitors have no obvious path to continue exploring helpful pages on your site.',
                },
                {
                  title: 'C. Important content becomes disconnected',
                  desc: 'Service pages should link to case studies, product pages to documentation, and blog articles to related guides.',
                },
                {
                  title: 'D. Less internal link support',
                  desc: 'Internal links provide context and help search engines understand page relevance. Useful, natural internal links support important pages.',
                },
              ].map((card) => (
                <div
                  key={card.title}
                  className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-1.5"
                >
                  <div className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
                    <Link2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    {card.title}
                  </div>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">{card.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Section 3 */}
          <section id="how-orphan-pages-happen" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              3. How Do Orphan Pages Happen?
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              Orphan pages often appear gradually during normal website updates rather than intentional mistakes:
            </p>
            <div className="overflow-x-auto rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-elevated)]">
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">Cause</th>
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">Example</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {CAUSES_ROWS.map((row) => (
                    <tr key={row.cause}>
                      <td className="py-3 px-4 font-medium text-[var(--text-primary)]">{row.cause}</td>
                      <td className="py-3 px-4 text-[var(--text-secondary)]">{row.example}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Section 4 */}
          <section id="how-to-find-orphan-pages" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              4. How to Find Orphan Pages on Your Website
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              Finding orphan pages requires comparing URLs discovered through a website crawl against URLs known from XML sitemaps, analytics, and Search Console.
            </p>
            <div className="space-y-3">
              {FINDING_STEPS.map((item) => (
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
          </section>

          {/* Section 5 */}
          <section id="how-to-fix-orphan-pages" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              5. How to Fix Orphan Pages
            </h2>
            <div className="space-y-3">
              {FIX_OPTIONS.map((item) => (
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

          {/* Section 6 */}
          <section id="orphan-vs-unindexed-pages" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              6. Orphan Pages vs. Unindexed Pages
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              These two issues are related, but one does not automatically cause the other. Always investigate the actual root cause before assuming internal linking is the only factor.
            </p>
            <div className="overflow-x-auto rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-elevated)]">
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">Orphan page</th>
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">Unindexed page</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {ORPHAN_VS_UNINDEXED.map((row) => (
                    <tr key={row.orphan}>
                      <td className="py-3 px-4 text-[var(--text-secondary)]">{row.orphan}</td>
                      <td className="py-3 px-4 text-[var(--text-secondary)]">{row.unindexed}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Section 7 */}
          <section id="prevent-orphan-pages" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              7. How to Prevent Orphan Pages in the Future
            </h2>
            <div className="grid sm:grid-cols-2 gap-3">
              <div className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2">
                <div className="text-sm font-semibold text-[var(--text-primary)]">Before publishing</div>
                <ul className="text-xs sm:text-sm text-[var(--text-secondary)] space-y-1.5 list-disc pl-4">
                  <li>Identify the category or section where the page belongs.</li>
                  <li>Find two or three relevant existing pages.</li>
                  <li>Add contextual internal links where they help readers.</li>
                  <li>Check that the page is reachable from an appropriate navigation path.</li>
                </ul>
              </div>
              <div className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2">
                <div className="text-sm font-semibold text-[var(--text-primary)]">After publishing</div>
                <ul className="text-xs sm:text-sm text-[var(--text-secondary)] space-y-1.5 list-disc pl-4">
                  <li>Confirm that the URL is accessible and internal links work.</li>
                  <li>Check whether the page appears in your XML sitemap when appropriate.</li>
                  <li>Include it in your next website crawl.</li>
                  <li>Review important pages periodically as part of your CMS workflow.</li>
                </ul>
              </div>
            </div>
          </section>

          {/* Section 8 */}
          <section id="orphan-page-audit-checklist" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              8. Orphan Page SEO Audit Checklist
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              Use this interactive checklist during your next website audit to locate and reconnect orphan pages.
            </p>
            <OrphanPageAuditChecklist />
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
              A website is more than a collection of individual URLs. Start with a crawl, compare your URL sources, review disconnected pages, and build useful internal links so valuable content never becomes invisible inside your own website.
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
                href="/blog/pdf-seo-guide"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                PDF SEO Guide
              </Link>
            </div>
          </section>

          <ArticleFooterNav
            prev={{
              href: '/blog/pdf-seo-guide',
              label: 'Previous Guide',
              title: 'PDF SEO: How to Make Your PDF Documents Discoverable in Google',
            }}
            next={{
              href: '/blog/http-status-codes-seo-guide',
              label: 'Next Guide',
              title: 'HTTP Status Codes and SEO: What 200, 301, 404 and 500 Really Mean',
            }}
          />
        </article>
      </GuideContainer>
    </PublicLayout>
  );
}

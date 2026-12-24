import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  Clock,
  ExternalLink,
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
import { IndexingTroubleshooter } from '@/components/blog/IndexingTroubleshooter';
import { GoogleIndexingChecklist } from '@/components/blog/GoogleIndexingChecklist';
import { CrawlIndexRankDiagram } from '@/components/blog/ArticleDiagrams';
import { SITE_URL, buildPageMetadata } from '@/lib/seo/siteConfig';
import { getArticleSchema, getBreadcrumbSchema, getFaqSchema } from '@/lib/seo/schema';

const ARTICLE_PATH = '/blog/why-google-not-indexing-pages';
const ARTICLE_URL = `${SITE_URL}${ARTICLE_PATH}`;
const OG_IMAGE_URL = `${SITE_URL}/og/why-google-not-indexing-pages-og.png`;
const META_TITLE = 'Why Is Google Not Indexing Your Pages? 12 Fixes (2027)';
const META_DESCRIPTION =
  'Discover 12 common reasons Google may not index your pages, how to diagnose Search Console statuses, and step-by-step fixes for crawling and indexing.';
const KEYWORDS = [
  'Why is Google not indexing my pages',
  'Crawled currently not indexed',
  'Discovered currently not indexed',
  'noindex SEO fix',
  'canonical tag SEO',
  'technical SEO indexing',
  'Google Search Console URL inspection',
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
    publishedTime: '2026-12-23T00:00:00.000Z',
    modifiedTime: '2026-12-23T00:00:00.000Z',
    authors: ['Affynk'],
    tags: KEYWORDS,
    images: [
      {
        url: OG_IMAGE_URL,
        width: 1200,
        height: 630,
        alt: 'Why Is Google Not Indexing Your Pages? 12 Common SEO Problems and Fixes',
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

const HTTP_STATUS_ROWS = [
  { code: '200', meaning: 'Successful response' },
  { code: '301', meaning: 'Permanent redirect' },
  { code: '302', meaning: 'Temporary redirect' },
  { code: '403', meaning: 'Forbidden' },
  { code: '404', meaning: 'Not found' },
  { code: '410', meaning: 'Gone' },
  { code: '500', meaning: 'Internal server error' },
  { code: '503', meaning: 'Service unavailable' },
];

const TROUBLESHOOT_TABLE = [
  { observe: 'URL is unknown to Google', investigate: 'Internal links and sitemap' },
  { observe: 'Crawled - currently not indexed', investigate: 'Content quality and duplication' },
  { observe: 'Discovered - currently not indexed', investigate: 'Crawl prioritization and site structure' },
  { observe: 'Excluded by noindex', investigate: 'Robots meta tag or HTTP header' },
  { observe: 'Blocked by robots.txt', investigate: 'Robots.txt rules' },
  { observe: 'Duplicate without user-selected canonical', investigate: 'Duplicate URLs and canonicalization' },
  { observe: 'Server error (5xx)', investigate: 'Hosting and server reliability' },
  { observe: 'Soft 404', investigate: 'Page content and HTTP status' },
];

const ARCHITECTURE_PILLARS = [
  { title: 'Clear URL structure', desc: 'Use readable, descriptive URLs.' },
  { title: 'Logical internal linking', desc: 'Make important pages accessible through relevant navigation and contextual links.' },
  { title: 'Accurate metadata', desc: 'Give every important page an appropriate title and description.' },
  { title: 'Consistent canonical URLs', desc: 'Avoid unnecessary URL duplication.' },
  { title: 'Clean XML sitemaps', desc: 'Include only URLs intended to be indexed.' },
  { title: 'Accessible page content', desc: 'Make important content available to search engines without interaction requirements.' },
  { title: 'Correct HTTP responses', desc: 'Every URL should return an appropriate status code.' },
];

const FAQS: FaqItem[] = [
  {
    q: 'How long does Google take to index a page?',
    a: 'There is no fixed timeframe. It can take days or longer, and Google does not guarantee that every page will be indexed.',
  },
  {
    q: 'Does submitting a sitemap guarantee indexing?',
    a: 'No. Sitemaps help Google discover URLs but do not guarantee crawling or indexing.',
  },
  {
    q: 'Why are my pages discovered but not indexed?',
    a: 'Google knows the URLs exist but has not necessarily crawled or prioritized them yet. This can relate to crawl prioritization, website architecture, internal linking, or content quality.',
  },
  {
    q: 'Can duplicate content prevent indexing?',
    a: 'Duplicate content can influence which URL Google selects as canonical. It does not automatically mean every duplicate page is penalized, though non-canonical variants are typically omitted from results.',
  },
  {
    q: 'Does noindex affect SEO?',
    a: 'A noindex directive prevents a compliant search engine from indexing that page when successfully processed. Use it carefully on pages that should remain out of search results.',
  },
  {
    q: 'Can JavaScript websites get indexed?',
    a: 'Yes. Google can render JavaScript, but implementation and rendering problems can affect the availability of page content.',
  },
  {
    q: 'Should I request indexing for every new article?',
    a: 'You can request indexing for important new or updated pages, but repeatedly requesting the same URL is unnecessary. Focus on accessibility, internal links, and content quality.',
  },
];

const TOC_ITEMS = [
  { id: 'crawling-indexing-ranking', label: 'Crawling, Indexing & Ranking' },
  { id: 'how-to-check', label: 'How to Check Indexing' },
  { id: 'twelve-reasons', label: '12 Reasons Pages Aren’t Indexed' },
  { id: 'interactive-troubleshooter', label: 'Interactive Troubleshooter' },
  { id: 'indexable-architecture', label: 'Indexable Architecture' },
  { id: 'checklist', label: 'Indexing Audit Checklist' },
  { id: 'how-overlayseo-helps', label: 'How OverlaySEO Helps' },
  { id: 'faq', label: 'Frequently Asked Questions' },
];

export default function WhyGoogleNotIndexingPagesPage() {
  const schemas = [
    {
      ...getArticleSchema({
        headline: 'Why Is Google Not Indexing Your Pages? 12 Common SEO Problems and Fixes',
        description: META_DESCRIPTION,
        path: ARTICLE_PATH,
        datePublished: '2026-12-23T00:00:00.000Z',
        dateModified: '2026-12-23T00:00:00.000Z',
        keywords: KEYWORDS,
      }),
      image: OG_IMAGE_URL,
      articleSection: 'Technical SEO & Indexing',
    },
    getBreadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Blog', path: '/blog' },
      { name: 'Google Indexing Fixes', path: ARTICLE_PATH },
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
            { label: 'Google Indexing Fixes' },
          ]}
        />

        <article className="space-y-12 max-w-4xl">
          {/* Header */}
          <header className="space-y-5 pb-8 border-b border-[var(--border-hairline)]">
            <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] font-medium text-[var(--text-secondary)]">
                <Search className="w-3.5 h-3.5 text-amber-500" />
                Indexing Diagnostics
              </span>
              <span className="inline-flex items-center gap-1">
                <UserCheck className="w-3.5 h-3.5" />
                Affynk Editorial Team
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                Published Dec 23, 2026
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                12 min read
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-[var(--text-primary)] leading-[1.15]">
              Why Is Google Not Indexing Your Pages? 12 Common SEO Problems and Fixes
            </h1>

            <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
              {META_DESCRIPTION}
            </p>

            <ArticleShareBar url={ARTICLE_URL} title={META_TITLE} />

            <ArticleFigure
              src="/blog/google-indexing/hero.jpg"
              alt="Editorial illustration showing the three stages of search visibility: Crawling, Indexing Gate, and Ranking"
              caption="A published URL must pass through discovery, crawling, and indexing evaluation before it can appear in Google Search."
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
              You publish a new blog post, submit your sitemap, and wait for Google to discover your content. Days pass, then weeks, and searching for your page on Google returns nothing. A page can be live, accessible, and well-designed without appearing in search results because crawling, indexing, and ranking are three separate processes.
            </p>
            <p>
              In this guide, we&apos;ll explore 12 common reasons Google may not index your pages, how to diagnose each issue in Search Console, and what you can do to fix it.
            </p>
          </section>

          {/* Crawling, Indexing & Ranking */}
          <section id="crawling-indexing-ranking" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              First, Understand Crawling, Indexing and Ranking
            </h2>
            <CrawlIndexRankDiagram />
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              A page can be crawled without being indexed, and indexed without ranking prominently. Submitting a URL does not guarantee any of these outcomes.
            </p>
          </section>

          {/* How to Check */}
          <section id="how-to-check" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              How to Check Whether Google Has Indexed Your Page
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2.5">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">
                  Method 1: Google Search Console
                </h3>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  Open{' '}
                  <a
                    href="https://search.google.com/search-console/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-500 hover:underline inline-flex items-center gap-1"
                  >
                    Google Search Console
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  , select your property, and open URL Inspection to check whether the URL is on Google, whether indexing is allowed, the last crawl date, fetch status, selected canonical URL, and any reported issues. You can also use Test Live URL to verify current accessibility.
                </p>
              </div>
              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2.5">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">
                  Method 2: Google search operators
                </h3>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  Searching <code className="text-xs px-1.5 py-0.5 rounded bg-[var(--bg-canvas)] border border-[var(--border-hairline)]">site:example.com/your-page</code> can help spot whether Google has indexed a URL. However, <code className="text-xs">site:</code> queries are not exhaustive diagnostics; Search Console is the authoritative source for your own site.
                </p>
              </div>
            </div>
          </section>

          {/* 12 Reasons */}
          <section id="twelve-reasons" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-500">
              <AlertTriangle className="w-4 h-4" />
              Diagnostics &amp; Fixes
            </div>
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              12 Reasons Google May Not Index Your Pages
            </h2>

            <div className="space-y-4">
              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">1. Your page contains a noindex directive</h3>
                <p className="text-sm text-[var(--text-secondary)]">
                  Pages containing <code className="text-xs px-1 py-0.5 rounded bg-[var(--bg-canvas)] border border-[var(--border-hairline)]">&lt;meta name=&quot;robots&quot; content=&quot;noindex&quot;&gt;</code> or an <code className="text-xs">X-Robots-Tag: noindex</code> header tell compliant crawlers not to index them.
                </p>
                <p className="text-sm text-[var(--text-secondary)]">
                  <strong className="text-emerald-500">How to fix it:</strong> Inspect HTML and HTTP headers, remove unintended <code className="text-xs">noindex</code> directives, and do not block the URL in <code className="text-xs">robots.txt</code> (Google must crawl the page to see that <code className="text-xs">noindex</code> was removed).
                </p>
              </div>

              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">2. Your robots.txt blocks crawling</h3>
                <p className="text-sm text-[var(--text-secondary)]">
                  A rule such as <code className="text-xs px-1 py-0.5 rounded bg-[var(--bg-canvas)] border border-[var(--border-hairline)]">User-agent: * Disallow: /blog/</code> prevents compliant crawlers from fetching those paths.
                </p>
                <p className="text-sm text-[var(--text-secondary)]">
                  <strong className="text-emerald-500">How to fix it:</strong> Review your <code className="text-xs">/robots.txt</code> file and ensure important public content is not accidentally disallowed.
                </p>
              </div>

              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">3. Your website has poor internal linking</h3>
                <p className="text-sm text-[var(--text-secondary)]">
                  Orphaned landing pages, new blog articles omitted from category pages, or deeply nested URLs are harder for crawlers to discover.
                </p>
                <p className="text-sm text-[var(--text-secondary)]">
                  <strong className="text-emerald-500">How to fix it:</strong> Add relevant contextual links from existing indexed pages and include key routes in navigation and category hubs.
                </p>
              </div>

              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">4. Your sitemap is missing important URLs</h3>
                <p className="text-sm text-[var(--text-secondary)]">
                  If newly published URLs are missing from <code className="text-xs">/sitemap.xml</code>, or the sitemap lists redirected, non-canonical, or noindex URLs, discovery slows down.
                </p>
                <p className="text-sm text-[var(--text-secondary)]">
                  <strong className="text-emerald-500">How to fix it:</strong> Generate your sitemap automatically from published, canonical, indexable URLs and submit it in Search Console.
                </p>
              </div>

              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">5. Your content is thin or offers little original value</h3>
                <p className="text-sm text-[var(--text-secondary)]">
                  Google is not obligated to index every page. Extremely short, repetitive, or doorway-style keyword-variation pages may be skipped.
                </p>
                <p className="text-sm text-[var(--text-secondary)]">
                  <strong className="text-emerald-500">How to fix it:</strong> Add original examples, practical explanations, and genuine answers to user questions rather than padding word count.
                </p>
              </div>

              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">6. Your pages contain duplicate content</h3>
                <p className="text-sm text-[var(--text-secondary)]">
                  Query parameters such as <code className="text-xs">?ref=homepage</code> or <code className="text-xs">?source=social</code> can expose identical content across multiple URLs.
                </p>
                <p className="text-sm text-[var(--text-secondary)]">
                  <strong className="text-emerald-500">How to fix it:</strong> Use consistent canonical URLs, avoid generating unnecessary URL variations, and redirect permanently moved pages.
                </p>
              </div>

              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">7. Your canonical tag points somewhere else</h3>
                <p className="text-sm text-[var(--text-secondary)]">
                  If a blog article accidentally outputs <code className="text-xs">&lt;link rel=&quot;canonical&quot; href=&quot;https://example.com/&quot; /&gt;</code> pointing to the homepage, Google may index the homepage instead.
                </p>
                <p className="text-sm text-[var(--text-secondary)]">
                  <strong className="text-emerald-500">How to fix it:</strong> Audit dynamic routing and shared metadata components so every indexable page declares its own preferred canonical URL.
                </p>
              </div>

              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">8. Your JavaScript content is not rendering correctly</h3>
                <p className="text-sm text-[var(--text-secondary)]">
                  If headings, links, or metadata depend entirely on client-side execution and rendering fails, crawlers may see an empty shell. Read our{' '}
                  <Link href="/blog/javascript-seo" className="text-emerald-500 hover:underline font-medium">
                    JavaScript SEO guide
                  </Link>{' '}
                  for full SSR/SSG fixes.
                </p>
              </div>

              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-3">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">9. Your website returns incorrect HTTP status codes</h3>
                <p className="text-sm text-[var(--text-secondary)]">
                  A soft 404 happens when an error or empty page returns HTTP 200 instead of 404.
                </p>
                <div className="overflow-x-auto rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-[var(--border-hairline)]">
                        <th className="py-2 px-3 font-semibold text-[var(--text-primary)]">Status</th>
                        <th className="py-2 px-3 font-semibold text-[var(--text-primary)]">Meaning</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-hairline)]">
                      {HTTP_STATUS_ROWS.map((r) => (
                        <tr key={r.code}>
                          <td className="py-2 px-3 font-mono font-semibold text-[var(--text-primary)]">{r.code}</td>
                          <td className="py-2 px-3 text-[var(--text-secondary)]">{r.meaning}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">10. Your website has too many low-value URLs</h3>
                <p className="text-sm text-[var(--text-secondary)]">
                  Unbounded search filters, tracking parameters, calendar archives, and duplicate tag combinations waste crawl budget.
                </p>
                <p className="text-sm text-[var(--text-secondary)]">
                  <strong className="text-emerald-500">How to fix it:</strong> Prune unnecessary URL generation, keep low-value URLs out of your XML sitemap, and canonicalize cleanly.
                </p>
              </div>

              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">11. Your website has poor server reliability</h3>
                <p className="text-sm text-[var(--text-secondary)]">
                  Repeated 5xx errors, slow responses, or aggressive rate limiting reduce crawl efficiency. Monitor uptime, inspect server logs, and fix recurring 5xx responses.
                </p>
              </div>

              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">12. Google has not discovered or processed the page yet</h3>
                <p className="text-sm text-[var(--text-secondary)]">
                  New domains and freshly published pages can take time. Add internal links, include the URL in your sitemap, and request indexing once via Search Console rather than repeatedly resubmitting.
                </p>
              </div>
            </div>
          </section>

          {/* Interactive Troubleshooter */}
          <section id="interactive-troubleshooter" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              Interactive Troubleshooting: Find Your Likely Indexing Problem
            </h2>
            <IndexingTroubleshooter />

            <div className="overflow-x-auto rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">What you observe</th>
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">What to investigate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {TROUBLESHOOT_TABLE.map((row) => (
                    <tr key={row.observe}>
                      <td className="py-3 px-4 font-medium text-[var(--text-primary)]">{row.observe}</td>
                      <td className="py-3 px-4 text-[var(--text-secondary)]">{row.investigate}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Indexable Architecture */}
          <section id="indexable-architecture" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              How to Create an Indexable Website Architecture
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {ARCHITECTURE_PILLARS.map((p) => (
                <div
                  key={p.title}
                  className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-1"
                >
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">{p.title}</h3>
                  <p className="text-sm text-[var(--text-secondary)]">{p.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Checklist */}
          <section id="checklist" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              A Practical Google Indexing Audit Checklist
            </h2>
            <GoogleIndexingChecklist />
          </section>

          {/* How OverlaySEO Helps */}
          <section id="how-overlayseo-helps" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              How OverlaySEO Helps Identify Indexing and SEO Issues
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Managing a growing website means dealing with hundreds of URLs, multiple page templates, and constantly changing content.{' '}
              <Link href="/" className="text-emerald-500 hover:underline font-medium">
                OverlaySEO
              </Link>{' '}
              brings website analysis and optimization workflows together so you can inspect page structure, metadata, canonicals, content quality, and technical opportunities inside{' '}
              <Link href="/dashboard/tool" className="text-emerald-500 hover:underline font-medium">
                Visual Studio
              </Link>{' '}
              as one connected system.
            </p>
          </section>

          {/* FAQ */}
          <section id="faq" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              Frequently Asked Questions
            </h2>
            <ArticleFaqSection faqs={FAQS} />
          </section>

          {/* Final Takeaway & CTA */}
          <section className="p-6 sm:p-8 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-4">
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              Final takeaway
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed max-w-2xl">
              Getting a page published is only one part of SEO. Your website must also make that page discoverable, accessible, understandable, and worth including in search results. Start with the technical fundamentals, investigate indexing reports, and fix the actual root cause.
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
                href="/blog/core-web-vitals-explained"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                Core Web Vitals Guide
              </Link>
            </div>
          </section>

          <ArticleFooterNav
            prev={{
              href: '/blog/core-web-vitals-explained',
              label: 'Previous Guide',
              title: 'Core Web Vitals Explained: How Website Speed and User Experience Affect SEO',
            }}
            next={{
              href: '/blog/keyword-cannibalization',
              label: 'Next Guide',
              title: 'Keyword Cannibalization: Why Your Own Website Pages Are Competing Against Each Other',
            }}
          />
        </article>
      </GuideContainer>
    </PublicLayout>
  );
}

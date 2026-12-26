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
  Link2Off,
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
import { BrokenLinksChecklist } from '@/components/blog/BrokenLinksChecklist';
import { BrokenLinkRepairDiagram } from '@/components/blog/ArticleDiagrams';
import { SITE_URL, buildPageMetadata } from '@/lib/seo/siteConfig';
import { getArticleSchema, getBreadcrumbSchema, getFaqSchema } from '@/lib/seo/schema';

const ARTICLE_PATH = '/blog/broken-internal-links-seo-guide';
const ARTICLE_URL = `${SITE_URL}${ARTICLE_PATH}`;
const OG_IMAGE_URL = `${SITE_URL}/og/broken-internal-links-seo-guide-og.png`;
const META_TITLE = 'Broken Internal Links: How to Find and Fix Them';
const META_DESCRIPTION =
  'Learn how to find broken internal links, fix 404 errors, manage redirects, improve website navigation, and strengthen your internal linking strategy.';
const KEYWORDS = [
  'broken internal links',
  'internal link checker',
  'fix broken links',
  '404 errors SEO',
  'website link audit',
  'internal linking strategy',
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
    tags: ['Internal Linking', 'Broken Links', '404 Errors', 'Technical SEO', 'Website Audit'],
    images: [
      {
        url: OG_IMAGE_URL,
        width: 1200,
        height: 630,
        alt: 'Broken Internal Links: How to Find and Fix Them for Better SEO',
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

const CAUSES = [
  { title: '1. Renamed URLs without updating links', desc: 'Changing a blog slug or product route while old <a href> references remain in navigation, sidebars, or articles.' },
  { title: '2. Deleted pages with active internal links', desc: 'Removing discontinued pages or old campaigns without cleaning up links pointing to them.' },
  { title: '3. Typos in href attributes', desc: 'Small spelling mistakes, missing slashes, or stray characters in manually written markdown or HTML.' },
  { title: '4. Trailing slash or case mismatches', desc: 'Linking to uppercase or inconsistent path variants when your server routes case-sensitively.' },
  { title: '5. Broken staging or relative links', desc: 'Relative paths such as href="pricing" instead of href="/pricing" resolving differently on nested routes.' },
];

const FIND_METHODS = [
  {
    num: '1',
    title: 'Google Search Console',
    desc: 'Check the Pages indexing report for Not found (404) and Soft 404 entries, then inspect which internal pages link to those URLs.',
  },
  {
    num: '2',
    title: 'Automated site crawlers',
    desc: 'Run a full crawl across your domain to list every internal link returning 4xx or 5xx status codes along with the exact source page and anchor text.',
  },
  {
    num: '3',
    title: 'Server & deployment logs',
    desc: 'Review 404 access logs with Referer headers to spot broken internal paths visitors actually click in production.',
  },
  {
    num: '4',
    title: 'Build-time & CI link checks',
    desc: 'Validate internal <Link href> routes during builds or PR checks before broken paths ship to production.',
  },
];

const FIX_OPTIONS = [
  {
    scenario: 'Destination moved to a new URL',
    fix: 'Update the internal <a href> directly to the new canonical URL AND add a 301 redirect from the old URL for external links.',
  },
  {
    scenario: 'Typo or malformed relative href',
    fix: 'Fix the spelling or use a root-relative path (/blog/...) so it resolves consistently from every page.',
  },
  {
    scenario: 'Page permanently deleted with a relevant replacement',
    fix: 'Point internal links to the replacement resource and configure a 301 redirect from the retired URL.',
  },
  {
    scenario: 'Page permanently deleted with no replacement',
    fix: 'Remove the broken internal link from navigation and articles, and let the old URL return 404 or 410.',
  },
];

const FAQS: FaqItem[] = [
  {
    q: 'Do broken internal links hurt SEO?',
    a: 'A single broken link rarely causes a site-wide ranking drop, but widespread 404 internal links hurt user experience, interrupt crawling paths, and weaken your internal link structure.',
  },
  {
    q: 'Should I fix internal links directly or just add a 301 redirect?',
    a: 'Do both when a URL has moved: update the internal <a href> directly to the final canonical URL to avoid redirect hops, and keep a 301 redirect on the old URL for external backlinks and bookmarks.',
  },
  {
    q: 'Is it okay to redirect all 404 pages to the homepage?',
    a: 'No. Redirecting unrelated 404 URLs to the homepage confuses users and can be treated as a soft 404 by search engines. Only redirect when a genuinely relevant replacement exists.',
  },
  {
    q: 'How often should I check for broken internal links?',
    a: 'Audit internal links after URL migrations, site redesigns, or content cleanups, and run periodic automated crawls on a monthly or quarterly schedule.',
  },
  {
    q: 'What is the difference between 404 and 410 for deleted pages?',
    a: '404 means the page was not found, while 410 signals that the page was intentionally and permanently removed. Both tell crawlers the URL should not remain indexed.',
  },
  {
    q: 'Can broken internal links affect AI search crawlers?',
    a: 'Yes. AI retrieval bots follow internal links to discover supporting pages and documentation. Broken paths prevent them from reaching updated resources.',
  },
];

const TOC_ITEMS = [
  { id: 'what-are-broken-links', label: '1. What Are Broken Internal Links?' },
  { id: 'why-they-matter', label: '2. Why They Matter for SEO' },
  { id: 'common-causes', label: '3. Common Causes' },
  { id: 'how-to-find', label: '4. How to Find Broken Links' },
  { id: 'how-to-fix', label: '5. How to Fix Them Properly' },
  { id: 'checklist', label: '6. Audit Checklist' },
  { id: 'how-overlayseo-helps', label: '7. How OverlaySEO Helps' },
  { id: 'faq', label: 'Frequently Asked Questions' },
];

export default function BrokenInternalLinksSeoGuidePage() {
  const schemas = [
    {
      ...getArticleSchema({
        headline: 'Broken Internal Links: How to Find and Fix Them for Better SEO',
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
      { name: 'Broken Internal Links', path: ARTICLE_PATH },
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
            { label: 'Broken Internal Links' },
          ]}
        />

        <article className="space-y-12 max-w-4xl">
          {/* Header */}
          <header className="space-y-5 pb-8 border-b border-[var(--border-hairline)]">
            <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] font-medium text-[var(--text-secondary)]">
                <Link2Off className="w-3.5 h-3.5 text-rose-500" />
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
              Broken Internal Links: How to Find and Fix Them for Better SEO
            </h1>

            <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
              {META_DESCRIPTION}
            </p>

            <ArticleShareBar url={ARTICLE_URL} title={META_TITLE} />

            <ArticleFigure
              src="/blog/broken-links/hero.jpg"
              alt="Editorial illustration showing a broken 404 internal link path being repaired to a direct HTTP 200 destination"
              caption="Fixing broken internal links restores clean crawling paths and prevents visitors from hitting dead-end 404 pages."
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
              Imagine publishing a detailed blog article, linking it from your homepage, adding it to your navigation, and sharing it across your website. A few months later, you change its URL while the old links stay everywhere. Visitors click them and land on a 404 page, and search engines hit the same broken paths.
            </p>
            <p>
              Broken internal links are one of those technical SEO problems that often go unnoticed until they start affecting user experience and crawlability. Let&apos;s understand what they are, why they matter, and how to fix them properly.
            </p>
          </section>

          {/* 1. What Are Broken Internal Links */}
          <section id="what-are-broken-links" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              1. What Are Broken Internal Links?
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              An internal link connects one page of your website to another page on the same domain, such as:
            </p>
            <pre className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-xs sm:text-sm font-mono text-[var(--text-secondary)] overflow-x-auto">
{`<a href="/blog/seo-basics">Learn SEO basics</a>`}
            </pre>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              A broken internal link points to a destination on your own site that cannot be accessed successfully, typically returning a <code className="text-xs px-1.5 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-hairline)]">404 Not Found</code> or <code className="text-xs px-1.5 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-hairline)]">5xx</code> server error.
            </p>
          </section>

          {/* 2. Why They Matter */}
          <section id="why-they-matter" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              2. Why Broken Internal Links Matter for SEO
            </h2>
            <div className="grid sm:grid-cols-3 gap-4">
              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">A. Poor user experience</h3>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  Visitors expect links to work. Landing on a 404 interrupts the journey and increases bounce rates.
                </p>
              </div>
              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">B. Interrupted crawling paths</h3>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  Crawlers discover URLs by following links. Broken paths prevent bots from reaching updated pages, especially when few other links exist.
                </p>
              </div>
              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">C. Weaker website structure</h3>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  Internal links communicate hierarchy between your homepage, topic hubs, and subtopic guides. Broken links fragment that structure.
                </p>
              </div>
            </div>
            <pre className="p-4 sm:p-5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-xs sm:text-sm font-mono text-[var(--text-secondary)] overflow-x-auto leading-relaxed">
{`Homepage
   └── SEO Guides
          ├── Technical SEO
          ├── JavaScript SEO
          └── Broken Internal Links`}
            </pre>
          </section>

          {/* 3. Common Causes */}
          <section id="common-causes" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-500">
              <AlertTriangle className="w-4 h-4" />
              Root Causes
            </div>
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              3. Common Causes of Broken Internal Links
            </h2>
            <div className="space-y-3">
              {CAUSES.map((c) => (
                <div
                  key={c.title}
                  className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-1"
                >
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">{c.title}</h3>
                  <p className="text-sm text-[var(--text-secondary)]">{c.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* 4. How to Find */}
          <section id="how-to-find" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              4. How to Find Broken Internal Links
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {FIND_METHODS.map((m) => (
                <div
                  key={m.num}
                  className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-1.5"
                >
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                    {m.num}. {m.title}
                  </h3>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{m.desc}</p>
                </div>
              ))}
            </div>
            <p className="text-sm text-[var(--text-secondary)]">
              You can inspect 404 indexing reports directly inside{' '}
              <a
                href="https://search.google.com/search-console/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-500 hover:underline inline-flex items-center gap-1"
              >
                Google Search Console
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              , and review our{' '}
              <Link href="/blog/why-google-not-indexing-pages" className="text-emerald-500 hover:underline font-medium">
                Google indexing troubleshooting guide
              </Link>{' '}
              for broader status diagnostics.
            </p>
          </section>

          {/* 5. How to Fix */}
          <section id="how-to-fix" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              5. How to Fix Broken Internal Links Properly
            </h2>
            <BrokenLinkRepairDiagram />

            <div className="overflow-x-auto rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
                    <th className="py-3.5 px-4 font-semibold text-[var(--text-primary)]">Scenario</th>
                    <th className="py-3.5 px-4 font-semibold text-[var(--text-primary)]">Recommended fix</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {FIX_OPTIONS.map((row) => (
                    <tr key={row.scenario}>
                      <td className="py-3 px-4 font-medium text-[var(--text-primary)]">{row.scenario}</td>
                      <td className="py-3 px-4 text-[var(--text-secondary)]">{row.fix}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* 6. Checklist */}
          <section id="checklist" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              6. Broken Internal Links Audit Checklist
            </h2>
            <BrokenLinksChecklist />
          </section>

          {/* 7. How OverlaySEO Helps */}
          <section id="how-overlayseo-helps" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              7. How OverlaySEO Helps Strengthen Internal Linking
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Checking every internal link manually across a growing website quickly becomes impractical.{' '}
              <Link href="/" className="text-emerald-500 hover:underline font-medium">
                OverlaySEO
              </Link>{' '}
              helps you inspect live pages, verify internal link targets, check HTTP status codes, and review{' '}
              <Link href="/blog/robots-txt-vs-xml-sitemap" className="text-emerald-500 hover:underline font-medium">
                robots.txt and XML sitemap
              </Link>{' '}
              consistency inside{' '}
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
              Final takeaway
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed max-w-2xl">
              Healthy internal links keep visitors engaged, guide search crawlers cleanly through your topic clusters, and prevent link equity from landing on 404 pages. Audit your links regularly and update source hrefs directly whenever URLs change.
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
                href="/blog/robots-txt-vs-xml-sitemap"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                Robots.txt vs XML Sitemap
              </Link>
            </div>
          </section>

          <ArticleFooterNav
            prev={{
              href: '/blog/robots-txt-vs-xml-sitemap',
              label: 'Previous Guide',
              title: "Robots.txt vs XML Sitemap: What's the Difference and How to Use Both for SEO?",
            }}
            next={{
              href: '/blog/canonical-tags-seo-guide',
              label: 'Next Guide',
              title: 'Canonical Tags Explained: How to Fix Duplicate Content and Choose the Right URL',
            }}
          />
        </article>
      </GuideContainer>
    </PublicLayout>
  );
}

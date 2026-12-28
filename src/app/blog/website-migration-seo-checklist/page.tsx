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
  MoveRight,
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
import { WebsiteMigrationChecklist } from '@/components/blog/WebsiteMigrationChecklist';
import { MigrationPipelineDiagram } from '@/components/blog/ArticleDiagrams';
import { SITE_URL, buildPageMetadata } from '@/lib/seo/siteConfig';
import { getArticleSchema, getBreadcrumbSchema, getFaqSchema } from '@/lib/seo/schema';

const ARTICLE_PATH = '/blog/website-migration-seo-checklist';
const ARTICLE_URL = `${SITE_URL}${ARTICLE_PATH}`;
const OG_IMAGE_URL = `${SITE_URL}/og/website-migration-seo-checklist-og.png`;
const META_TITLE = 'Website Migration SEO Checklist: Avoid Traffic Loss';
const META_DESCRIPTION =
  'Planning a website migration? Follow this SEO checklist for redirects, URLs, canonical tags, sitemaps, indexing, and Google Search Console.';
const KEYWORDS = [
  'website migration SEO',
  'SEO website migration checklist',
  'website redesign SEO',
  'domain migration SEO',
  'website URL migration',
  'preserve Google rankings',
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
    tags: ['Website Migration', 'Technical SEO', 'SEO Checklist', 'Redirects', 'Google Search Console'],
    images: [
      {
        url: OG_IMAGE_URL,
        width: 1200,
        height: 630,
        alt: 'Website Migration SEO Checklist: How to Change Your Website Without Losing Rankings',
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

const MIGRATION_PROBLEMS = [
  { problem: 'Missing redirects', consequence: 'Old URLs lead to 404 errors' },
  { problem: 'Changed URL structure', consequence: 'Previously indexed URLs become unavailable' },
  { problem: 'Missing metadata', consequence: 'Important page context is lost' },
  { problem: 'Incorrect canonical tags', consequence: 'Search engines receive conflicting URL signals' },
  { problem: 'Blocked crawling', consequence: 'Important pages become difficult to access' },
  { problem: 'Missing content', consequence: 'Pages lose useful information' },
  { problem: 'Broken internal links', consequence: 'Visitors and crawlers encounter dead ends' },
  { problem: 'Incorrect sitemap', consequence: 'Search engines discover outdated URLs' },
];

const URL_MAPPING_ROWS = [
  { oldUrl: '/services', newUrl: '/solutions', action: '301 redirect' },
  { oldUrl: '/about-us', newUrl: '/about', action: '301 redirect' },
  { oldUrl: '/blog/seo-tips', newUrl: '/blog/seo-guide', action: '301 redirect' },
  { oldUrl: '/contact', newUrl: '/contact', action: 'Preserve URL' },
  { oldUrl: '/old-product', newUrl: 'No replacement', action: 'Return appropriate 404/410' },
];

const FAQS: FaqItem[] = [
  {
    q: 'Will changing my website design affect SEO?',
    a: 'It can. A redesign that changes content, URLs, internal links, metadata, or technical implementation can affect organic visibility. Preserving important SEO signals reduces unnecessary risk.',
  },
  {
    q: 'How long does Google take to process a website migration?',
    a: 'There is no fixed timeline. It depends on the size of the website, crawl frequency, URL changes, and how quickly search engines process redirects and other signals.',
  },
  {
    q: 'Should I redirect every old URL?',
    a: 'Every important old URL should have a deliberate outcome. Use relevant redirects when an equivalent replacement exists. Permanently removed pages without replacements can return appropriate 404 or 410 responses.',
  },
  {
    q: 'Should I submit a new sitemap after migration?',
    a: 'Yes. Submit an updated sitemap containing the new canonical URLs through Google Search Console.',
  },
  {
    q: 'Can I change my domain without losing rankings?',
    a: 'Domain changes carry risk, but careful URL mapping, redirects, consistent canonical signals, and monitoring can help preserve search visibility.',
  },
  {
    q: 'Should I keep the old domain after migration?',
    a: 'Generally, keep control of the old domain and maintain redirects for an extended period so visitors and search engines reach the new URLs.',
  },
  {
    q: 'What should I monitor after a migration?',
    a: 'Track organic clicks, impressions, indexing status, crawl errors, redirects, canonical selection, and conversions in Google Search Console and analytics.',
  },
];

const TOC_ITEMS = [
  { id: 'what-is-migration', label: '1. What Is a Website Migration?' },
  { id: 'why-migrations-hurt', label: '2. Why Migrations Can Hurt SEO' },
  { id: 'seo-baseline', label: '3. Build Your SEO Baseline' },
  { id: 'url-mapping', label: '4. URL Mapping Spreadsheet' },
  { id: 'implement-redirects', label: '5. Implement Redirects Correctly' },
  { id: 'technical-review', label: '6. Pre-Launch Technical Review' },
  { id: 'website-redesigns', label: '7. Be Careful With Redesigns' },
  { id: 'launch-checklist', label: '8. Launch-Day SEO Checklist' },
  { id: 'post-launch-monitoring', label: '9. Post-Launch Monitoring' },
  { id: 'how-overlayseo-helps', label: '10. How OverlaySEO Helps' },
  { id: 'faq', label: 'Frequently Asked Questions' },
];

export default function WebsiteMigrationSeoChecklistPage() {
  const schemas = [
    {
      ...getArticleSchema({
        headline: 'Website Migration SEO Checklist: How to Change Your Website Without Losing Rankings',
        description: META_DESCRIPTION,
        path: ARTICLE_PATH,
        datePublished: '2026-12-28T00:00:00.000Z',
        dateModified: '2026-12-28T00:00:00.000Z',
        keywords: KEYWORDS,
      }),
      image: OG_IMAGE_URL,
      articleSection: 'Technical SEO',
    },
    getBreadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Blog', path: '/blog' },
      { name: 'Website Migration SEO', path: ARTICLE_PATH },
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
            { label: 'Website Migration SEO' },
          ]}
        />

        <article className="space-y-12 max-w-4xl">
          {/* Header */}
          <header className="space-y-5 pb-8 border-b border-[var(--border-hairline)]">
            <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] font-medium text-[var(--text-secondary)]">
                <MoveRight className="w-3.5 h-3.5 text-emerald-500" />
                Technical SEO
              </span>
              <span className="inline-flex items-center gap-1">
                <UserCheck className="w-3.5 h-3.5" />
                Affynk Editorial Team
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                Published Dec 28, 2026
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                12 min read
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-[var(--text-primary)] leading-[1.15]">
              Website Migration SEO Checklist: How to Change Your Website Without Losing Rankings
            </h1>

            <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
              {META_DESCRIPTION}
            </p>

            <ArticleShareBar url={ARTICLE_URL} title={META_TITLE} />

            <ArticleFigure
              src="/blog/website-migration/hero.jpg"
              alt="Editorial illustration showing legacy website URLs transitioning cleanly through 301 redirect mapping and technical QA to production"
              caption="A structured migration preserves URL equity, metadata, canonicals, and internal links across redesigns and platform changes."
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
              A website redesign can make your business look better, improve performance, and create a stronger user experience. Yet launching a new site without SEO planning can disrupt years of progress if pages disappear, URLs change, redirects break, or important metadata gets dropped.
            </p>
            <p>
              Website migration is not just a development project; it is an SEO project too. Below is how to plan, execute, and monitor a migration without unnecessarily sacrificing search visibility.
            </p>
          </section>

          {/* 1. What Is a Website Migration */}
          <section id="what-is-migration" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              1. What Is a Website Migration?
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              A website migration is any significant change that can affect a site&apos;s URLs, structure, technology, content, or search visibility, including domain moves, HTTP-to-HTTPS upgrades, framework migrations (such as WordPress to Next.js), redesigns, URL restructures, hosting moves, or domain consolidations.
            </p>
          </section>

          {/* 2. Why Migrations Hurt */}
          <section id="why-migrations-hurt" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-500">
              <AlertTriangle className="w-4 h-4" />
              Common Risks
            </div>
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              2. Why Website Migrations Can Hurt SEO
            </h2>
            <div className="overflow-x-auto rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">Problem</th>
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">Potential consequence</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {MIGRATION_PROBLEMS.map((r) => (
                    <tr key={r.problem}>
                      <td className="py-3 px-4 font-medium text-[var(--text-primary)]">{r.problem}</td>
                      <td className="py-3 px-4 text-[var(--text-secondary)]">{r.consequence}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* 3. SEO Baseline */}
          <section id="seo-baseline" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              3. Before Migration: Build Your SEO Baseline
            </h2>
            <MigrationPipelineDiagram />
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-1.5">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">Step 1: Export your important URLs</h3>
                <p className="text-sm text-[var(--text-secondary)]">Crawl and export your homepage, landing pages, product/service pages, blog posts, categories, and high-converting routes.</p>
              </div>
              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-1.5">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">Step 2: Record existing SEO performance</h3>
                <p className="text-sm text-[var(--text-secondary)]">Capture Google Search Console clicks, impressions, average positions, top queries, and conversion pages.</p>
              </div>
              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-1.5">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">Step 3: Record important metadata</h3>
                <p className="text-sm text-[var(--text-secondary)]">Save page titles, meta descriptions, H1 headings, canonical URLs, robots directives, HTTP statuses, and internal links.</p>
              </div>
              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-1.5">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">Step 4: Protect high-value pages</h3>
                <p className="text-sm text-[var(--text-secondary)]">Never remove pages receiving organic traffic or conversions without a deliberate replacement and redirect plan.</p>
              </div>
            </div>
          </section>

          {/* 4. URL Mapping */}
          <section id="url-mapping" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              4. Create a URL Mapping Spreadsheet
            </h2>
            <div className="overflow-x-auto rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">Old URL</th>
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">New URL</th>
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {URL_MAPPING_ROWS.map((r) => (
                    <tr key={r.oldUrl}>
                      <td className="py-3 px-4 font-mono text-xs text-[var(--text-secondary)]">{r.oldUrl}</td>
                      <td className="py-3 px-4 font-mono text-xs text-[var(--text-primary)]">{r.newUrl}</td>
                      <td className="py-3 px-4 text-[var(--text-secondary)]">{r.action}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-sm text-[var(--text-muted)]">
              Avoid redirecting unrelated deleted pages to the homepage just to avoid 404s; irrelevant redirects can be treated as soft 404s.
            </p>
          </section>

          {/* 5. Redirects */}
          <section id="implement-redirects" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              5. Implement Redirects Correctly
            </h2>
            <pre className="p-4 sm:p-5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-xs sm:text-sm font-mono text-[var(--text-secondary)] overflow-x-auto leading-relaxed">
{`Old URL: https://example.com/old-guide
   │
   │ 301 Permanent Redirect
   ▼
New URL: https://example.com/new-guide`}
            </pre>
            <ul className="grid sm:grid-cols-2 gap-2.5 text-sm text-[var(--text-secondary)]">
              {[
                'Redirect to the most relevant replacement',
                'Avoid redirect chains and redirect loops',
                'Preserve URL paths and parameters where needed',
                'Test all redirect rules before launch',
                'Update internal links to point directly to new URLs',
                'Never treat redirects as a substitute for clean navigation',
              ].map((rule) => (
                <li key={rule} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* 6. Technical Review */}
          <section id="technical-review" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              6. Review Your New Website&apos;s Technical SEO
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Before launch, audit{' '}
              <Link href="/blog/canonical-tags-seo-guide" className="text-emerald-500 hover:underline font-medium">
                canonical tags
              </Link>{' '}
              (ensuring no staging URLs leak into production), check <code className="text-xs">noindex</code> and{' '}
              <Link href="/blog/robots-txt-vs-xml-sitemap" className="text-emerald-500 hover:underline font-medium">
                robots.txt / XML sitemap
              </Link>{' '}
              rules, verify{' '}
              <Link href="/blog/broken-internal-links-seo-guide" className="text-emerald-500 hover:underline font-medium">
                internal links
              </Link>
              , and compare titles, descriptions, and headings against your baseline.
            </p>
          </section>

          {/* 7. Redesigns */}
          <section id="website-redesigns" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              7. Be Careful With Website Redesigns
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Changing URLs, rewriting all copy, removing blog posts, altering internal linking, and switching frameworks simultaneously makes diagnosing traffic shifts very hard. Preserve successful URLs and valuable content wherever possible, and document major changes carefully.
            </p>
          </section>

          {/* 8. Launch-Day Checklist */}
          <section id="launch-checklist" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              8. Launch-Day SEO Checklist
            </h2>
            <WebsiteMigrationChecklist />
          </section>

          {/* 9. Post-Launch Monitoring */}
          <section id="post-launch-monitoring" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              9. After Migration: Monitor Google Search Console
            </h2>
            <div className="grid sm:grid-cols-3 gap-4">
              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">First few days</h3>
                <ul className="space-y-1.5 text-sm text-[var(--text-secondary)] list-disc pl-4">
                  <li>Inspect key new URLs</li>
                  <li>Check unexpected 404s</li>
                  <li>Confirm redirects work</li>
                  <li>Submit updated sitemap</li>
                </ul>
              </div>
              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">First few weeks</h3>
                <ul className="space-y-1.5 text-sm text-[var(--text-secondary)] list-disc pl-4">
                  <li>Monitor clicks &amp; impressions</li>
                  <li>Review indexing changes</li>
                  <li>Check canonical selection</li>
                  <li>Compare against baseline</li>
                </ul>
              </div>
              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">Following months</h3>
                <ul className="space-y-1.5 text-sm text-[var(--text-secondary)] list-disc pl-4">
                  <li>Track organic conversions</li>
                  <li>Investigate persistent drops</li>
                  <li>Keep old domain redirects live</li>
                </ul>
              </div>
            </div>
            <p className="text-sm text-[var(--text-secondary)]">
              Open{' '}
              <a
                href="https://search.google.com/search-console/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-500 hover:underline inline-flex items-center gap-1"
              >
                Google Search Console
                <ExternalLink className="w-3.5 h-3.5" />
              </a>{' '}
              immediately after launch to monitor sitemaps, indexing, and crawl errors.
            </p>
          </section>

          {/* 10. How OverlaySEO Helps */}
          <section id="how-overlayseo-helps" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              10. How OverlaySEO Fits Into Your Migration Workflow
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              <Link href="/" className="text-emerald-500 hover:underline font-medium">
                OverlaySEO
              </Link>{' '}
              helps inspect live page titles, meta descriptions, canonical URLs, robots directives, heading hierarchy, and internal linking inside{' '}
              <Link href="/dashboard/tool" className="text-emerald-500 hover:underline font-medium">
                Visual Studio
              </Link>{' '}
              before and after launch so you catch issues early.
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
              A successful website migration preserves your search visibility, valuable content, and user journeys through the transition. Build the new website without forgetting the SEO value of the old one.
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
                href="/blog/image-seo-optimization-guide"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                Image SEO Guide
              </Link>
            </div>
          </section>

          <ArticleFooterNav
            prev={{
              href: '/blog/image-seo-optimization-guide',
              label: 'Previous Guide',
              title: 'Image SEO: How to Optimize Images for Google, Accessibility and Website Speed',
            }}
            next={{
              href: '/blog/pagination-seo-guide',
              label: 'Next Guide',
              title: 'Pagination SEO: How to Handle Paginated Pages Without Creating Indexing Problems',
            }}
          />
        </article>
      </GuideContainer>
    </PublicLayout>
  );
}

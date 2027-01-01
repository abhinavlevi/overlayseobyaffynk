import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  FolderTree,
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
import { UrlStructureChecklist } from '@/components/blog/UrlStructureChecklist';
import { UrlAnatomyDiagram } from '@/components/blog/ArticleDiagrams';
import { SITE_URL, buildPageMetadata } from '@/lib/seo/siteConfig';
import { getArticleSchema, getBreadcrumbSchema, getFaqSchema } from '@/lib/seo/schema';

const ARTICLE_PATH = '/blog/seo-friendly-url-structure-guide';
const ARTICLE_URL = `${SITE_URL}${ARTICLE_PATH}`;
const OG_IMAGE_URL = `${SITE_URL}/og/seo-friendly-url-structure-guide-og.png`;
const META_TITLE = 'SEO-Friendly URL Structure: Best Practices and Examples';
const META_DESCRIPTION =
  'Learn how to create SEO-friendly URLs with practical examples. Understand URL length, keywords, folders, parameters, capitalization, and URL consistency.';
const KEYWORDS = [
  'SEO-friendly URL structure',
  'SEO URL best practices',
  'URL optimization',
  'website URL structure',
  'URL naming conventions',
  'clean URLs',
  'SEO-friendly links',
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
    publishedTime: '2027-01-01T00:00:00.000Z',
    modifiedTime: '2027-01-01T00:00:00.000Z',
    authors: ['Affynk'],
    tags: ['URL Structure', 'On-Page SEO', 'Technical SEO', 'Website Architecture', 'URL Optimization'],
    images: [
      {
        url: OG_IMAGE_URL,
        width: 1200,
        height: 630,
        alt: 'SEO-Friendly URL Structure: How to Create Clean, Readable Website URLs',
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

const URL_EXAMPLES = [
  { poor: '/p?id=458', better: '/products/analytics-tool' },
  { poor: '/blog/post-123', better: '/blog/technical-seo-guide' },
  { poor: '/category?id=7', better: '/blog/technical-seo/' },
  { poor: '/page-final-new', better: '/about/our-company' },
];

const AUDIT_CHECKS = [
  { check: 'Readability', lookFor: 'Random IDs or unclear URL names' },
  { check: 'Length', lookFor: 'Unnecessary words and folder levels' },
  { check: 'Capitalization', lookFor: 'Mixed uppercase and lowercase variants' },
  { check: 'Separators', lookFor: 'Underscores or inconsistent naming' },
  { check: 'Parameters', lookFor: 'Unnecessary URL combinations' },
  { check: 'Trailing slashes', lookFor: 'Multiple versions of the same page' },
  { check: 'Redirects', lookFor: 'Old URLs without suitable destinations' },
  { check: 'Internal links', lookFor: 'Links pointing to non-preferred versions' },
  { check: 'Sitemap', lookFor: 'Outdated or inconsistent URLs' },
];

const FAQS: FaqItem[] = [
  {
    q: 'Do URLs affect SEO rankings?',
    a: 'URLs help search engines understand and identify pages. Descriptive URLs are useful for users and site organization, but changing a URL or adding keywords to it does not guarantee ranking improvements.',
  },
  {
    q: 'How long should an SEO-friendly URL be?',
    a: 'There is no fixed character limit that guarantees better rankings. Keep URLs concise while preserving enough information to identify the page.',
  },
  {
    q: 'Should I include keywords in URLs?',
    a: 'Include relevant words naturally when they help describe the page. Avoid repeating keywords or stuffing multiple variations into the URL.',
  },
  {
    q: 'Are underscores bad for SEO?',
    a: 'Hyphens are generally preferred because Google recommends them as word separators in URLs. Use a consistent naming convention.',
  },
  {
    q: 'Should I change old URLs to make them SEO-friendly?',
    a: 'Only when there is a meaningful reason. Changing established URLs can disrupt existing links and traffic if redirects and internal links are not handled correctly.',
  },
  {
    q: 'Are URL parameters bad for SEO?',
    a: 'No. Parameters are often necessary for website functionality. The challenge is managing unnecessary combinations and duplicate content.',
  },
  {
    q: 'Should blog URLs include publication dates?',
    a: 'Dates can be useful for news and time-sensitive content. For evergreen articles, topic-based URLs are often easier to maintain.',
  },
];

export default function SeoFriendlyUrlStructureGuidePage() {
  const articleSchema = getArticleSchema({
    headline: 'SEO-Friendly URL Structure: How to Create Clean, Readable Website URLs',
    description: META_DESCRIPTION,
    path: ARTICLE_PATH,
    datePublished: '2027-01-01T00:00:00.000Z',
    dateModified: '2027-01-01T00:00:00.000Z',
    keywords: KEYWORDS,
  });

  const breadcrumbSchema = getBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Blog', path: '/blog' },
    { name: 'SEO-Friendly URL Structure', path: ARTICLE_PATH },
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
            { label: 'URL Structure' },
          ]}
        />

        <article className="space-y-10">
          {/* Header */}
          <header className="space-y-6 pb-8 border-b border-[var(--border-hairline)]">
            <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-[var(--text-muted)]">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                On-Page SEO
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                January 1, 2027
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
              SEO-Friendly URL Structure: How to Create Clean, Readable Website URLs
            </h1>

            <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed max-w-3xl">
              Compare <code className="px-1.5 py-0.5 rounded bg-[var(--bg-surface)] text-xs font-mono">example.com/p?id=1287&amp;cat=4</code> with <code className="px-1.5 py-0.5 rounded bg-[var(--bg-surface)] text-xs font-mono">example.com/blog/seo-friendly-url-structure</code>. Clean URLs make navigation, sharing, and site maintenance clearer for both visitors and search engines.
            </p>

            <ArticleShareBar
              title="SEO-Friendly URL Structure: How to Create Clean, Readable Website URLs"
              url={ARTICLE_URL}
            />
          </header>

          {/* Hero Visual */}
          <ArticleFigure
            src="/blog/url-structure/hero.jpg"
            alt="Anatomy of an SEO-friendly URL showing protocol, domain, logical folder, and hyphenated lowercase slug"
            caption="Clean, predictable URLs communicate page topic and site hierarchy before a visitor even opens the link."
          />

          {/* Section 1 */}
          <section id="what-is-an-seo-friendly-url" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              1. What Is an SEO-Friendly URL?
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              An SEO-friendly URL is a web address that is clear, descriptive, readable, and logically organized so anyone can understand what they are about to open.
            </p>
            <div className="overflow-x-auto rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-elevated)]">
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">Poor URL</th>
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">Better URL</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {URL_EXAMPLES.map((row) => (
                    <tr key={row.poor}>
                      <td className="py-3 px-4 font-mono text-amber-500">{row.poor}</td>
                      <td className="py-3 px-4 font-mono text-emerald-500">{row.better}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <UrlAnatomyDiagram />
          </section>

          {/* Section 2-5 */}
          <section id="readability-hyphens-and-length" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              2. Readability, Hyphens, Topic Clarity, and Length
            </h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {[
                {
                  title: 'Descriptive & readable',
                  desc: 'Use words that describe the page (/blog/website-security-guide instead of /article-2027-final-v2) and strip tracking parameters from public URLs.',
                },
                {
                  title: 'Hyphens instead of underscores',
                  desc: 'Google recommends hyphens (/technical-seo-guide) over underscores (/technical_seo_guide) as word separators.',
                },
                {
                  title: 'Include primary topic naturally',
                  desc: 'Describe the topic once (/blog/seo-tools-guide) instead of keyword-stuffing (/seo-seo-tools-best-seo-tools-seo-guide).',
                },
                {
                  title: 'Keep URLs reasonably short',
                  desc: 'Remove filler words while keeping meaning clear. There is no universal character limit that guarantees rankings.',
                },
              ].map((card) => (
                <div
                  key={card.title}
                  className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-1.5"
                >
                  <div className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    {card.title}
                  </div>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">{card.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Section 6 */}
          <section id="logical-folder-structure" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              3. Create a Logical Folder Structure
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              Your URL structure should reflect how your website organizes content (such as <code className="px-1.5 py-0.5 rounded bg-[var(--bg-surface)] text-xs font-mono">/services/website-development/</code> or <code className="px-1.5 py-0.5 rounded bg-[var(--bg-surface)] text-xs font-mono">/blog/technical-seo/</code>). Choose a consistent structure that is easy to maintain without adding unnecessary folder depth.
            </p>
          </section>

          {/* Section 7-9 */}
          <section id="parameters-casing-and-trailing-slashes" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              4. Parameters, Lowercase Casing, and Trailing Slashes
            </h2>
            <div className="space-y-3">
              {[
                {
                  title: 'Manage URL parameters deliberately',
                  desc: 'Parameters for filtering, sorting, or tracking (?color=blue&sort=price) can create duplicate listings. Control unnecessary combinations, keep internal links consistent, and use canonicals where appropriate without blocking useful parameter pages blindly.',
                },
                {
                  title: 'Use lowercase URLs consistently',
                  desc: 'Servers may treat /Blog/SEO-Guide and /blog/seo-guide as separate URLs. Standardize on lowercase everywhere.',
                },
                {
                  title: 'Pick one trailing slash convention',
                  desc: 'Ensure /blog/seo-guide and /blog/seo-guide/ do not serve duplicate copies without redirecting to your preferred variant.',
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-1.5"
                >
                  <div className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
                    <FolderTree className="w-4 h-4 text-emerald-500 shrink-0" />
                    {item.title}
                  </div>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Section 10 & 11 */}
          <section id="changing-urls-and-dates" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              5. Changing Existing URLs and Using Dates in URLs
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              Never rename an established URL just for aesthetics. If a URL change is genuinely needed, map the old URL to its new equivalent, implement a permanent 301 redirect, update internal links, and update the XML sitemap. For evergreen guides, topic-based URLs (<code className="px-1.5 py-0.5 rounded bg-[var(--bg-surface)] text-xs font-mono">/blog/seo-guide</code>) are easier to maintain than date-stamped URLs (<code className="px-1.5 py-0.5 rounded bg-[var(--bg-surface)] text-xs font-mono">/2027/01/seo-guide</code>). Learn more in our{' '}
              <Link href="/blog/website-migration-seo-checklist" className="text-emerald-500 hover:underline font-medium">
                Website Migration SEO Checklist
              </Link>
              .
            </p>
          </section>

          {/* Section 12 */}
          <section id="audit-url-structure" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              6. How to Audit Your Existing URL Structure
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              Crawl your website, export its URLs, and prioritize fixing duplicate URLs, broken destinations, and inconsistent routing before touching tidy-but-working legacy URLs.
            </p>
            <div className="overflow-x-auto rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-elevated)]">
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">Check</th>
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">What to look for</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {AUDIT_CHECKS.map((row) => (
                    <tr key={row.check}>
                      <td className="py-3 px-4 font-medium text-[var(--text-primary)]">{row.check}</td>
                      <td className="py-3 px-4 text-[var(--text-secondary)]">{row.lookFor}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Section 13 */}
          <section id="url-structure-checklist" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              7. SEO-Friendly URL Checklist
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              Use this interactive checklist before publishing any new page or route.
            </p>
            <UrlStructureChecklist />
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
              Your website&apos;s URL structure should make sense before someone even opens a page. Start with clarity, maintain consistency, and avoid changing established URLs without a clear reason.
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
                href="/blog/http-status-codes-seo-guide"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                HTTP Status Codes Guide
              </Link>
            </div>
          </section>

          <ArticleFooterNav
            prev={{
              href: '/blog/http-status-codes-seo-guide',
              label: 'Previous Guide',
              title: 'HTTP Status Codes and SEO: What 200, 301, 404 and 500 Really Mean',
            }}
          />
        </article>
      </GuideContainer>
    </PublicLayout>
  );
}

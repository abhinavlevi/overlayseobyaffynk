import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Server,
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
import { HttpStatusChecklist } from '@/components/blog/HttpStatusChecklist';
import { HttpStatusMatrixDiagram } from '@/components/blog/ArticleDiagrams';
import { SITE_URL, buildPageMetadata } from '@/lib/seo/siteConfig';
import { getArticleSchema, getBreadcrumbSchema, getFaqSchema } from '@/lib/seo/schema';

const ARTICLE_PATH = '/blog/http-status-codes-seo-guide';
const ARTICLE_URL = `${SITE_URL}${ARTICLE_PATH}`;
const OG_IMAGE_URL = `${SITE_URL}/og/http-status-codes-seo-guide-og.png`;
const META_TITLE = 'HTTP Status Codes for SEO: 200, 301, 404, 500 Explained';
const META_DESCRIPTION =
  'Understand HTTP status codes and their SEO impact. Learn how 200, 301, 302, 404 and 500 responses affect crawling, indexing and website health.';
const KEYWORDS = [
  'HTTP status codes SEO',
  'HTTP response codes',
  '301 vs 302 redirect',
  '404 errors SEO',
  '500 server error',
  'SEO technical audit',
  'website status codes',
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
    tags: ['HTTP Status Codes', 'Technical SEO', 'Redirects', 'Website Errors', 'Google Crawling'],
    images: [
      {
        url: OG_IMAGE_URL,
        width: 1200,
        height: 630,
        alt: 'HTTP Status Codes and SEO: What 200, 301, 404 and 500 Really Mean',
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

const CATEGORIES = [
  { category: '1xx', meaning: 'Informational', examples: '100' },
  { category: '2xx', meaning: 'Successful', examples: '200, 204' },
  { category: '3xx', meaning: 'Redirection', examples: '301, 302, 307' },
  { category: '4xx', meaning: 'Client error', examples: '400, 403, 404' },
  { category: '5xx', meaning: 'Server error', examples: '500, 502, 503' },
];

const REDIRECT_COMPARISON = [
  { feature: 'Meaning', s301: 'Permanent move', s302: 'Temporary move' },
  { feature: 'Intended use', s301: 'Permanent URL changes', s302: 'Temporary URL changes' },
  { feature: 'Google signal', s301: 'Strong redirect signal', s302: 'Weak redirect signal' },
  { feature: 'Example', s301: 'Replaced article', s302: 'Temporary campaign page' },
];

const AUDIT_ISSUES = [
  { issue: 'Important page returns 404', investigate: 'Restore or redirect where appropriate' },
  { issue: 'Important page returns 5xx', investigate: 'Investigate server problems' },
  { issue: 'Redirect chain', investigate: 'Shorten the redirect path' },
  { issue: 'Redirect loop', investigate: 'Correct redirect rules' },
  { issue: '200 with missing content', investigate: 'Check for soft 404' },
  { issue: 'Internal link to a redirect', investigate: 'Update the link destination' },
  { issue: 'Sitemap contains deleted URLs', investigate: 'Remove outdated entries' },
  { issue: 'Important URL blocked or inaccessible', investigate: 'Review server and crawl configuration' },
];

const FAQS: FaqItem[] = [
  {
    q: 'Which HTTP status code is best for SEO?',
    a: 'There is no single best status code. Use 200 for successful pages, appropriate 3xx responses for redirects, 404 or 410 for removed pages, and 5xx responses only when the server is genuinely experiencing a problem.',
  },
  {
    q: 'Is a 404 error bad for SEO?',
    a: 'No, not automatically. A normal 404 for a page that no longer exists is expected. The real concern is broken links that disrupt visitors or important pages returning unexpected errors.',
  },
  {
    q: 'What is the difference between 301 and 302?',
    a: 'A 301 indicates a permanent move, while a 302 indicates a temporary move. Google treats them as different signals when processing redirects.',
  },
  {
    q: 'Does a 500 error affect Google rankings?',
    a: 'Persistent 500 errors can prevent Google from accessing content and may eventually lead to affected URLs being removed from the index.',
  },
  {
    q: 'Should I redirect 404 pages to the homepage?',
    a: 'No. Redirect to a relevant replacement only when one exists. Otherwise, return a proper 404 or 410 response.',
  },
  {
    q: 'Can a page return 200 and still not be indexed?',
    a: 'Yes. A successful response only allows the content to proceed through Google processing systems. It does not guarantee indexing.',
  },
];

export default function HttpStatusCodesSeoGuidePage() {
  const articleSchema = getArticleSchema({
    headline: 'HTTP Status Codes and SEO: What 200, 301, 404 and 500 Really Mean',
    description: META_DESCRIPTION,
    path: ARTICLE_PATH,
    datePublished: '2027-01-01T00:00:00.000Z',
    dateModified: '2027-01-01T00:00:00.000Z',
    keywords: KEYWORDS,
  });

  const breadcrumbSchema = getBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Blog', path: '/blog' },
    { name: 'HTTP Status Codes Guide', path: ARTICLE_PATH },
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
            { label: 'HTTP Status Codes' },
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
              HTTP Status Codes and SEO: What 200, 301, 404 and 500 Really Mean
            </h1>

            <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed max-w-3xl">
              Every time a browser or crawler opens a webpage, the server responds with a three-digit HTTP status code. Understanding how 200, 301, 302, 404, 410, 500, and 503 responses work helps you prevent crawl waste, broken redirects, soft 404s, and indexing drops.
            </p>

            <ArticleShareBar
              title="HTTP Status Codes and SEO: What 200, 301, 404 and 500 Really Mean"
              url={ARTICLE_URL}
            />
          </header>

          {/* Hero Visual */}
          <ArticleFigure
            src="/blog/http-status-codes/hero.jpg"
            alt="Overview of 200 OK, 301 and 302 redirects, 404 and 410 client errors, and 500 and 503 server responses in SEO"
            caption="A technically healthy website starts with returning the HTTP status code that accurately reflects each URL's state."
          />

          {/* Section 1 */}
          <section id="what-are-http-status-codes" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              1. What Are HTTP Status Codes?
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              HTTP status codes are three-digit responses sent by a server when it receives a request. They tell the client whether the request succeeded, whether redirection is required, or whether an error occurred. For SEO, 2xx, 3xx, 4xx, and 5xx are the key categories.
            </p>
            <div className="overflow-x-auto rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-elevated)]">
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">Category</th>
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">Meaning</th>
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">Common examples</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {CATEGORIES.map((row) => (
                    <tr key={row.category}>
                      <td className="py-3 px-4 font-mono font-semibold text-emerald-500">{row.category}</td>
                      <td className="py-3 px-4 text-[var(--text-primary)]">{row.meaning}</td>
                      <td className="py-3 px-4 font-mono text-xs text-[var(--text-secondary)]">{row.examples}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <HttpStatusMatrixDiagram />
          </section>

          {/* Section 2 */}
          <section id="http-200-ok" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              2. HTTP 200: OK
            </h2>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-xs font-mono font-semibold text-emerald-500">
              200: Successful response
            </div>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              A 200 OK response means the server successfully processed the request. This is what you want for working, indexable pages, though a 200 response alone does not guarantee Google will index the page. Watch out for common mistakes like returning 200 for an empty page, an error message, or a missing page serving the generic homepage (soft 404).
            </p>
          </section>

          {/* Section 3 */}
          <section id="http-301-moved-permanently" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              3. HTTP 301: Moved Permanently
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              A 301 response tells browsers and crawlers that a URL has permanently moved to another location, such as when permanently changing a URL, consolidating duplicate pages, or migrating domains. Avoid redirecting everything to the homepage, creating multi-hop redirect chains, or introducing redirect loops. Update internal links to point directly to the final destination.
            </p>
          </section>

          {/* Section 4 */}
          <section id="http-302-temporary-redirect" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              4. HTTP 302: Temporary Redirect
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              A 302 response indicates that a resource has temporarily moved while keeping the original URL for future use. Choose the redirect that accurately describes what happened rather than treating a temporary change as permanent.
            </p>
            <div className="overflow-x-auto rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-elevated)]">
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">Feature</th>
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">301</th>
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">302</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {REDIRECT_COMPARISON.map((row) => (
                    <tr key={row.feature}>
                      <td className="py-3 px-4 font-medium text-[var(--text-primary)]">{row.feature}</td>
                      <td className="py-3 px-4 text-[var(--text-secondary)]">{row.s301}</td>
                      <td className="py-3 px-4 text-[var(--text-secondary)]">{row.s302}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Section 5 & 6 */}
          <section id="http-404-and-410" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              5. HTTP 404 (Not Found) and HTTP 410 (Gone)
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              A 404 response means the requested resource cannot be found, while a 410 Gone response communicates more explicitly that the resource has been permanently removed. Normal 404s do not automatically damage your website&apos;s SEO. If a deleted article has no equivalent replacement, returning a proper 404 or 410 with a helpful branded 404 page (navigation, search, and category links) is better than redirecting visitors to an unrelated homepage.
            </p>
          </section>

          {/* Section 7 & 8 */}
          <section id="http-500-and-503" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              6. HTTP 500 (Internal Server Error) and HTTP 503 (Service Unavailable)
            </h2>
            <div className="grid sm:grid-cols-2 gap-3">
              <div className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-1.5">
                <div className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
                  500 Internal Server Error
                </div>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                  Triggered by application exceptions, database failures, or configuration bugs. Persistent 5xx errors reduce Google crawling and risk URLs being removed from the index. Check logs, recent deployments, and database connectivity immediately.
                </p>
              </div>
              <div className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-1.5">
                <div className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
                  <Server className="w-4 h-4 text-amber-500 shrink-0" />
                  503 Service Unavailable
                </div>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                  Used for planned maintenance or temporary overload. Pair 503 with a Retry-After header for planned maintenance instead of serving a maintenance notice with HTTP 200.
                </p>
              </div>
            </div>
          </section>

          {/* Section 9 */}
          <section id="what-is-a-soft-404" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              7. What Is a Soft 404?
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              A soft 404 occurs when a missing page returns HTTP 200 OK while displaying &quot;Sorry, this product does not exist.&quot; To fix soft 404s: return 404 or 410 if the page genuinely does not exist, use a relevant 301 redirect if it moved permanently, or ensure the page renders its real content if it should still be live.
            </p>
          </section>

          {/* Section 10 */}
          <section id="audit-http-status-codes" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              8. How to Audit HTTP Status Codes
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              Crawl your website, export URLs and response codes, filter for 3xx, 4xx, and 5xx responses, prioritize important user journeys, and verify fixes in a follow-up crawl alongside Google Search Console.
            </p>
            <div className="overflow-x-auto rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-elevated)]">
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">Issue</th>
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">What to investigate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {AUDIT_ISSUES.map((row) => (
                    <tr key={row.issue}>
                      <td className="py-3 px-4 font-medium text-[var(--text-primary)]">{row.issue}</td>
                      <td className="py-3 px-4 text-[var(--text-secondary)]">{row.investigate}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Section 11 */}
          <section id="http-status-seo-checklist" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              9. HTTP Status Code SEO Checklist
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              Use this interactive checklist during your next technical SEO audit.
            </p>
            <HttpStatusChecklist />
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
              The goal is not to eliminate every error code, but to ensure every URL returns the response that accurately reflects its real state. A technically healthy website starts with correct server responses.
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
                href="/blog/orphan-pages-seo-guide"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                Orphan Pages Guide
              </Link>
            </div>
          </section>

          <ArticleFooterNav
            prev={{
              href: '/blog/orphan-pages-seo-guide',
              label: 'Previous Guide',
              title: 'Orphan Pages in SEO: How to Find and Fix Pages With No Internal Links',
            }}
            next={{
              href: '/blog/seo-friendly-url-structure-guide',
              label: 'Next Guide',
              title: 'SEO-Friendly URL Structure: How to Create Clean, Readable Website URLs',
            }}
          />
        </article>
      </GuideContainer>
    </PublicLayout>
  );
}

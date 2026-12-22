import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Code2,
  ExternalLink,
  Layers,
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
import { JavaScriptSeoChecklist } from '@/components/blog/JavaScriptSeoChecklist';
import {
  CrawlerAccessibilityDiagram,
  HtmlVsClientShellDiagram,
  JsRenderingPipelineDiagram,
} from '@/components/blog/ArticleDiagrams';
import { SITE_URL, buildPageMetadata } from '@/lib/seo/siteConfig';
import { getArticleSchema, getBreadcrumbSchema, getFaqSchema } from '@/lib/seo/schema';

const ARTICLE_PATH = '/blog/javascript-seo';
const ARTICLE_URL = `${SITE_URL}${ARTICLE_PATH}`;
const OG_IMAGE_URL = `${SITE_URL}/og/javascript-seo-og.png`;
const META_TITLE = 'JavaScript SEO: Why Search Engines & AI Crawlers Miss Content (2027)';
const META_DESCRIPTION =
  'Learn how JavaScript SEO works, why search engines and AI crawlers may miss client-rendered content, and how SSR, SSG, and clean HTML improve discoverability.';
const KEYWORDS = [
  'JavaScript SEO',
  'SSR vs SSG vs CSR',
  'Next.js SEO',
  'React SEO',
  'AI crawlers JavaScript',
  'client-side rendering SEO',
  'technical SEO rendering',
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
    publishedTime: '2026-12-22T00:00:00.000Z',
    modifiedTime: '2026-12-22T00:00:00.000Z',
    authors: ['Affynk'],
    tags: KEYWORDS,
    images: [
      {
        url: OG_IMAGE_URL,
        width: 1200,
        height: 630,
        alt: 'JavaScript SEO: Why Search Engines and AI Crawlers May Not See Your Website Content',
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

const JS_PROBLEMS = [
  {
    num: '1',
    title: 'Empty initial HTML',
    detail:
      'Your browser displays the complete website, but the original HTML response contains only an application root element such as <div id="root"></div>. If a crawler cannot execute the JavaScript required to populate that element, it may not discover the meaningful page content.',
    fix: 'Consider server-side rendering (SSR), static site generation (SSG), or pre-rendering for important public pages.',
  },
  {
    num: '2',
    title: 'Content that loads only after user interaction',
    detail:
      'Some websites display their main content only after a button click, scroll event, or tab interaction. This creates a problem when essential information is unavailable in the initial rendered experience.',
    fix: 'Make important text, navigation links, and page information available without requiring visitors or crawlers to trigger unnecessary interactions.',
  },
  {
    num: '3',
    title: 'JavaScript-generated metadata',
    detail:
      'Page titles, meta descriptions, canonical URLs, and social metadata may be inserted dynamically. Although Google can process some JavaScript-generated metadata, relying on late modifications can create inconsistencies between the initial HTML and rendered page.',
    fix: 'Prefer rendering important metadata on the server and keep canonical information consistent.',
  },
  {
    num: '4',
    title: 'Broken internal links',
    detail:
      'JavaScript event handlers sometimes replace ordinary navigation links. For example, a clickable element might navigate through an onClick handler instead of a standard anchor element. Search engines benefit from crawlable links with actual destinations.',
    fix: 'Use descriptive HTML <a> links with valid href attributes for internal navigation.',
  },
  {
    num: '5',
    title: 'Blocked JavaScript and CSS resources',
    detail:
      'Your website may depend on scripts, stylesheets, or APIs that crawlers cannot access.',
    fix: 'Check your robots.txt rules and server configuration to ensure that essential resources are accessible.',
  },
  {
    num: '6',
    title: 'Slow rendering and excessive scripts',
    detail:
      'Large JavaScript bundles, unnecessary third-party scripts, and expensive client-side operations can affect the experience of both visitors and automated rendering systems.',
    fix: 'Reduce unnecessary JavaScript, split bundles, lazy-load non-critical components, and prioritize essential page content.',
  },
  {
    num: '7',
    title: 'Incorrect status codes and canonical URLs',
    detail:
      'A JavaScript application can display an error page while returning HTTP 200. It can also produce inconsistent canonical URLs between the original HTML and rendered document.',
    fix: 'Return appropriate HTTP status codes (such as 404 for missing pages) and maintain consistent canonical declarations.',
  },
];

const RENDERING_COMPARISON = [
  {
    method: 'CSR',
    howItWorks: 'Browser generates content using JavaScript',
    seoConsiderations: 'Requires successful rendering; risky for public pages if bots skip JS execution',
  },
  {
    method: 'SSR',
    howItWorks: 'Server generates HTML for each request',
    seoConsiderations: 'Provides complete content in initial HTML; ideal for dynamic public pages',
  },
  {
    method: 'SSG',
    howItWorks: 'HTML is generated during build',
    seoConsiderations: 'Fastest TTFB and reliable HTML; excellent for stable public content and blogs',
  },
  {
    method: 'ISR',
    howItWorks: 'Static pages regenerate periodically or on demand',
    seoConsiderations: 'Combines static HTML reliability with fresh updates for larger sites',
  },
];

const TEST_STEPS = [
  {
    step: 'Step 1: Inspect the original HTML',
    desc: 'Open your page and use View Page Source. Check whether the original response contains the actual page title, a meaningful meta description, your primary H1, important page content, crawlable internal links, and a consistent canonical URL.',
  },
  {
    step: 'Step 2: Compare it with the rendered DOM',
    desc: 'Open browser developer tools and inspect the Elements panel. Compare the rendered page with the original source. Large differences do not automatically indicate an SEO problem, but they are worth investigating.',
  },
  {
    step: 'Step 3: Use Google Search Console',
    desc: 'Use URL Inspection to check how Google sees a particular URL. Review the rendered screenshot, loaded resources, and indexing information.',
  },
  {
    step: 'Step 4: Test structured data',
    desc: "Use Google's Rich Results Test to verify JSON-LD structured data on the rendered page and catch syntax or schema mismatches.",
  },
  {
    step: 'Step 5: Check accessibility and bot policies',
    desc: 'Review robots.txt, HTTP response codes, sitemap availability, and resource access for both search engines and AI retrieval crawlers.',
  },
  {
    step: 'Step 6: Audit important routes regularly',
    desc: 'Check your homepage, blog articles, product pages, pricing pages, documentation, and other important public URLs. A website can be technically healthy on its homepage while individual routes contain serious problems.',
  },
];

const FAQS: FaqItem[] = [
  {
    q: 'Does JavaScript affect SEO?',
    a: 'It can. JavaScript may influence content rendering, link discovery, metadata, and how search engines access important page information.',
  },
  {
    q: 'Can Google index React websites?',
    a: 'Yes. Google can render JavaScript and index eligible React websites. However, implementation problems such as blocked script bundles, missing metadata, or interaction-gated text can prevent content from appearing correctly.',
  },
  {
    q: 'Is Next.js better for SEO than React?',
    a: 'Next.js provides built-in rendering options such as SSR and SSG that make delivering indexable HTML easier. React itself is not inherently bad for SEO, provided the chosen architecture serves reliable HTML to crawlers.',
  },
  {
    q: 'Does server-side rendering improve SEO?',
    a: 'SSR can improve content availability in the initial HTML and reduce dependence on client-side rendering. While it removes rendering bottlenecks, it does not automatically guarantee better rankings.',
  },
  {
    q: 'Can AI crawlers read JavaScript websites?',
    a: 'Capabilities vary by crawler. Some can process JavaScript, while others primarily consume the initial HTML response. Providing meaningful initial HTML is a sensible compatibility strategy.',
  },
  {
    q: 'How often should I audit JavaScript SEO?',
    a: 'Audit after significant deployments, rendering changes, framework upgrades, and changes to routing or metadata. Periodic checks across key templates are also useful.',
  },
];

const TOC_ITEMS = [
  { id: 'what-is-js-seo', label: '1. What is JavaScript SEO?' },
  { id: 'how-search-processes-js', label: '2. How Search Engines Process JS' },
  { id: 'seven-problems', label: '3. 7 JavaScript SEO Problems' },
  { id: 'ssr-ssg-csr', label: '4. SSR vs SSG vs CSR vs ISR' },
  { id: 'how-to-test', label: '5. How to Test Your Content' },
  { id: 'ai-search-impact', label: '6. JavaScript SEO & AI Search' },
  { id: 'checklist', label: '7. JavaScript SEO Checklist' },
  { id: 'how-overlayseo-helps', label: '8. How OverlaySEO Helps' },
  { id: 'faq', label: 'Frequently Asked Questions' },
];

export default function JavaScriptSeoPage() {
  const schemas = [
    {
      ...getArticleSchema({
        headline: 'JavaScript SEO: Why Search Engines and AI Crawlers May Not See Your Website Content',
        description: META_DESCRIPTION,
        path: ARTICLE_PATH,
        datePublished: '2026-12-22T00:00:00.000Z',
        dateModified: '2026-12-22T00:00:00.000Z',
        keywords: KEYWORDS,
      }),
      image: OG_IMAGE_URL,
      articleSection: 'Technical SEO & Rendering',
    },
    getBreadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Blog', path: '/blog' },
      { name: 'JavaScript SEO', path: ARTICLE_PATH },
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
            { label: 'JavaScript SEO' },
          ]}
        />

        <article className="space-y-12 max-w-4xl">
          {/* Header */}
          <header className="space-y-5 pb-8 border-b border-[var(--border-hairline)]">
            <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] font-medium text-[var(--text-secondary)]">
                <Code2 className="w-3.5 h-3.5 text-emerald-500" />
                Technical SEO Guide
              </span>
              <span className="inline-flex items-center gap-1">
                <UserCheck className="w-3.5 h-3.5" />
                Affynk Editorial Team
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                Published Dec 22, 2026
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                10 min read
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-[var(--text-primary)] leading-[1.15]">
              JavaScript SEO: Why Search Engines and AI Crawlers May Not See Your Website Content
            </h1>

            <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
              {META_DESCRIPTION}
            </p>

            <ArticleShareBar url={ARTICLE_URL} title={META_TITLE} />

            <ArticleFigure
              src="/blog/javascript-seo/hero.jpg"
              alt="Editorial illustration contrasting an empty client-side HTML shell with a structured server-rendered HTML tree streaming signals to search and AI crawlers"
              caption="Modern JavaScript frameworks can look complete in a browser while serving minimal initial HTML unless rendering is planned for crawlers."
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
              Modern websites are built with JavaScript. Frameworks like React, Next.js, Vue, and Angular make it possible to create fast, interactive experiences. But there is one important question developers often overlook: can search engines and AI crawlers actually see the content your website displays?
            </p>
            <p>
              A page can look perfect in Chrome while its initial HTML contains almost no meaningful content. Important headings, links, product descriptions, and metadata may only appear after JavaScript executes. This creates a technical SEO challenge that can affect crawling, indexing, content discovery, and how reliably automated systems interpret your website.
            </p>
            <p>
              In this guide, we&apos;ll explain how JavaScript SEO works, why rendering matters, how to identify common problems, and how to make modern websites easier to discover across both traditional search and AI platforms.
            </p>
          </section>

          {/* Section 1 */}
          <section id="what-is-js-seo" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-500">
              <Search className="w-4 h-4" />
              Section 1
            </div>
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              What is JavaScript SEO?
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              <strong className="text-[var(--text-primary)]">JavaScript SEO</strong> is the process of making JavaScript-powered websites accessible, understandable, and discoverable to search engines. Traditional websites often deliver their main content directly in HTML, whereas JavaScript-heavy applications can send a minimal HTML document and generate most of the page in the browser.
            </p>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Both websites may look identical to a human visitor, yet their rendering requirements are completely different. That difference matters because not every crawler processes JavaScript in the same way.
            </p>
            <HtmlVsClientShellDiagram />
          </section>

          {/* Section 2 */}
          <section id="how-search-processes-js" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              How Search Engines Process JavaScript
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              As documented in{' '}
              <a
                href="https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-500 hover:underline inline-flex items-center gap-1"
              >
                Google Search Central&apos;s JavaScript SEO guide
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              , Google processes JavaScript-powered pages through three distinct stages: Crawling, Rendering, and Indexing.
            </p>
            <JsRenderingPipelineDiagram />
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              The important detail is that rendering is a separate processing stage. A page can be crawled without all its JavaScript-generated content being immediately available, and other search engines, social preview crawlers, and AI-related bots may have different rendering capabilities. Relying entirely on client-side rendering introduces unnecessary discoverability risks.
            </p>
          </section>

          {/* Section 3: 7 Problems */}
          <section id="seven-problems" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-500">
              <AlertTriangle className="w-4 h-4" />
              Common Pitfalls
            </div>
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              7 JavaScript SEO Problems That Can Affect Your Website
            </h2>
            <div className="space-y-4">
              {JS_PROBLEMS.map((item) => (
                <div
                  key={item.num}
                  className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2"
                >
                  <h3 className="text-base font-semibold text-[var(--text-primary)]">
                    {item.num}. {item.title}
                  </h3>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{item.detail}</p>
                  <p className="text-sm text-emerald-600 dark:text-emerald-400 font-medium pt-1">
                    How to fix it: <span className="font-normal text-[var(--text-secondary)]">{item.fix}</span>
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Section 4: SSR vs SSG vs CSR */}
          <section id="ssr-ssg-csr" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-500">
              <Layers className="w-4 h-4" />
              Rendering Strategy
            </div>
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              SSR vs SSG vs CSR: Which Rendering Method Is Better for SEO?
            </h2>

            <div className="overflow-x-auto rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
                    <th className="py-3.5 px-4 font-semibold text-[var(--text-primary)]">Rendering method</th>
                    <th className="py-3.5 px-4 font-semibold text-[var(--text-primary)]">How it works</th>
                    <th className="py-3.5 px-4 font-semibold text-[var(--text-primary)]">SEO considerations</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {RENDERING_COMPARISON.map((row) => (
                    <tr key={row.method}>
                      <td className="py-3.5 px-4 font-mono font-semibold text-[var(--text-primary)] whitespace-nowrap">
                        {row.method}
                      </td>
                      <td className="py-3.5 px-4 text-[var(--text-secondary)]">{row.howItWorks}</td>
                      <td className="py-3.5 px-4 text-[var(--text-secondary)]">{row.seoConsiderations}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              There is no universal winner. A SaaS dashboard behind authentication can safely use client-side rendering because it is not intended to be indexed. However, a marketing homepage, documentation site, public pricing page, or blog should deliver meaningful HTML without depending entirely on browser-side execution.
            </p>
          </section>

          {/* Section 5: How to test */}
          <section id="how-to-test" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              How to Test Whether Search Engines Can See Your Content
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {TEST_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2"
                >
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">{item.step}</h3>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
            <p className="text-sm text-[var(--text-secondary)]">
              Validate your rendered structured data directly with{' '}
              <a
                href="https://search.google.com/test/rich-results"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-500 hover:underline inline-flex items-center gap-1"
              >
                Google&apos;s Rich Results Test
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              .
            </p>
          </section>

          {/* Section 6: AI Search */}
          <section id="ai-search-impact" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-violet-500">
              <Sparkles className="w-4 h-4" />
              AI Search Readiness
            </div>
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              Does JavaScript SEO Matter for AI Search?
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              It can. AI-powered discovery introduces another reason to pay attention to how website content is delivered. Systems that retrieve and process web pages vary in their rendering capabilities, so a JavaScript-heavy page may not be interpreted consistently across different services. Review official crawler policies from{' '}
              <a
                href="https://platform.openai.com/docs/bots"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-500 hover:underline inline-flex items-center gap-1"
              >
                OpenAI
                <ExternalLink className="w-3.5 h-3.5" />
              </a>{' '}
              and{' '}
              <a
                href="https://docs.perplexity.ai/guides/bots"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-500 hover:underline inline-flex items-center gap-1"
              >
                Perplexity
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              , and follow our{' '}
              <Link href="/blog/how-to-get-website-visible-in-ai-search" className="text-emerald-500 hover:underline font-medium">
                complete AI search visibility playbook
              </Link>.
            </p>

            <ul className="grid sm:grid-cols-2 gap-2.5 text-sm text-[var(--text-secondary)]">
              {[
                'Deliver important information in readable HTML',
                'Use descriptive headings',
                'Explain products and services clearly',
                'Keep important content accessible without interaction',
                'Provide meaningful internal links',
                'Use accurate structured data',
                'Maintain consistent brand and entity information',
              ].map((point) => (
                <li key={point} className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-violet-500 shrink-0" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <CrawlerAccessibilityDiagram />
          </section>

          {/* Section 7: Interactive Checklist */}
          <section id="checklist" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              JavaScript SEO Checklist
            </h2>
            <JavaScriptSeoChecklist />
          </section>

          {/* Section 8: How OverlaySEO Helps */}
          <section id="how-overlayseo-helps" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              How OverlaySEO Helps You Identify Website Optimization Opportunities
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Finding rendering and content issues manually across multiple pages can become time-consuming.{' '}
              <Link href="/" className="text-emerald-500 hover:underline font-medium">
                OverlaySEO
              </Link>{' '}
              brings website inspection, technical SEO, AEO, and GEO analysis into one workspace. You can inspect live pages in{' '}
              <Link href="/dashboard/tool" className="text-emerald-500 hover:underline font-medium">
                Visual Studio
              </Link>
              , evaluate important SEO signals, review content structure, and see individual page elements rather than relying only on a single website-wide score.
            </p>
            <p className="text-base font-medium text-[var(--text-primary)] leading-relaxed">
              Your website should not only look right in a browser. It should communicate its content clearly to the systems responsible for discovering it.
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
              JavaScript makes modern websites powerful, but discoverability should never be an afterthought. Build experiences that work for people while delivering clear, accessible content to search engines and other automated discovery systems.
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
                href="/blog/seo-vs-aeo-vs-geo"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
              >
                Read: SEO vs AEO vs GEO
              </Link>
            </div>
          </section>

          <ArticleFooterNav
            prev={{
              href: '/blog/how-to-get-website-visible-in-ai-search',
              label: 'Previous Guide',
              title: 'How to Make Your Website Visible in ChatGPT, Perplexity and Google AI Overviews',
            }}
            next={{
              href: '/blog/schema-markup-for-ai-search',
              label: 'Next Guide',
              title: 'Schema Markup for AI Search: How Structured Data Helps Search Engines Understand Your Website',
            }}
          />
        </article>
      </GuideContainer>
    </PublicLayout>
  );
}

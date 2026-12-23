import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Gauge,
  Layers,
  Sparkles,
  UserCheck,
  Zap,
} from 'lucide-react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { Breadcrumbs, GuideContainer } from '@/components/layout/Containers';
import { ReadingProgressBar } from '@/components/blog/ReadingProgressBar';
import { ArticleShareBar } from '@/components/blog/ArticleShareBar';
import { ArticleFigure } from '@/components/blog/ArticleFigure';
import { ArticleFaqSection, type FaqItem } from '@/components/blog/ArticleFaqSection';
import { ArticleFooterNav } from '@/components/blog/ArticleFooterNav';
import { CoreWebVitalsChecker } from '@/components/blog/CoreWebVitalsChecker';
import { CoreWebVitalsChecklist } from '@/components/blog/CoreWebVitalsChecklist';
import {
  ClsLayoutShiftDiagram,
  InpEventLoopDiagram,
  LcpRenderingDiagram,
} from '@/components/blog/ArticleDiagrams';
import { SITE_URL, buildPageMetadata } from '@/lib/seo/siteConfig';
import { getArticleSchema, getBreadcrumbSchema, getFaqSchema } from '@/lib/seo/schema';

const ARTICLE_PATH = '/blog/core-web-vitals-explained';
const ARTICLE_URL = `${SITE_URL}${ARTICLE_PATH}`;
const OG_IMAGE_URL = `${SITE_URL}/og/core-web-vitals-explained-og.png`;
const META_TITLE = 'Core Web Vitals Explained: LCP, INP & CLS Guide (2027)';
const META_DESCRIPTION =
  "Understand Core Web Vitals (LCP, INP, CLS), Google's thresholds, lab vs field data, and how to optimize React and Next.js performance for SEO.";
const KEYWORDS = [
  'Core Web Vitals explained',
  'Largest Contentful Paint LCP',
  'Interaction to Next Paint INP',
  'Cumulative Layout Shift CLS',
  'page speed SEO',
  'Next.js performance optimization',
  'lab vs field data',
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
        alt: 'Core Web Vitals Explained: LCP, INP & CLS Speed & UX Guide',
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

const SUMMARY_THRESHOLDS = [
  { metric: 'LCP', good: '≤ 2.5s', needsImprovement: '≤ 4s', poor: '> 4s' },
  { metric: 'INP', good: '≤ 200ms', needsImprovement: '≤ 500ms', poor: '> 500ms' },
  { metric: 'CLS', good: '≤ 0.1', needsImprovement: '≤ 0.25', poor: '> 0.25' },
];

const TOOLS = [
  {
    num: '1',
    name: 'Google PageSpeed Insights',
    href: 'https://pagespeed.web.dev/',
    desc: 'Analyze a URL and review its performance scores, field data when available, and optimization opportunities.',
  },
  {
    num: '2',
    name: 'Lighthouse',
    desc: 'Available through Chrome DevTools. Useful for measuring performance, accessibility, SEO, and best practices in a lab run.',
  },
  {
    num: '3',
    name: 'Chrome DevTools Performance',
    desc: 'Helps identify long main-thread tasks, rendering bottlenecks, layout shifts, and interaction delays.',
  },
  {
    num: '4',
    name: 'Google Search Console',
    href: 'https://search.google.com/search-console/',
    desc: 'Its Core Web Vitals report helps identify groups of URLs with performance issues using available field data.',
  },
  {
    num: '5',
    name: 'WebPageTest',
    href: 'https://www.webpagetest.org/',
    desc: 'Useful for detailed waterfall loading analysis and comparing performance under different network and device conditions.',
  },
  {
    num: '6',
    name: 'Chrome User Experience Report (CrUX)',
    desc: 'Provides real-world Chrome user experience data for eligible websites and URLs.',
  },
  {
    num: '7',
    name: 'web.dev',
    href: 'https://web.dev/articles/vitals',
    desc: 'Provides official guidance on Core Web Vitals thresholds, measurement, and performance optimization.',
  },
];

const FAQS: FaqItem[] = [
  {
    q: 'Do Core Web Vitals directly affect Google rankings?',
    a: "They are part of Google's page experience signals. However, good Core Web Vitals do not guarantee better rankings on their own. Relevant, useful content remains essential.",
  },
  {
    q: 'What is a good Core Web Vitals score?',
    a: 'A good assessment requires LCP of 2.5 seconds or less, INP of 200 milliseconds or less, and CLS of 0.1 or less, evaluated at the 75th percentile of real user visits.',
  },
  {
    q: 'Is PageSpeed Insights the same as Lighthouse?',
    a: 'No. PageSpeed Insights combines a Lighthouse lab analysis with available real-world Chrome User Experience Report (CrUX) field data for the URL or origin.',
  },
  {
    q: 'Can a website rank with poor Core Web Vitals?',
    a: 'Yes. Google can rank pages with poor scores when they provide particularly relevant and useful information, though performance should still be improved for better conversion and usability.',
  },
  {
    q: 'Do Core Web Vitals matter for mobile SEO?',
    a: 'Yes. The same Core Web Vitals metrics apply to mobile experiences, and mobile performance is especially important because mobile devices have tighter CPU and network constraints.',
  },
  {
    q: 'How often should I check Core Web Vitals?',
    a: 'Review them after major deployments, design changes, or third-party script additions, and monitor field data periodically in Google Search Console.',
  },
];

const TOC_ITEMS = [
  { id: 'what-are-cwv', label: 'What are Core Web Vitals?' },
  { id: 'lcp', label: '1. Largest Contentful Paint (LCP)' },
  { id: 'inp', label: '2. Interaction to Next Paint (INP)' },
  { id: 'cls', label: '3. Cumulative Layout Shift (CLS)' },
  { id: 'interactive-checker', label: 'Interactive Threshold Checker' },
  { id: 'lab-vs-field', label: 'Lab Data vs Field Data' },
  { id: 'measurement-tools', label: '7 Performance Tools' },
  { id: 'modern-js-cwv', label: 'CWV for Modern JS & Next.js' },
  { id: 'seo-aeo-geo', label: 'Connection to SEO, AEO & GEO' },
  { id: 'checklist', label: 'Optimization Checklist' },
  { id: 'how-overlayseo-helps', label: 'How OverlaySEO Helps' },
  { id: 'faq', label: 'Frequently Asked Questions' },
];

export default function CoreWebVitalsExplainedPage() {
  const schemas = [
    {
      ...getArticleSchema({
        headline: 'Core Web Vitals Explained: How Website Speed and User Experience Affect SEO',
        description: META_DESCRIPTION,
        path: ARTICLE_PATH,
        datePublished: '2026-12-23T00:00:00.000Z',
        dateModified: '2026-12-23T00:00:00.000Z',
        keywords: KEYWORDS,
      }),
      image: OG_IMAGE_URL,
      articleSection: 'Performance & Technical SEO',
    },
    getBreadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Blog', path: '/blog' },
      { name: 'Core Web Vitals Explained', path: ARTICLE_PATH },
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
            { label: 'Core Web Vitals Explained' },
          ]}
        />

        <article className="space-y-12 max-w-4xl">
          {/* Header */}
          <header className="space-y-5 pb-8 border-b border-[var(--border-hairline)]">
            <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] font-medium text-[var(--text-secondary)]">
                <Zap className="w-3.5 h-3.5 text-emerald-500" />
                Performance &amp; UX Guide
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
                11 min read
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-[var(--text-primary)] leading-[1.15]">
              Core Web Vitals Explained: How Website Speed and User Experience Affect SEO
            </h1>

            <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
              {META_DESCRIPTION}
            </p>

            <ArticleShareBar url={ARTICLE_URL} title={META_TITLE} />

            <ArticleFigure
              src="/blog/core-web-vitals/hero.jpg"
              alt="Editorial visualization of Core Web Vitals telemetry rings representing LCP loading speed, INP responsiveness, and CLS visual stability"
              caption="Core Web Vitals evaluate loading performance (LCP), interactivity (INP), and visual stability (CLS) across real user visits."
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
              A website can have excellent content, strong backlinks, and perfectly optimized metadata, yet still deliver a frustrating experience to visitors. Slow-loading pages, unexpected layout shifts, and unresponsive buttons can make users leave before they even interact with your content.
            </p>
            <p>
              This is where Core Web Vitals come in. Core Web Vitals are Google&apos;s user experience metrics designed to measure loading performance, interactivity, and visual stability. In this guide, we&apos;ll explain how each metric works, what causes poor scores, and how to improve website performance without sacrificing functionality or design.
            </p>
          </section>

          {/* What are CWV */}
          <section id="what-are-cwv" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              What are Core Web Vitals?
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Core Web Vitals are a set of performance metrics used to evaluate real-world page experience across three primary dimensions:
            </p>
            <ul className="space-y-2 pl-5 list-disc text-base text-[var(--text-secondary)]">
              <li>
                <strong className="text-[var(--text-primary)]">Largest Contentful Paint (LCP):</strong> loading performance.
              </li>
              <li>
                <strong className="text-[var(--text-primary)]">Interaction to Next Paint (INP):</strong> responsiveness.
              </li>
              <li>
                <strong className="text-[var(--text-primary)]">Cumulative Layout Shift (CLS):</strong> visual stability.
              </li>
            </ul>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Google uses Core Web Vitals as part of its broader page experience considerations. However, good scores alone do not guarantee higher search rankings.
            </p>
          </section>

          {/* 1. LCP */}
          <section id="lcp" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              1. Largest Contentful Paint (LCP)
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              LCP measures how quickly the largest visible content element renders within the viewport. This is often a hero image, main heading, banner, or large content block.
            </p>
            <LcpRenderingDiagram />

            <div className="overflow-x-auto rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">Performance</th>
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">LCP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  <tr><td className="py-3 px-4 font-medium text-emerald-500">Good</td><td className="py-3 px-4 text-[var(--text-secondary)]">2.5 seconds or less</td></tr>
                  <tr><td className="py-3 px-4 font-medium text-amber-500">Needs improvement</td><td className="py-3 px-4 text-[var(--text-secondary)]">2.5 to 4 seconds</td></tr>
                  <tr><td className="py-3 px-4 font-medium text-rose-500">Poor</td><td className="py-3 px-4 text-[var(--text-secondary)]">More than 4 seconds</td></tr>
                </tbody>
              </table>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">What causes poor LCP?</h3>
                <ul className="space-y-1.5 text-sm text-[var(--text-secondary)] list-disc pl-4">
                  <li>Slow server response times</li>
                  <li>Large unoptimized images</li>
                  <li>Render-blocking CSS and JavaScript</li>
                  <li>Excessive third-party scripts</li>
                  <li>Poor caching strategies and slow font loading</li>
                </ul>
              </div>
              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">How to improve LCP</h3>
                <ul className="space-y-1.5 text-sm text-[var(--text-secondary)] list-disc pl-4">
                  <li>Serve responsive WebP or AVIF images</li>
                  <li>Use fast hosting, CDN caching, and lean queries</li>
                  <li>Prioritize above-the-fold images (avoid lazy-loading LCP)</li>
                  <li>Remove unnecessary render-blocking scripts</li>
                </ul>
              </div>
            </div>
          </section>

          {/* 2. INP */}
          <section id="inp" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              2. Interaction to Next Paint (INP)
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              INP measures how responsive a webpage is to user interactions throughout a visitor&apos;s session, such as clicking a navigation menu, opening a dropdown, submitting a form, adding an item to a cart, or switching between tabs.
            </p>
            <InpEventLoopDiagram />

            <div className="overflow-x-auto rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">Performance</th>
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">INP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  <tr><td className="py-3 px-4 font-medium text-emerald-500">Good</td><td className="py-3 px-4 text-[var(--text-secondary)]">200 milliseconds or less</td></tr>
                  <tr><td className="py-3 px-4 font-medium text-amber-500">Needs improvement</td><td className="py-3 px-4 text-[var(--text-secondary)]">200 to 500 milliseconds</td></tr>
                  <tr><td className="py-3 px-4 font-medium text-rose-500">Poor</td><td className="py-3 px-4 text-[var(--text-secondary)]">More than 500 milliseconds</td></tr>
                </tbody>
              </table>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">What causes poor INP?</h3>
                <ul className="space-y-1.5 text-sm text-[var(--text-secondary)] list-disc pl-4">
                  <li>Long-running JavaScript tasks blocking the main thread</li>
                  <li>Excessive event handlers and heavy DOM updates</li>
                  <li>Large framework bundles</li>
                  <li>Third-party analytics, ads, and chat widgets</li>
                </ul>
              </div>
              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">How to improve INP</h3>
                <ul className="space-y-1.5 text-sm text-[var(--text-secondary)] list-disc pl-4">
                  <li>Break up long JavaScript tasks</li>
                  <li>Minimize unnecessary component re-renders</li>
                  <li>Keep click handlers and state updates lightweight</li>
                  <li>Audit and defer non-critical third-party scripts</li>
                </ul>
              </div>
            </div>
          </section>

          {/* 3. CLS */}
          <section id="cls" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              3. Cumulative Layout Shift (CLS)
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              CLS measures unexpected visual movement during the lifetime of a webpage. Imagine clicking a button just as an advertisement or banner loads above it, pushing the button downward so you accidentally click something else.
            </p>
            <ClsLayoutShiftDiagram />

            <div className="overflow-x-auto rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">Performance</th>
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">CLS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  <tr><td className="py-3 px-4 font-medium text-emerald-500">Good</td><td className="py-3 px-4 text-[var(--text-secondary)]">0.1 or less</td></tr>
                  <tr><td className="py-3 px-4 font-medium text-amber-500">Needs improvement</td><td className="py-3 px-4 text-[var(--text-secondary)]">0.1 to 0.25</td></tr>
                  <tr><td className="py-3 px-4 font-medium text-rose-500">Poor</td><td className="py-3 px-4 text-[var(--text-secondary)]">More than 0.25</td></tr>
                </tbody>
              </table>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">What causes poor CLS?</h3>
                <ul className="space-y-1.5 text-sm text-[var(--text-secondary)] list-disc pl-4">
                  <li>Images or embeds without reserved dimensions</li>
                  <li>Dynamically injected ads or banners above content</li>
                  <li>Late-loading web fonts causing text reflow</li>
                  <li>Missing placeholders for asynchronous UI</li>
                </ul>
              </div>
              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">How to improve CLS</h3>
                <ul className="space-y-1.5 text-sm text-[var(--text-secondary)] list-disc pl-4">
                  <li>Set explicit width, height, or aspect-ratio on media</li>
                  <li>Use skeleton loaders or fixed containers for async UI</li>
                  <li>Optimize font loading with font-display and fallback metrics</li>
                  <li>Avoid inserting elements above existing viewport content</li>
                </ul>
              </div>
            </div>
          </section>

          {/* Interactive Threshold Checker */}
          <section id="interactive-checker" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-500">
              <Gauge className="w-4 h-4" />
              Interactive Tool
            </div>
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              Core Web Vitals Interactive Performance Checker
            </h2>
            <CoreWebVitalsChecker />

            <div className="overflow-x-auto rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">Metric</th>
                    <th className="py-3 px-4 font-semibold text-emerald-500">Good</th>
                    <th className="py-3 px-4 font-semibold text-amber-500">Needs improvement</th>
                    <th className="py-3 px-4 font-semibold text-rose-500">Poor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {SUMMARY_THRESHOLDS.map((row) => (
                    <tr key={row.metric}>
                      <td className="py-3 px-4 font-mono font-semibold text-[var(--text-primary)]">{row.metric}</td>
                      <td className="py-3 px-4 text-[var(--text-secondary)]">{row.good}</td>
                      <td className="py-3 px-4 text-[var(--text-secondary)]">{row.needsImprovement}</td>
                      <td className="py-3 px-4 text-[var(--text-secondary)]">{row.poor}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Lab vs Field Data */}
          <section id="lab-vs-field" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              Lab Data vs Field Data: What&apos;s the Difference?
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              <strong className="text-[var(--text-primary)]">Lab data</strong> is collected in a controlled testing environment (such as Lighthouse or local profiling) to reproduce bottlenecks and compare builds. <strong className="text-[var(--text-primary)]">Field data</strong> comes from real user visits across actual devices, browsers, and network speeds. Google&apos;s Core Web Vitals assessment primarily uses field data evaluated at the 75th percentile of page visits, which is why both measurements matter.
            </p>
          </section>

          {/* 7 Tools */}
          <section id="measurement-tools" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              7 Tools to Measure and Improve Website Performance
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {TOOLS.map((tool) => (
                <div
                  key={tool.num}
                  className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                      {tool.num}. {tool.name}
                    </h3>
                    {tool.href && (
                      <a
                        href={tool.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open ${tool.name}`}
                        className="text-emerald-500 hover:underline inline-flex items-center gap-1 text-xs shrink-0"
                      >
                        Visit
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{tool.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Modern JS & Next.js */}
          <section id="modern-js-cwv" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              Why Core Web Vitals Matter for Modern JavaScript Websites
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Frameworks such as React and Next.js make rich interfaces easier to build, but they do not automatically make applications fast. Large client bundles, delayed hydration, and unoptimized images can hurt both{' '}
              <Link href="/blog/javascript-seo" className="text-emerald-500 hover:underline font-medium">
                JavaScript SEO crawlability
              </Link>{' '}
              and Core Web Vitals. For Next.js applications, prioritize server-side rendering or static generation for public pages, optimize images, dynamically import non-critical components, load fonts efficiently, and keep client components minimal.
            </p>
          </section>

          {/* Connection to SEO, AEO & GEO */}
          <section id="seo-aeo-geo" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-500">
              <Layers className="w-4 h-4" />
              Search Architecture
            </div>
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              How Core Web Vitals Connect With SEO, AEO and GEO
            </h2>
            <ul className="space-y-2.5 pl-5 list-disc text-base text-[var(--text-secondary)]">
              <li>
                <strong className="text-[var(--text-primary)]">SEO:</strong> Page experience, loading speed, and visual stability support overall site quality.
              </li>
              <li>
                <strong className="text-[var(--text-primary)]">AEO:</strong> Fast, accessible pages help visitors reach direct answers immediately without layout friction.
              </li>
              <li>
                <strong className="text-[var(--text-primary)]">GEO:</strong> Reliable HTML delivery and low-latency responses are part of the broader technical foundation discussed in our{' '}
                <Link href="/blog/seo-vs-aeo-vs-geo" className="text-emerald-500 hover:underline font-medium">
                  SEO vs AEO vs GEO guide
                </Link>.
              </li>
            </ul>
            <p className="text-sm text-[var(--text-muted)]">
              Core Web Vitals do not directly guarantee AI citations or answer engine visibility; they are one part of a larger technical foundation.
            </p>
          </section>

          {/* Checklist */}
          <section id="checklist" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              Website Performance Optimization Checklist
            </h2>
            <CoreWebVitalsChecklist />
          </section>

          {/* How OverlaySEO Helps */}
          <section id="how-overlayseo-helps" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              How OverlaySEO Helps With Website Optimization
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Website optimization involves more than checking whether a page contains the right keywords.{' '}
              <Link href="/" className="text-emerald-500 hover:underline font-medium">
                OverlaySEO
              </Link>{' '}
              brings technical structure, metadata, content intelligence, and user-experience workflows into one platform so you can inspect pages in{' '}
              <Link href="/dashboard/tool" className="text-emerald-500 hover:underline font-medium">
                Visual Studio
              </Link>{' '}
              and identify technical opportunities across your workspace.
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
              Website speed, responsiveness, and visual stability are not optional details. They are essential parts of a good digital experience. Measure them, understand the bottlenecks, and improve the experience based on real user data.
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
                href="/blog/schema-markup-for-ai-search"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                Schema Markup Guide
              </Link>
            </div>
          </section>

          <ArticleFooterNav
            prev={{
              href: '/blog/schema-markup-for-ai-search',
              label: 'Previous Guide',
              title: 'Schema Markup for AI Search: How Structured Data Helps Search Engines Understand Your Website',
            }}
            next={{
              href: '/blog/why-google-not-indexing-pages',
              label: 'Next Guide',
              title: 'Why Is Google Not Indexing Your Pages? 12 Common SEO Problems and Fixes',
            }}
          />
        </article>
      </GuideContainer>
    </PublicLayout>
  );
}

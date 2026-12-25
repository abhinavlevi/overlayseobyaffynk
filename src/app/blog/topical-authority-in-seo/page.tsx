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
  Network,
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
import { TopicalAuthorityChecklist } from '@/components/blog/TopicalAuthorityChecklist';
import {
  ThreePillarClusterDiagram,
  TopicClusterDiagram,
} from '@/components/blog/ArticleDiagrams';
import { SITE_URL, buildPageMetadata } from '@/lib/seo/siteConfig';
import { getArticleSchema, getBreadcrumbSchema, getFaqSchema } from '@/lib/seo/schema';

const ARTICLE_PATH = '/blog/topical-authority-in-seo';
const ARTICLE_URL = `${SITE_URL}${ARTICLE_PATH}`;
const OG_IMAGE_URL = `${SITE_URL}/og/topical-authority-in-seo-og.png`;
const META_TITLE = 'Topical Authority in SEO: Topic Clusters & Strategy Guide (2027)';
const META_DESCRIPTION =
  'Learn what topical authority is in SEO, how topic clusters and internal linking work, and how to build a connected content library for search and AI discovery.';
const KEYWORDS = [
  'Topical authority in SEO',
  'topic clusters SEO',
  'pillar page strategy',
  'internal linking architecture',
  'content mapping SEO',
  'SEO AEO GEO strategy',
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
    publishedTime: '2026-12-24T00:00:00.000Z',
    modifiedTime: '2026-12-24T00:00:00.000Z',
    authors: ['Affynk'],
    tags: KEYWORDS,
    images: [
      {
        url: OG_IMAGE_URL,
        width: 1200,
        height: 630,
        alt: 'Topical Authority in SEO: How to Build a Website Google Can Understand and Trust',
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

const ADVANTAGES = [
  {
    num: '1',
    title: 'More opportunities to rank for related searches',
    desc: 'A comprehensive content library addresses multiple queries within a subject, with each article serving a distinct search intent.',
  },
  {
    num: '2',
    title: 'Better internal linking',
    desc: 'Related articles reference one another naturally, helping visitors explore deeper and helping crawlers navigate your site.',
  },
  {
    num: '3',
    title: 'Stronger content organization',
    desc: 'Topic clusters create a logical relationship between broad pillar guides and detailed subtopic resources.',
  },
  {
    num: '4',
    title: 'More comprehensive visitor experiences',
    desc: 'Someone reading about Google indexing often needs sitemaps, canonicals, and JavaScript rendering next. Connected resources answer those follow-up questions.',
  },
  {
    num: '5',
    title: 'A better foundation for AI discovery',
    desc: 'Clear structures, descriptive headings, and consistent terminology make your library easier for automated retrieval systems to interpret, though topical authority never guarantees AI citations.',
  },
];

const SUBTOPIC_ROWS = [
  { main: 'Crawling', supporting: 'Robots.txt, crawlability, crawler access' },
  { main: 'Indexing', supporting: 'Noindex, canonical tags, sitemaps' },
  { main: 'Performance', supporting: 'LCP, INP, CLS, caching' },
  { main: 'Structured data', supporting: 'JSON-LD, Schema.org, entity markup' },
  { main: 'Architecture', supporting: 'Internal linking, URL structure, breadcrumbs' },
];

const CONTENT_MAP_ROWS = [
  { topic: 'SEO vs AEO vs GEO', url: '/blog/seo-vs-aeo-vs-geo', intent: 'Informational' },
  { topic: 'AI Search Visibility', url: '/blog/how-to-get-website-visible-in-ai-search', intent: 'Informational' },
  { topic: 'JavaScript SEO', url: '/blog/javascript-seo', intent: 'Informational' },
  { topic: 'Schema Markup', url: '/blog/schema-markup-for-ai-search', intent: 'Informational' },
  { topic: 'Core Web Vitals', url: '/blog/core-web-vitals-explained', intent: 'Informational' },
  { topic: 'Google Indexing', url: '/blog/why-google-not-indexing-pages', intent: 'Informational' },
  { topic: 'Keyword Cannibalization', url: '/blog/keyword-cannibalization', intent: 'Informational' },
];

const MEASURE_INDICATORS = [
  { num: '1', title: 'Organic impressions', desc: 'Use Google Search Console to see whether impressions grow across related queries in your target subject.' },
  { num: '2', title: 'Organic clicks', desc: 'Monitor whether rising impressions translate into actual visits.' },
  { num: '3', title: 'Keyword coverage', desc: 'Track how many relevant search terms within your chosen subject your content appears for.' },
  { num: '4', title: 'Page-level performance', desc: 'Identify which cluster pages attract visitors and which need stronger examples or updates.' },
  { num: '5', title: 'Internal link coverage', desc: 'Verify that supporting articles link cleanly back to pillar guides and sibling resources.' },
  { num: '6', title: 'Conversions', desc: 'Measure whether organic visitors sign up, inspect a site, or become customers rather than chasing traffic alone.' },
];

const MISTAKES = [
  { title: '1. Publishing unrelated content', desc: 'Writing about every trending keyword dilutes focus instead of building a coherent library.' },
  { title: '2. Targeting the same intent repeatedly', desc: 'Multiple articles answering identical questions create overlap and keyword cannibalization.' },
  { title: '3. Prioritizing quantity over usefulness', desc: 'Publishing frequently never replaces depth, accuracy, and original examples.' },
  { title: '4. Ignoring internal links', desc: 'Related articles should never sit isolated without contextual links connecting them.' },
  { title: '5. Creating artificial topic clusters', desc: 'Do not force unrelated subjects under one category just to draw a diagram.' },
  { title: '6. Ignoring content updates', desc: 'Outdated technical examples reduce the trust and usefulness of otherwise strong guides.' },
  { title: '7. Expecting immediate rankings', desc: 'Building a meaningful content library compounds over time alongside technical health.' },
];

const FAQS: FaqItem[] = [
  {
    q: 'What is topical authority in SEO?',
    a: "Topical authority describes a website's depth, relevance, and usefulness within a particular subject area. It is not a single official Google ranking score.",
  },
  {
    q: 'How many articles are needed to build topical authority?',
    a: 'There is no fixed number. A small collection of comprehensive, relevant articles can be more useful than dozens of repetitive posts.',
  },
  {
    q: 'Does topical authority improve Google rankings?',
    a: 'Comprehensive, relevant content can help a website address more search queries and provide useful information. However, topical authority alone does not guarantee rankings.',
  },
  {
    q: 'What is the difference between topical authority and domain authority?',
    a: 'Topical authority concerns subject-specific relevance and depth across your content. Domain Authority is a third-party SEO metric, not a Google ranking factor.',
  },
  {
    q: 'What is a topic cluster?',
    a: 'A topic cluster is a group of related articles organized around a broader subject, usually connected through internal links between a pillar page and supporting subtopic guides.',
  },
  {
    q: 'Does internal linking help topical authority?',
    a: 'Internal linking helps visitors and crawlers discover related content and understand website structure. It is an important part of a well-organized content strategy.',
  },
  {
    q: 'Does topical authority matter for AI search?',
    a: 'Comprehensive, accurate, clearly structured content can support discoverability across different search experiences. However, no particular topic-cluster structure guarantees AI citations.',
  },
];

const TOC_ITEMS = [
  { id: 'what-is-topical-authority', label: 'What is Topical Authority?' },
  { id: 'why-it-matters', label: 'Why It Matters for Modern SEO' },
  { id: 'topic-clusters', label: 'What Are Topic Clusters?' },
  { id: 'step-by-step', label: '7 Steps to Build Topical Authority' },
  { id: 'overlayseo-clusters', label: 'Example: SEO, AEO & GEO Clusters' },
  { id: 'how-to-measure', label: 'How to Measure Topical Authority' },
  { id: 'common-mistakes', label: '7 Common Mistakes' },
  { id: 'seo-aeo-geo', label: 'Topical Authority in SEO, AEO & GEO' },
  { id: 'checklist', label: 'Topical Authority Checklist' },
  { id: 'how-overlayseo-helps', label: 'How OverlaySEO Helps' },
  { id: 'faq', label: 'Frequently Asked Questions' },
];

export default function TopicalAuthorityInSeoPage() {
  const schemas = [
    {
      ...getArticleSchema({
        headline: 'Topical Authority in SEO: How to Build a Website Google Can Understand and Trust',
        description: META_DESCRIPTION,
        path: ARTICLE_PATH,
        datePublished: '2026-12-24T00:00:00.000Z',
        dateModified: '2026-12-24T00:00:00.000Z',
        keywords: KEYWORDS,
      }),
      image: OG_IMAGE_URL,
      articleSection: 'Content Strategy & Topical Authority',
    },
    getBreadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Blog', path: '/blog' },
      { name: 'Topical Authority in SEO', path: ARTICLE_PATH },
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
            { label: 'Topical Authority in SEO' },
          ]}
        />

        <article className="space-y-12 max-w-4xl">
          {/* Header */}
          <header className="space-y-5 pb-8 border-b border-[var(--border-hairline)]">
            <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] font-medium text-[var(--text-secondary)]">
                <Network className="w-3.5 h-3.5 text-sky-500" />
                Topic Clusters &amp; Depth
              </span>
              <span className="inline-flex items-center gap-1">
                <UserCheck className="w-3.5 h-3.5" />
                Affynk Editorial Team
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                Published Dec 24, 2026
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                12 min read
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-[var(--text-primary)] leading-[1.15]">
              Topical Authority in SEO: How to Build a Website Google Can Understand and Trust
            </h1>

            <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
              {META_DESCRIPTION}
            </p>

            <ArticleShareBar url={ARTICLE_URL} title={META_TITLE} />

            <ArticleFigure
              src="/blog/topical-authority/hero.jpg"
              alt="Editorial illustration of three interconnected topic cluster networks covering Technical SEO, AEO, and GEO"
              caption="Topic clusters connect broad pillar resources with deep subtopic guides so users and search engines can navigate your expertise."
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
              Why do some websites consistently appear across dozens of searches within the same subject, while others struggle to rank even after publishing hundreds of articles?
            </p>
            <p>
              One important concept behind a strong content strategy is <strong className="text-[var(--text-primary)]">topical authority</strong>. Instead of publishing random articles around isolated keywords, successful websites build connected collections of useful information around specific subjects. This approach is increasingly valuable as both search engines and AI-powered discovery systems evaluate relationships between pages.
            </p>
          </section>

          {/* What is Topical Authority */}
          <section id="what-is-topical-authority" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              What is Topical Authority?
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Topical authority refers to a website&apos;s demonstrated depth, relevance, and usefulness within a particular subject area. Compare two hypothetical websites covering technical SEO:
            </p>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">Website A (Scattered coverage)</h3>
                <ul className="space-y-1.5 text-sm text-[var(--text-secondary)] list-disc pl-4">
                  <li>One article about SEO</li>
                  <li>One article about backlinks</li>
                  <li>One article about website design</li>
                  <li>One article about social media marketing</li>
                </ul>
              </div>
              <div className="p-5 rounded-xl border border-emerald-500/30 bg-emerald-500/5 space-y-2">
                <h3 className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">Website B (Focused depth)</h3>
                <ul className="space-y-1.5 text-sm text-[var(--text-secondary)] list-disc pl-4">
                  <li>A complete technical SEO guide</li>
                  <li>JavaScript SEO &amp; rendering</li>
                  <li>Google indexing &amp; XML sitemaps</li>
                  <li>Schema markup, Core Web Vitals &amp; internal linking</li>
                </ul>
              </div>
            </div>

            <p className="text-sm text-[var(--text-muted)]">
              Publishing more articles does not automatically establish topical authority; content quality, usefulness, and relevance still matter, and Google does not publish an official topical authority score.
            </p>
          </section>

          {/* Why It Matters */}
          <section id="why-it-matters" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              Why Topical Authority Matters for Modern SEO
            </h2>
            <div className="space-y-3">
              {ADVANTAGES.map((item) => (
                <div
                  key={item.num}
                  className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-1.5"
                >
                  <h3 className="text-base font-semibold text-[var(--text-primary)]">
                    {item.num}. {item.title}
                  </h3>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* What Are Topic Clusters */}
          <section id="topic-clusters" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              What Are Topic Clusters?
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Topic clusters are groups of related pages organized around a central subject: a <strong className="text-[var(--text-primary)]">pillar page</strong> covering the broader topic, <strong className="text-[var(--text-primary)]">cluster pages</strong> exploring specific subtopics in depth, and <strong className="text-[var(--text-primary)]">internal links</strong> connecting them together.
            </p>
            <TopicClusterDiagram />
          </section>

          {/* Step by Step */}
          <section id="step-by-step" className="scroll-mt-24 space-y-6 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              How to Build Topical Authority Step by Step
            </h2>

            <div className="space-y-4">
              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">Step 1: Choose your primary subject</h3>
                <p className="text-sm text-[var(--text-secondary)]">
                  Start with subjects matching your business, audience, and expertise (for example, Technical SEO, AEO, GEO, and website performance) rather than trying to cover every topic at once.
                </p>
              </div>

              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-3">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">Step 2: Research related subtopics</h3>
                <div className="overflow-x-auto rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-[var(--border-hairline)]">
                        <th className="py-2.5 px-3 font-semibold text-[var(--text-primary)]">Main topic</th>
                        <th className="py-2.5 px-3 font-semibold text-[var(--text-primary)]">Supporting topics</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-hairline)]">
                      {SUBTOPIC_ROWS.map((r) => (
                        <tr key={r.main}>
                          <td className="py-2.5 px-3 font-medium text-[var(--text-primary)]">{r.main}</td>
                          <td className="py-2.5 px-3 text-[var(--text-secondary)]">{r.supporting}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">Step 3: Understand search intent</h3>
                <p className="text-sm text-[var(--text-secondary)]">
                  Distinguish queries with different user needs (for example, &quot;What is schema markup?&quot; vs &quot;How to implement JSON-LD&quot; vs &quot;Schema testing tools&quot;) so you answer the actual question cleanly.
                </p>
              </div>

              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-3">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">Step 4: Create a content map</h3>
                <p className="text-sm text-[var(--text-secondary)]">
                  Map each topic to one intended URL before writing to prevent{' '}
                  <Link href="/blog/keyword-cannibalization" className="text-emerald-500 hover:underline font-medium">
                    keyword cannibalization
                  </Link>
                  :
                </p>
                <div className="overflow-x-auto rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-[var(--border-hairline)]">
                        <th className="py-2.5 px-3 font-semibold text-[var(--text-primary)]">Topic</th>
                        <th className="py-2.5 px-3 font-semibold text-[var(--text-primary)]">URL</th>
                        <th className="py-2.5 px-3 font-semibold text-[var(--text-primary)]">Intent</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-hairline)]">
                      {CONTENT_MAP_ROWS.map((r) => (
                        <tr key={r.url}>
                          <td className="py-2.5 px-3 font-medium text-[var(--text-primary)]">{r.topic}</td>
                          <td className="py-2.5 px-3 font-mono text-emerald-600 dark:text-emerald-400">
                            <Link href={r.url} className="hover:underline">
                              {r.url}
                            </Link>
                          </td>
                          <td className="py-2.5 px-3 text-[var(--text-secondary)]">{r.intent}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">Step 5: Publish genuinely useful content</h3>
                <p className="text-sm text-[var(--text-secondary)]">
                  Include clear introductions, practical examples, step-by-step instructions, helpful tables, FAQs, and links to related guides. Depth and usefulness matter far more than article count.
                </p>
              </div>

              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">Step 6: Build meaningful internal links</h3>
                <p className="text-sm text-[var(--text-secondary)]">
                  Link naturally using descriptive anchor text, such as linking from{' '}
                  <Link href="/blog/javascript-seo" className="text-emerald-500 hover:underline font-medium">
                    JavaScript SEO
                  </Link>{' '}
                  to{' '}
                  <Link href="/blog/core-web-vitals-explained" className="text-emerald-500 hover:underline font-medium">
                    Core Web Vitals
                  </Link>{' '}
                  when discussing client-side performance.
                </p>
              </div>

              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">Step 7: Keep your content updated</h3>
                <p className="text-sm text-[var(--text-secondary)]">
                  Review articles periodically for outdated recommendations, broken links, and changes in search engine documentation. Only update modification dates when meaningful changes are made.
                </p>
              </div>
            </div>
          </section>

          {/* OverlaySEO Topic Clusters */}
          <section id="overlayseo-clusters" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              Example: Building an SEO, AEO &amp; GEO Topic Cluster for OverlaySEO
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Rather than publishing unrelated marketing posts, OverlaySEO organizes its editorial library around three connected clusters: Technical SEO, Answer Engine Optimization (AEO), and Generative Engine Optimization (GEO).
            </p>
            <ThreePillarClusterDiagram />
          </section>

          {/* How to Measure */}
          <section id="how-to-measure" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              How to Measure Topical Authority
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {MEASURE_INDICATORS.map((m) => (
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
          </section>

          {/* Common Mistakes */}
          <section id="common-mistakes" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-500">
              <AlertTriangle className="w-4 h-4" />
              Avoid These Pitfalls
            </div>
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              7 Common Topical Authority Mistakes
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {MISTAKES.map((m) => (
                <div
                  key={m.title}
                  className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-1.5"
                >
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">{m.title}</h3>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{m.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* SEO, AEO & GEO */}
          <section id="seo-aeo-geo" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-500">
              <Layers className="w-4 h-4" />
              Unified Discovery
            </div>
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              Topical Authority in the Age of SEO, AEO and GEO
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              A strong topical content strategy supports{' '}
              <Link href="/blog/seo-vs-aeo-vs-geo" className="text-emerald-500 hover:underline font-medium">
                SEO, AEO, and GEO
              </Link>{' '}
              together through clear subject coverage, structured explanations, descriptive titles, logical internal linking, consistent entity terminology, and accessible website architecture. There is no guaranteed formula for appearing in AI-generated answers, but building a clear, well-connected library is a durable long-term strategy.
            </p>
          </section>

          {/* Checklist */}
          <section id="checklist" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              Topical Authority Checklist
            </h2>
            <TopicalAuthorityChecklist />
          </section>

          {/* How OverlaySEO Helps */}
          <section id="how-overlayseo-helps" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              How OverlaySEO Helps Build a Stronger Content Foundation
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Building topical authority requires understanding how your pages are structured, how they connect, and where optimization opportunities exist.{' '}
              <Link href="/" className="text-emerald-500 hover:underline font-medium">
                OverlaySEO
              </Link>{' '}
              brings SEO, AEO, and GEO inspection workflows into one workspace so you can inspect live URLs in{' '}
              <Link href="/dashboard/tool" className="text-emerald-500 hover:underline font-medium">
                Visual Studio
              </Link>
              , review metadata and headings, evaluate internal links, and connect useful information into a clear resource.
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
              Strong websites are built around connected knowledge, not disconnected articles. Choose your subjects carefully, cover them meaningfully, connect related pages, and keep improving your content as your audience and industry evolve.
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
                href="/blog"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                Browse All Guides
              </Link>
            </div>
          </section>

          <ArticleFooterNav
            prev={{
              href: '/blog/keyword-cannibalization',
              label: 'Previous Guide',
              title: 'Keyword Cannibalization: Why Your Own Website Pages Are Competing Against Each Other',
            }}
            next={{
              href: '/blog/robots-txt-vs-xml-sitemap',
              label: 'Next Guide',
              title: "Robots.txt vs XML Sitemap: What's the Difference and How to Use Both for SEO?",
            }}
          />
        </article>
      </GuideContainer>
    </PublicLayout>
  );
}

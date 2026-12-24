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
  GitMerge,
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
import { KeywordCannibalizationChecklist } from '@/components/blog/KeywordCannibalizationChecklist';
import { CannibalizationConsolidationDiagram } from '@/components/blog/ArticleDiagrams';
import { SITE_URL, buildPageMetadata } from '@/lib/seo/siteConfig';
import { getArticleSchema, getBreadcrumbSchema, getFaqSchema } from '@/lib/seo/schema';

const ARTICLE_PATH = '/blog/keyword-cannibalization';
const ARTICLE_URL = `${SITE_URL}${ARTICLE_PATH}`;
const OG_IMAGE_URL = `${SITE_URL}/og/keyword-cannibalization-og.png`;
const META_TITLE = 'Keyword Cannibalization: How to Find & Fix Competing Pages (2027)';
const META_DESCRIPTION =
  'Learn what keyword cannibalization is, 6 warning signs, how to find competing URLs in Search Console, and how to consolidate or differentiate search intent.';
const KEYWORDS = [
  'Keyword cannibalization',
  'how to fix keyword cannibalization',
  'keyword mapping SEO',
  'competing pages SEO',
  'search intent differentiation',
  'keyword cannibalization vs duplicate content',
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
        alt: 'Keyword Cannibalization: Why Your Own Website Pages Are Competing Against Each Other',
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

const IMPACTS = [
  {
    num: '1',
    title: 'Search visibility becomes inconsistent',
    desc: 'Google may display different URLs from your website for the same query over time, making it harder to build stable visibility around a priority topic.',
  },
  {
    num: '2',
    title: 'Backlinks and authority become distributed',
    desc: 'External websites may link to three separate overlapping guides instead of concentrating their references on one authoritative resource.',
  },
  {
    num: '3',
    title: 'Internal linking becomes confusing',
    desc: 'Different pages on your site end up linking to different competing versions, diluting your internal hierarchy.',
  },
  {
    num: '4',
    title: 'Content maintenance becomes harder',
    desc: 'Updating three articles that explain the same concept leads to inconsistent examples, outdated facts, and conflicting recommendations.',
  },
  {
    num: '5',
    title: 'Conversion opportunities may be lost',
    desc: 'If a general informational article outranks or competes with a commercial-intent product page, visitors may land on a page without the right next step.',
  },
];

const SIGNS = [
  { num: '1', title: 'Multiple URLs appear for the same important query', desc: 'Different pages from your website repeatedly appear for the same search term.' },
  { num: '2', title: 'Rankings fluctuate between similar pages', desc: 'Your pages alternate in search results without an obvious technical change.' },
  { num: '3', title: 'Several articles have almost identical titles', desc: 'Your content library contains multiple posts targeting nearly identical phrasing.' },
  { num: '4', title: 'Pages have overlapping search intent', desc: 'Different URLs answer essentially the same underlying question.' },
  { num: '5', title: 'Internal links point to competing pages', desc: 'Your site lacks a single clear primary destination for an important topic.' },
  { num: '6', title: 'One page loses visibility after publishing a similar article', desc: 'This can be a useful clue, though broader ranking shifts should also be checked.' },
];

const KEYWORD_MAP_ROWS = [
  { url: '/seo-tools', keyword: 'SEO tools', intent: 'Commercial', audience: 'Businesses' },
  { url: '/seo-guide', keyword: 'SEO guide', intent: 'Informational', audience: 'Beginners' },
  { url: '/seo-audit', keyword: 'SEO audit tool', intent: 'Commercial', audience: 'Website owners' },
];

const VS_DUPLICATE_ROWS = [
  {
    cannibalization: 'Multiple pages compete for similar search intent',
    duplicate: 'Multiple pages contain substantially similar content',
  },
  {
    cannibalization: 'Focuses on query and page competition',
    duplicate: 'Focuses on content duplication',
  },
  {
    cannibalization: 'Pages may contain completely different wording',
    duplicate: 'Pages contain identical or near-identical information',
  },
  {
    cannibalization: 'May require intent differentiation or consolidation',
    duplicate: 'May require canonicalization or consolidation',
  },
];

const FAQS: FaqItem[] = [
  {
    q: 'Is keyword cannibalization always bad?',
    a: 'No. Multiple pages can rank for similar keywords without creating a problem, especially when they serve different search intents (for example, an informational guide and a product landing page).',
  },
  {
    q: 'Does Google penalize keyword cannibalization?',
    a: 'Google does not have a specific keyword cannibalization penalty. The issue is generally about relevance, page selection, and content strategy.',
  },
  {
    q: 'Should I delete pages affected by cannibalization?',
    a: 'Not automatically. Consider improving, differentiating, consolidating, or redirecting pages depending on their value and purpose.',
  },
  {
    q: 'Can two pages target the same keyword?',
    a: 'Yes, but they should ideally serve different purposes or audiences. Avoid publishing multiple pages that simply repeat the same answer.',
  },
  {
    q: 'How can I identify keyword cannibalization in Google Search Console?',
    a: 'Filter the Performance report by a query, then inspect the Pages tab to identify which URLs receive impressions and clicks for that query over time.',
  },
  {
    q: 'Do canonical tags fix keyword cannibalization?',
    a: 'Canonical tags help consolidate duplicate or substantially similar URL signals. They are not a universal solution for competing pages that have different content and overlapping intent.',
  },
];

const TOC_ITEMS = [
  { id: 'what-is-cannibalization', label: 'What is Keyword Cannibalization?' },
  { id: 'how-it-affects-seo', label: 'How It Affects SEO' },
  { id: 'six-signs', label: '6 Common Signs' },
  { id: 'how-to-find', label: 'How to Find Competing Pages' },
  { id: 'how-to-fix', label: 'How to Fix Cannibalization' },
  { id: 'vs-duplicate-content', label: 'Cannibalization vs Duplicate Content' },
  { id: 'prevention', label: 'How to Prevent It' },
  { id: 'checklist', label: 'Prevention & Audit Checklist' },
  { id: 'how-overlayseo-helps', label: 'How OverlaySEO Helps' },
  { id: 'faq', label: 'Frequently Asked Questions' },
];

export default function KeywordCannibalizationPage() {
  const schemas = [
    {
      ...getArticleSchema({
        headline: 'Keyword Cannibalization: Why Your Own Website Pages Are Competing Against Each Other',
        description: META_DESCRIPTION,
        path: ARTICLE_PATH,
        datePublished: '2026-12-24T00:00:00.000Z',
        dateModified: '2026-12-24T00:00:00.000Z',
        keywords: KEYWORDS,
      }),
      image: OG_IMAGE_URL,
      articleSection: 'Content Strategy & Technical SEO',
    },
    getBreadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Blog', path: '/blog' },
      { name: 'Keyword Cannibalization', path: ARTICLE_PATH },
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
            { label: 'Keyword Cannibalization' },
          ]}
        />

        <article className="space-y-12 max-w-4xl">
          {/* Header */}
          <header className="space-y-5 pb-8 border-b border-[var(--border-hairline)]">
            <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] font-medium text-[var(--text-secondary)]">
                <GitMerge className="w-3.5 h-3.5 text-rose-500" />
                Content &amp; Intent Strategy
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
                10 min read
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-[var(--text-primary)] leading-[1.15]">
              Keyword Cannibalization: Why Your Own Website Pages Are Competing Against Each Other
            </h1>

            <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
              {META_DESCRIPTION}
            </p>

            <ArticleShareBar url={ARTICLE_URL} title={META_TITLE} />

            <ArticleFigure
              src="/blog/keyword-cannibalization/hero.jpg"
              alt="Editorial illustration showing three overlapping URLs consolidating into one primary intent hub"
              caption="Consolidating overlapping articles and mapping one clear search intent per URL keeps your pages from competing against each other."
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
              Publishing more content is usually considered a good SEO strategy. More articles mean more opportunities to rank, attract visitors, and answer search queries. But when multiple pages on your website target the same keywords and search intent, your own pages may start competing against each other instead of strengthening your visibility.
            </p>
            <p>
              This is known as <strong className="text-[var(--text-primary)]">keyword cannibalization</strong>. In this guide, we&apos;ll explain what it is, how to identify it, why it happens, and how to fix it without unnecessarily deleting valuable content.
            </p>
          </section>

          {/* What is Keyword Cannibalization */}
          <section id="what-is-cannibalization" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              What is Keyword Cannibalization?
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Keyword cannibalization happens when multiple pages on the same website target the same or very similar search queries and compete to satisfy the same search intent. For example, publishing &quot;Best SEO Tools for Small Businesses&quot;, &quot;Top SEO Tools for Startups&quot;, and &quot;Best SEO Software for Growing Companies&quot; as three separate posts often serves nearly identical intent. The real issue is whether those pages compete without providing distinct value.
            </p>
            <CannibalizationConsolidationDiagram />
          </section>

          {/* How It Affects SEO */}
          <section id="how-it-affects-seo" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              How Keyword Cannibalization Affects SEO
            </h2>
            <div className="space-y-3">
              {IMPACTS.map((item) => (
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

          {/* 6 Signs */}
          <section id="six-signs" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-500">
              <AlertTriangle className="w-4 h-4" />
              Warning Signs
            </div>
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              6 Common Signs of Keyword Cannibalization
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {SIGNS.map((s) => (
                <div
                  key={s.num}
                  className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-1.5"
                >
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                    {s.num}. {s.title}
                  </h3>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>
            <p className="text-sm text-[var(--text-muted)]">
              None of these signs alone proves cannibalization. Always examine search queries, page intent, and performance data together.
            </p>
          </section>

          {/* How to Find */}
          <section id="how-to-find" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              How to Find Keyword Cannibalization Problems
            </h2>
            <div className="space-y-4">
              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">Method 1: Google Search Console</h3>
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
                  , navigate to Performance → Search results, select an important query, and open the Pages tab. If multiple URLs receive impressions and clicks for the same query, inspect whether their intent overlaps.
                </p>
              </div>

              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">Method 2: Search operators</h3>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  Searching <code className="text-xs px-1.5 py-0.5 rounded bg-[var(--bg-canvas)] border border-[var(--border-hairline)]">site:example.com SEO tools</code> reveals pages discussing similar topics, though it is only a discovery aid rather than a ranking diagnostic.
                </p>
              </div>

              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-3">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">Method 3: Build a keyword mapping spreadsheet</h3>
                <div className="overflow-x-auto rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-[var(--border-hairline)]">
                        <th className="py-2.5 px-3 font-semibold text-[var(--text-primary)]">URL</th>
                        <th className="py-2.5 px-3 font-semibold text-[var(--text-primary)]">Primary keyword</th>
                        <th className="py-2.5 px-3 font-semibold text-[var(--text-primary)]">Search intent</th>
                        <th className="py-2.5 px-3 font-semibold text-[var(--text-primary)]">Target audience</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-hairline)]">
                      {KEYWORD_MAP_ROWS.map((r) => (
                        <tr key={r.url}>
                          <td className="py-2.5 px-3 font-mono text-[var(--text-primary)]">{r.url}</td>
                          <td className="py-2.5 px-3 text-[var(--text-secondary)]">{r.keyword}</td>
                          <td className="py-2.5 px-3 text-[var(--text-secondary)]">{r.intent}</td>
                          <td className="py-2.5 px-3 text-[var(--text-secondary)]">{r.audience}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">Method 4: Compare ranking and landing page trends</h3>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  Review impression and click trends over weeks rather than a single day, and check whether competing pages give distinct answers or repeat each other.
                </p>
              </div>
            </div>
          </section>

          {/* How to Fix */}
          <section id="how-to-fix" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              How to Fix Keyword Cannibalization
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-1.5">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">1. Consolidate genuinely overlapping articles</h3>
                <p className="text-sm text-[var(--text-secondary)]">Combine posts serving identical intent into one comprehensive guide, preserving useful examples from both.</p>
              </div>
              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-1.5">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">2. Redirect outdated or redundant pages</h3>
                <p className="text-sm text-[var(--text-secondary)]">Add a permanent 301 redirect from the retired URL to the surviving page only when it genuinely replaces the original content.</p>
              </div>
              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-1.5">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">3. Differentiate search intent</h3>
                <p className="text-sm text-[var(--text-secondary)]">Separate informational (&quot;What is SEO?&quot;), commercial (&quot;Best SEO tools&quot;), and transactional (&quot;SEO audit tool&quot;) pages clearly.</p>
              </div>
              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-1.5">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">4. Improve internal linking</h3>
                <p className="text-sm text-[var(--text-secondary)]">Link supporting posts back to the primary pillar resource using descriptive anchor text.</p>
              </div>
              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-1.5">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">5. Review title tags and headings</h3>
                <p className="text-sm text-[var(--text-secondary)]">Ensure related pages communicate distinct topics rather than nearly identical titles and H1s.</p>
              </div>
              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-1.5">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">6. Use canonical tags carefully</h3>
                <p className="text-sm text-[var(--text-secondary)]">Use canonicals for duplicate or near-duplicate URLs, not as a substitute for fixing overlapping content strategy.</p>
              </div>
            </div>
          </section>

          {/* Cannibalization vs Duplicate Content */}
          <section id="vs-duplicate-content" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-500">
              <Layers className="w-4 h-4" />
              Key Distinction
            </div>
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              Keyword Cannibalization vs Duplicate Content
            </h2>
            <div className="overflow-x-auto rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
                    <th className="py-3.5 px-4 font-semibold text-[var(--text-primary)]">Keyword cannibalization</th>
                    <th className="py-3.5 px-4 font-semibold text-[var(--text-primary)]">Duplicate content</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {VS_DUPLICATE_ROWS.map((row) => (
                    <tr key={row.cannibalization}>
                      <td className="py-3.5 px-4 text-[var(--text-secondary)]">{row.cannibalization}</td>
                      <td className="py-3.5 px-4 text-[var(--text-secondary)]">{row.duplicate}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Prevention */}
          <section id="prevention" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              How to Prevent Keyword Cannibalization on New Websites
            </h2>
            <ul className="grid sm:grid-cols-2 gap-2.5 text-sm text-[var(--text-secondary)]">
              {[
                'Create a keyword map assigning one primary intent per URL',
                'Review existing articles in your content calendar before writing',
                'Maintain an inventory of URLs, target keywords, and publish dates',
                'Define clear topic boundaries and internal link destinations',
                'Search your existing blog before greenlighting similar topics',
                'Track Search Console query and page data regularly',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Checklist */}
          <section id="checklist" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              Keyword Cannibalization Checklist
            </h2>
            <KeywordCannibalizationChecklist />
          </section>

          {/* How OverlaySEO Helps */}
          <section id="how-overlayseo-helps" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              How OverlaySEO Helps With Content Optimization
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              As websites grow from five articles to hundreds of landing pages, guides, and product routes, maintaining a clear content structure becomes harder.{' '}
              <Link href="/" className="text-emerald-500 hover:underline font-medium">
                OverlaySEO
              </Link>{' '}
              brings website inspection and SEO optimization into one workspace so you can review titles, descriptions, headings, internal links, and{' '}
              <Link href="/blog/why-google-not-indexing-pages" className="text-emerald-500 hover:underline font-medium">
                indexing signals
              </Link>{' '}
              inside{' '}
              <Link href="/dashboard/tool" className="text-emerald-500 hover:underline font-medium">
                Visual Studio
              </Link>
              . The goal is not to publish more pages targeting the same keywords; it is to build the right page for every important search intent.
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
              A successful content strategy is not about having the highest number of articles. It is about having a clear, useful page for every important topic and search intent. Give each URL a purpose, connect your content logically, and let your strongest resources do their job.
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
                href="/blog/why-google-not-indexing-pages"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                Google Indexing Guide
              </Link>
            </div>
          </section>

          <ArticleFooterNav
            prev={{
              href: '/blog/why-google-not-indexing-pages',
              label: 'Previous Guide',
              title: 'Why Is Google Not Indexing Your Pages? 12 Common SEO Problems and Fixes',
            }}
            next={{
              href: '/blog/topical-authority-in-seo',
              label: 'Next Guide',
              title: 'Topical Authority in SEO: How to Build a Website Google Can Understand and Trust',
            }}
          />
        </article>
      </GuideContainer>
    </PublicLayout>
  );
}

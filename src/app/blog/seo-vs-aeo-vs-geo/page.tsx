import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  HelpCircle,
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
import {
  CombinedOptimizationWorkflowDiagram,
  DiscoveryChannelsDiagram,
  EntityAuthorityDiagram,
  TechnicalArchitectureDiagram,
} from '@/components/blog/ArticleDiagrams';
import { SITE_URL, buildPageMetadata } from '@/lib/seo/siteConfig';
import { getArticleSchema, getBreadcrumbSchema, getFaqSchema } from '@/lib/seo/schema';

const ARTICLE_PATH = '/blog/seo-vs-aeo-vs-geo';
const ARTICLE_URL = `${SITE_URL}${ARTICLE_PATH}`;
const OG_IMAGE_URL = `${SITE_URL}/og/seo-vs-aeo-vs-geo-og.png`;
const META_TITLE = 'SEO vs AEO vs GEO: Differences & Complete Guide (2027)';
const META_DESCRIPTION =
  'Understand SEO, AEO and GEO, how they differ, and how to optimize your website for Google, ChatGPT, Perplexity and AI-powered search.';
const KEYWORDS = [
  'SEO vs AEO vs GEO',
  'Difference between SEO and GEO',
  'Answer Engine Optimization',
  'Generative Engine Optimization',
  'AI SEO',
  'AI search optimization',
  'SEO strategy 2027',
  'Google AI Overviews',
  'website discoverability',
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
    publishedTime: '2026-12-20T00:00:00.000Z',
    modifiedTime: '2026-12-20T00:00:00.000Z',
    authors: ['Affynk'],
    tags: KEYWORDS,
    images: [
      {
        url: OG_IMAGE_URL,
        width: 1200,
        height: 630,
        alt: 'SEO vs AEO vs GEO: The New Rules of Website Discoverability',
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

const COMPARISON_ROWS = [
  {
    area: 'Primary focus',
    seo: 'Search engine rankings and organic clicks',
    aeo: 'Direct, extractable answers to specific queries',
    geo: 'Brand and source comprehension in AI synthesis',
  },
  {
    area: 'Main objective',
    seo: 'Visibility in ranked search result pages',
    aeo: 'Answer readiness for featured and voice responses',
    geo: 'Accurate representation and citation eligibility',
  },
  {
    area: 'Content structure',
    seo: 'Search-intent alignment and topic depth',
    aeo: 'Question-led headings and concise definitions',
    geo: 'Context-rich, evidence-backed entity explanations',
  },
  {
    area: 'Important signals',
    seo: 'Crawlability, metadata, internal links, backlinks',
    aeo: 'Clear answers, lists, tables, structured data',
    geo: 'Entity consistency, original detail, bot access',
  },
  {
    area: 'Discovery surface',
    seo: 'Google Search, Bing, traditional SERPs',
    aeo: 'Answer boxes, voice assistants, direct answer cards',
    geo: 'ChatGPT, Perplexity, Google AI Overviews, Gemini',
  },
  {
    area: 'Primary failure mode',
    seo: 'Blocked crawling, duplicate URLs, thin metadata',
    aeo: 'Vague marketing copy without direct answers',
    geo: 'Inconsistent brand facts or unverified claims',
  },
];

const FAQS: FaqItem[] = [
  {
    q: 'What is the difference between SEO and GEO?',
    a: 'SEO focuses on helping search engines crawl, index, and rank web pages for search queries. GEO (Generative Engine Optimization) focuses on making your brand, product facts, and supporting evidence clear and accessible so generative AI systems can interpret and reference them accurately.',
  },
  {
    q: 'Is GEO replacing SEO?',
    a: 'No. Generative discovery systems and Google AI Overviews still depend on accessible, well-structured websites and underlying search indexes. Technical SEO and helpful content remain the foundation that AEO and GEO build upon.',
  },
  {
    q: 'What is Answer Engine Optimization (AEO)?',
    a: 'Answer Engine Optimization is the practice of structuring pages around real user questions with clear headings, concise answer-first paragraphs, comparison tables, and supporting context so answer engines can extract accurate responses.',
  },
  {
    q: 'How does ChatGPT find websites when answering questions?',
    a: 'When ChatGPT uses web search, it relies on search retrieval and OpenAI crawlers such as OAI-SearchBot to fetch publicly accessible pages, evaluate relevance, and surface supporting source links alongside generated explanations.',
  },
  {
    q: 'Can Google AI Overviews cite my website?',
    a: 'Google AI Overviews draw from Google Search indexing and ranking systems. Maintaining strong technical SEO, clear entity positioning, and helpful content makes your pages eligible, though inclusion or citation is never guaranteed.',
  },
  {
    q: 'Does schema markup improve AI search visibility?',
    a: 'Structured data (such as Organization, Article, SoftwareApplication, and FAQPage) helps parsers disambiguate entities and page types, but it does not force rankings or AI citations. Schema must always match visible page content.',
  },
  {
    q: 'How can I audit SEO, AEO and GEO together?',
    a: 'Evaluate three layers on each key URL: technical crawlability and metadata (SEO), question-and-answer extractability (AEO), and brand/entity consistency plus AI crawler access (GEO). Platforms like OverlaySEO combine these checks in one workspace.',
  },
  {
    q: 'How long does it take to see results from combined optimization?',
    a: 'Technical fixes such as resolving accidental noindex tags or broken canonicals take effect as soon as crawlers re-index pages, while topical authority and multi-channel discovery typically compound over weeks or months depending on crawl frequency and competition.',
  },
];

const TOC_ITEMS = [
  { id: 'what-is-seo', label: '1. What is SEO?' },
  { id: 'what-is-aeo', label: '2. What is AEO?' },
  { id: 'what-is-geo', label: '3. What is GEO?' },
  { id: 'comparison', label: '4. SEO vs AEO vs GEO Comparison' },
  { id: 'traditional-vs-ai', label: '5. Traditional vs AI Search' },
  { id: 'google-ai-overviews', label: '6. How Google AI Overviews Work' },
  { id: 'chatgpt-perplexity', label: '7. How ChatGPT & Perplexity Discover Sites' },
  { id: 'technical-foundations', label: '8. Technical SEO Foundations' },
  { id: 'entity-authority', label: '9. Entity & Topical Authority' },
  { id: 'structured-data', label: '10. Structured Data & Limitations' },
  { id: 'measuring-visibility', label: '11. Measuring Search & AI Visibility' },
  { id: 'combined-strategy', label: '12. Combined Strategy & Audit Framework' },
  { id: 'faq', label: 'Frequently Asked Questions' },
];

export default function SeoVsAeoVsGeoPage() {
  const schemas = [
    {
      ...getArticleSchema({
        headline: "SEO vs AEO vs GEO: What's the Difference and Why Your Business Needs All Three in 2027?",
        description: META_DESCRIPTION,
        path: ARTICLE_PATH,
        datePublished: '2026-12-20T00:00:00.000Z',
        dateModified: '2026-12-20T00:00:00.000Z',
        keywords: KEYWORDS,
      }),
      image: OG_IMAGE_URL,
      articleSection: 'SEO, AEO & GEO Strategy',
    },
    getBreadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Blog', path: '/blog' },
      { name: 'SEO vs AEO vs GEO', path: ARTICLE_PATH },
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
            { label: 'SEO vs AEO vs GEO' },
          ]}
        />

        <article className="space-y-12 max-w-4xl">
          {/* Article Header */}
          <header className="space-y-5 pb-8 border-b border-[var(--border-hairline)]">
            <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] font-medium text-[var(--text-secondary)]">
                <BookOpen className="w-3.5 h-3.5 text-emerald-500" />
                2027 Discoverability Guide
              </span>
              <span className="inline-flex items-center gap-1">
                <UserCheck className="w-3.5 h-3.5" />
                Affynk Editorial Team
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                Published &amp; Updated Dec 20, 2026
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                12 min read
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-[var(--text-primary)] leading-[1.15]">
              SEO vs AEO vs GEO: What&apos;s the Difference and Why Your Business Needs All Three in 2027?
            </h1>

            <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
              {META_DESCRIPTION}
            </p>

            <ArticleShareBar url={ARTICLE_URL} title={META_TITLE} />

            <ArticleFigure
              src="/blog/seo-aeo-geo/hero.jpg"
              alt="Abstract editorial illustration of Traditional Search, Answer Engines, and Generative AI systems converging into a unified website intelligence core"
              caption="Traditional SEO, Answer Engine Optimization (AEO), and Generative Engine Optimization (GEO) operate as connected layers of modern website discoverability."
              priority
            />

            {/* Quick Definitions */}
            <div className="grid sm:grid-cols-3 gap-3 pt-1">
              <div className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
                <div className="text-xs font-semibold uppercase tracking-wider text-emerald-500 mb-1">SEO</div>
                <div className="text-sm font-medium text-[var(--text-primary)]">Search Engine Optimization</div>
                <p className="text-xs text-[var(--text-secondary)] mt-1">
                  Crawlability, indexability, metadata, and search engine rankings.
                </p>
              </div>
              <div className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
                <div className="text-xs font-semibold uppercase tracking-wider text-sky-500 mb-1">AEO</div>
                <div className="text-sm font-medium text-[var(--text-primary)]">Answer Engine Optimization</div>
                <p className="text-xs text-[var(--text-secondary)] mt-1">
                  Question-led headings and concise, extractable direct answers.
                </p>
              </div>
              <div className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
                <div className="text-xs font-semibold uppercase tracking-wider text-violet-500 mb-1">GEO</div>
                <div className="text-sm font-medium text-[var(--text-primary)]">Generative Engine Optimization</div>
                <p className="text-xs text-[var(--text-secondary)] mt-1">
                  Entity clarity, evidence depth, and AI retrieval accessibility.
                </p>
              </div>
            </div>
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
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              The New Rules of Website Discoverability
            </h2>
            <p>
              For more than two decades, online discoverability revolved around a single behavior: typing keywords into a search box and clicking one of ten blue links. Businesses invested in keyword research, backlinks, technical site health, and on-page copy to earn a spot on page one.
            </p>
            <p>
              Today, buyers split their research across multiple interfaces. A procurement lead might search Google for &quot;B2B expense management software&quot;, ask ChatGPT to compare tools for a 50-person remote team, and open Perplexity to verify pricing or compliance claims with linked sources. Each interface evaluates and presents information differently, yet all of them rely on what your website communicates.
            </p>
            <p>
              To remain discoverable across all three journeys, teams need a unified understanding of <strong className="text-[var(--text-primary)]">SEO</strong> (Search Engine Optimization), <strong className="text-[var(--text-primary)]">AEO</strong> (Answer Engine Optimization), and <strong className="text-[var(--text-primary)]">GEO</strong> (Generative Engine Optimization). Rather than competing with one another, these disciplines address distinct layers of how machines and people read your site.
            </p>
          </section>

          {/* Section 1: SEO */}
          <section id="what-is-seo" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-500">
              <Search className="w-4 h-4" />
              Section 1
            </div>
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              1. What is SEO (Search Engine Optimization)?
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              <strong className="text-[var(--text-primary)]">Search Engine Optimization (SEO)</strong> is the practice of improving your website&apos;s technical foundation, content relevance, and authority so search engines such as Google and Bing can crawl, index, and rank your pages for relevant queries.
            </p>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Consider a SaaS company offering payroll software for distributed teams. When a founder searches &quot;automated multi-state payroll software&quot;, traditional SEO determines whether the search engine can access the product page, understand its primary topic from the title, headings, and body copy, and trust it enough to rank it competitively.
            </p>

            <div className="grid sm:grid-cols-3 gap-4">
              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2.5">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">Technical SEO</h3>
                <ul className="space-y-1.5 text-sm text-[var(--text-secondary)] list-disc pl-4">
                  <li>Crawlability and indexability</li>
                  <li>XML sitemaps and robots.txt</li>
                  <li>Canonical URLs and status codes</li>
                  <li>Core Web Vitals &amp; mobile rendering</li>
                  <li>Internal link architecture</li>
                </ul>
              </div>
              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2.5">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">On-page SEO</h3>
                <ul className="space-y-1.5 text-sm text-[var(--text-secondary)] list-disc pl-4">
                  <li>Descriptive titles &amp; meta descriptions</li>
                  <li>Single H1 &amp; logical H2/H3 hierarchy</li>
                  <li>Search intent alignment</li>
                  <li>Comprehensive topic coverage</li>
                  <li>Descriptive image alt attributes</li>
                </ul>
              </div>
              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2.5">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">Off-page SEO</h3>
                <ul className="space-y-1.5 text-sm text-[var(--text-secondary)] list-disc pl-4">
                  <li>Editorial backlinks from relevant sites</li>
                  <li>Brand mentions across industry pubs</li>
                  <li>Consistent business citations</li>
                  <li>Real customer reputation signals</li>
                </ul>
              </div>
            </div>
          </section>

          {/* Section 2: AEO */}
          <section id="what-is-aeo" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-500">
              <HelpCircle className="w-4 h-4" />
              Section 2
            </div>
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              2. What is AEO (Answer Engine Optimization)?
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              <strong className="text-[var(--text-primary)]">Answer Engine Optimization (AEO)</strong> structures your content so answer engines, featured snippets, and voice assistants can extract a direct, accurate response to a specific user question without forcing the reader to hunt through marketing fluff.
            </p>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              For example, if someone searches &quot;What is the difference between a CRM and an ERP?&quot;, a page that buries the answer beneath 400 words of brand storytelling is harder to parse than a page that places a clear 2-sentence definition directly under an <code className="text-xs px-1.5 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-hairline)]">&lt;h2&gt;</code> matching the question, followed by a comparison table.
            </p>
            <ul className="grid sm:grid-cols-2 gap-2.5 text-sm text-[var(--text-secondary)]">
              {[
                'Question-oriented H2 and H3 headings',
                'Answer-first lead paragraphs (40 to 60 words)',
                'Structured HTML lists and comparison tables',
                'Clear definitions of industry acronyms',
                'Focused FAQ sections for real buyer objections',
                'Explicit entity names instead of vague pronouns',
              ].map((point) => (
                <li key={point} className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-sky-500 shrink-0" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Section 3: GEO */}
          <section id="what-is-geo" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-violet-500">
              <Sparkles className="w-4 h-4" />
              Section 3
            </div>
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              3. What is GEO (Generative Engine Optimization)?
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              <strong className="text-[var(--text-primary)]">Generative Engine Optimization (GEO)</strong> focuses on improving how your brand, products, and supporting evidence are understood, verified, and potentially referenced by generative AI systems such as ChatGPT, Perplexity, Google AI Overviews, and Gemini.
            </p>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              When a user asks an AI assistant, &quot;Which platforms help SaaS teams audit both traditional SEO and AI search readiness?&quot;, the system synthesizes facts across multiple sources. If your homepage relies on abstract slogans like &quot;Reimagining digital growth&quot;, a language model cannot reliably map your product category, target customer, or capabilities.
            </p>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Crucially, GEO cannot guarantee that an AI platform will cite or recommend your website. Generative systems control their own retrieval pipelines, ranking weights, and synthesis rules. GEO&apos;s job is to remove ambiguity and ensure your public documentation is accurate, verifiable, and crawler-accessible.
            </p>
          </section>

          {/* Section 4: Comparison */}
          <section id="comparison" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-500">
              <Layers className="w-4 h-4" />
              Section 4
            </div>
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              4. SEO vs AEO vs GEO: Side-by-Side Comparison
            </h2>

            <div className="overflow-x-auto rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
                    <th className="py-3.5 px-4 font-semibold text-[var(--text-primary)]">Dimension</th>
                    <th className="py-3.5 px-4 font-semibold text-emerald-600 dark:text-emerald-400">SEO</th>
                    <th className="py-3.5 px-4 font-semibold text-sky-600 dark:text-sky-400">AEO</th>
                    <th className="py-3.5 px-4 font-semibold text-violet-600 dark:text-violet-400">GEO</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {COMPARISON_ROWS.map((row) => (
                    <tr key={row.area}>
                      <td className="py-3.5 px-4 font-medium text-[var(--text-primary)] whitespace-nowrap">
                        {row.area}
                      </td>
                      <td className="py-3.5 px-4 text-[var(--text-secondary)]">{row.seo}</td>
                      <td className="py-3.5 px-4 text-[var(--text-secondary)]">{row.aeo}</td>
                      <td className="py-3.5 px-4 text-[var(--text-secondary)]">{row.geo}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Section 5: Traditional vs AI Search */}
          <section id="traditional-vs-ai" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              5. How Traditional Search Differs from AI-Powered Search
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Traditional search engines act primarily as <strong className="text-[var(--text-primary)]">indexes and ranking systems</strong>: they return a list of relevant URLs and leave the user to read, compare, and synthesize information across tabs. AI-powered discovery tools act as <strong className="text-[var(--text-primary)]">synthesis engines</strong>: they retrieve passages from multiple pages, reconcile entity attributes, and compose a single response with optional source links.
            </p>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              This shift changes what &quot;good content&quot; looks like. Keyword density matters far less than factual precision, clear semantic structure, and unambiguous positioning. If your technical SEO is healthy but your copy is vague, search engines may still index your URLs while answer and generative systems skip them in favor of clearer competitors.
            </p>
            <DiscoveryChannelsDiagram />
          </section>

          {/* Section 6: Google AI Overviews */}
          <section id="google-ai-overviews" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              6. How Google AI Overviews Work at a High Level
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              According to{' '}
              <a
                href="https://developers.google.com/search/docs/appearance/ai-features"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-500 hover:underline inline-flex items-center gap-1"
              >
                Google Search Central documentation on AI features
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              , Google AI Overviews are integrated directly into Google&apos;s core search systems. They use Gemini models alongside Google&apos;s ranking, helpful-content, and spam-prevention systems to summarize complex queries and link out to supporting web pages.
            </p>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Because AI Overviews are grounded in Google&apos;s search index, pages must still satisfy core indexing requirements: return HTTP 200, avoid unintended <code className="text-xs px-1.5 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-hairline)]">noindex</code> directives, render primary content cleanly, and provide verifiable, people-first explanations. There are no special &quot;AI meta tags&quot; required to appear in AI Overviews.
            </p>
          </section>

          {/* Section 7: ChatGPT & Perplexity */}
          <section id="chatgpt-perplexity" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              7. How ChatGPT and Perplexity Discover Information
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Standalone AI assistants discover live web information through dedicated search crawlers and retrieval pipelines:
            </p>
            <ul className="space-y-3 pl-5 list-disc text-base text-[var(--text-secondary)]">
              <li>
                <strong className="text-[var(--text-primary)]">ChatGPT Search:</strong> OpenAI documents its crawlers in its{' '}
                <a
                  href="https://platform.openai.com/docs/bots"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-500 hover:underline inline-flex items-center gap-1"
                >
                  official crawler guide
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                , separating <code className="text-xs px-1.5 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-hairline)]">OAI-SearchBot</code> (used to surface sites in ChatGPT search results) from <code className="text-xs px-1.5 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-hairline)]">GPTBot</code> (used for model training). Separating these in <code className="text-xs px-1.5 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-hairline)]">robots.txt</code> lets site owners allow search discovery without necessarily permitting training.
              </li>
              <li>
                <strong className="text-[var(--text-primary)]">Perplexity:</strong> Perplexity indexes public web pages via <code className="text-xs px-1.5 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-hairline)]">PerplexityBot</code> as described in{' '}
                <a
                  href="https://docs.perplexity.ai/guides/bots"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-500 hover:underline inline-flex items-center gap-1"
                >
                  Perplexity&apos;s crawler documentation
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                , assembling direct answers accompanied by numbered inline citations. Pages with clear factual statements, comparison tables, and clean HTML are easier for retrieval systems to quote accurately.
              </li>
            </ul>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              For a step-by-step walkthrough of configuring crawler access and page structure for these platforms, read our companion guide on{' '}
              <Link href="/blog/how-to-get-website-visible-in-ai-search" className="text-emerald-500 hover:underline font-medium">
                how to make your website visible in ChatGPT, Perplexity and Google AI Overviews
              </Link>.
            </p>
          </section>

          {/* Section 8: Technical Foundations */}
          <section id="technical-foundations" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              8. Technical SEO Foundations Still Decide Everything
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              No amount of prompt-style copywriting helps if crawlers cannot fetch or parse your pages. Many modern JavaScript-heavy sites render critical headings and product copy only after client-side hydration, or accidentally block <code className="text-xs px-1.5 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-hairline)]">robots.txt</code> paths during staging-to-production launches.
            </p>
            <TechnicalArchitectureDiagram />
          </section>

          {/* Section 9: Entity & Topical Authority */}
          <section id="entity-authority" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              9. Entity Optimization and Topical Authority
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Search and AI engines model the web around <strong className="text-[var(--text-primary)]">entities</strong> (organizations, products, people, concepts) and the relationships between them. When your homepage, pricing page, guides, and structured data describe your product using the same category terms and problem statements, machines build higher confidence in what your business actually does.
            </p>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Topical authority reinforces entity clarity. Instead of publishing isolated posts targeting disconnected keywords, build connected clusters: a foundational pillar guide, specific implementation tutorials, comparison pages, and technical documentation linked together with descriptive anchor text.
            </p>
            <EntityAuthorityDiagram />
          </section>

          {/* Section 10: Structured Data */}
          <section id="structured-data" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              10. Structured Data and Its Real-World Limitations
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              JSON-LD using{' '}
              <a
                href="https://schema.org/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-500 hover:underline inline-flex items-center gap-1"
              >
                Schema.org
                <ExternalLink className="w-3.5 h-3.5" />
              </a>{' '}
              vocabularies (<code className="text-xs px-1.5 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-hairline)]">Organization</code>, <code className="text-xs px-1.5 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-hairline)]">WebSite</code>, <code className="text-xs px-1.5 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-hairline)]">SoftwareApplication</code>, <code className="text-xs px-1.5 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-hairline)]">Article</code>, and <code className="text-xs px-1.5 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-hairline)]">BreadcrumbList</code>) provides an explicit machine-readable summary of your page.
            </p>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              As{' '}
              <a
                href="https://developers.google.com/search/docs/appearance/structured-data/intro-structured-data"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-500 hover:underline inline-flex items-center gap-1"
              >
                Google&apos;s structured data guidelines
                <ExternalLink className="w-3.5 h-3.5" />
              </a>{' '}
              emphasize, schema must accurately reflect visible page content. Never mark up fabricated reviews, fake ratings, or hidden text. Most importantly, schema markup is an assistive clarity signal: it does not guarantee rich snippets, higher rankings, or AI citations.
            </p>
          </section>

          {/* Section 11: Measuring Visibility */}
          <section id="measuring-visibility" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              11. How to Measure Search and AI Visibility
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              A realistic measurement setup separates verified metrics from directional observations:
            </p>
            <ul className="space-y-2 pl-5 list-disc text-base text-[var(--text-secondary)]">
              <li>
                <strong className="text-[var(--text-primary)]">Traditional SEO metrics:</strong> Indexed pages, impressions, clicks, average position, and Core Web Vitals via Google Search Console and server logs.
              </li>
              <li>
                <strong className="text-[var(--text-primary)]">Referral &amp; engagement analytics:</strong> Sessions, landing-page engagement, and conversions arriving from <code className="text-xs px-1.5 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-hairline)]">chatgpt.com</code>, <code className="text-xs px-1.5 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-hairline)]">perplexity.ai</code>, and organic search.
              </li>
              <li>
                <strong className="text-[var(--text-primary)]">Readiness diagnostics:</strong> Periodic page-by-page audits checking metadata completeness, heading hierarchy, answer clarity, entity consistency, and crawler access.
              </li>
            </ul>
          </section>

          {/* Section 12: Combined Strategy */}
          <section id="combined-strategy" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              12. A Practical Combined SEO, AEO and GEO Audit Framework
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Instead of running three disconnected initiatives, audit every high-value URL across three layers in sequence:
            </p>

            <div className="grid sm:grid-cols-3 gap-4">
              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2.5">
                <h3 className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">1. SEO Health Layer</h3>
                <ul className="space-y-1.5 text-sm text-[var(--text-secondary)] list-disc pl-4">
                  <li>HTTP 200 &amp; clean canonical URL</li>
                  <li>Unique title &amp; meta description</li>
                  <li>Single H1 &amp; logical H2/H3 tree</li>
                  <li>XML sitemap &amp; internal links</li>
                </ul>
              </div>
              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2.5">
                <h3 className="text-sm font-semibold text-sky-600 dark:text-sky-400">2. AEO Readiness Layer</h3>
                <ul className="space-y-1.5 text-sm text-[var(--text-secondary)] list-disc pl-4">
                  <li>Question-led subheadings</li>
                  <li>Direct answer in first 2 sentences</li>
                  <li>Comparison tables &amp; bulleted lists</li>
                  <li>Focused, non-repetitive FAQs</li>
                </ul>
              </div>
              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2.5">
                <h3 className="text-sm font-semibold text-violet-600 dark:text-violet-400">3. GEO Readiness Layer</h3>
                <ul className="space-y-1.5 text-sm text-[var(--text-secondary)] list-disc pl-4">
                  <li>Clear product &amp; audience identity</li>
                  <li>Consistent Organization JSON-LD</li>
                  <li>Evidence-backed claims &amp; sources</li>
                  <li>Intentional AI crawler policy</li>
                </ul>
              </div>
            </div>

            <CombinedOptimizationWorkflowDiagram />

            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              This is exactly the workflow{' '}
              <Link href="/" className="text-emerald-500 hover:underline font-medium">
                OverlaySEO by affynk
              </Link>{' '}
              is built to streamline. Inside{' '}
              <Link href="/dashboard/tool" className="text-emerald-500 hover:underline font-medium">
                OverlaySEO Visual Studio
              </Link>
              , teams can inspect live pages across desktop and mobile viewports, view bot-rendered HTML signals, evaluate SEO, AEO, and GEO readiness side by side, and review copy improvements before applying changes.
            </p>
          </section>

          {/* FAQ Section */}
          <section id="faq" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              Frequently Asked Questions
            </h2>
            <ArticleFaqSection faqs={FAQS} />
          </section>

          {/* Closing CTA */}
          <section className="p-6 sm:p-8 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-4">
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              Ready to audit your website across SEO, AEO and GEO?
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed max-w-2xl">
              Use{' '}
              <Link href="/" className="text-emerald-500 hover:underline font-medium">
                OverlaySEO
              </Link>{' '}
              to inspect live pages, uncover technical and content gaps, and review AI-assisted optimization proposals with full control.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/dashboard/tool"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[var(--accent)] text-[var(--accent-fg)] text-sm font-medium hover:opacity-90 transition-opacity"
              >
                Open Visual Studio
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/blog/how-to-get-website-visible-in-ai-search"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
              >
                Next: AI Search Visibility Guide
              </Link>
            </div>
          </section>

          <ArticleFooterNav
            next={{
              href: '/blog/how-to-get-website-visible-in-ai-search',
              label: 'Next Guide',
              title: 'How to Make Your Website Visible in ChatGPT, Perplexity and Google AI Overviews',
            }}
          />
        </article>
      </GuideContainer>
    </PublicLayout>
  );
}

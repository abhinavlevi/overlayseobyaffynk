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
  Globe,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { Breadcrumbs, GuideContainer } from '@/components/layout/Containers';
import { AiSearchChecklist } from '@/components/blog/AiSearchChecklist';
import { ReadingProgressBar } from '@/components/blog/ReadingProgressBar';
import { ArticleShareBar } from '@/components/blog/ArticleShareBar';
import { ArticleFigure } from '@/components/blog/ArticleFigure';
import { ArticleFaqSection, type FaqItem } from '@/components/blog/ArticleFaqSection';
import { ArticleFooterNav } from '@/components/blog/ArticleFooterNav';
import {
  CombinedOptimizationWorkflowDiagram,
  CrawlerAccessibilityDiagram,
  EntityAuthorityDiagram,
} from '@/components/blog/ArticleDiagrams';
import { SITE_URL, buildPageMetadata } from '@/lib/seo/siteConfig';
import { getArticleSchema, getBreadcrumbSchema, getFaqSchema } from '@/lib/seo/schema';

const ARTICLE_PATH = '/blog/how-to-get-website-visible-in-ai-search';
const ARTICLE_URL = `${SITE_URL}${ARTICLE_PATH}`;
const OG_IMAGE_URL = `${SITE_URL}/og/how-to-get-website-visible-in-ai-search-og.png`;
const META_TITLE = 'How to Get Your Website Visible in AI Search (2027)';
const META_DESCRIPTION =
  'Learn how to improve website visibility in ChatGPT, Perplexity and Google AI Overviews with practical SEO, AEO and GEO strategies.';
const KEYWORDS = [
  'How to get website visible in AI search',
  'ChatGPT website visibility',
  'Perplexity SEO',
  'Google AI Overviews optimization',
  'AI search visibility',
  'How to optimize website for ChatGPT',
  'Generative Engine Optimization strategies',
  'GEO optimization',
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
        alt: 'Get Discovered in AI Search: Optimize for ChatGPT, Perplexity & Google AI Overviews',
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

const TECHNICAL_CHECKS = [
  { element: 'robots.txt', verify: 'Intentional search crawlers are permitted without blocking key paths' },
  { element: 'XML sitemap', verify: 'Canonical, indexable URLs are listed and return HTTP 200' },
  { element: 'HTTP status & redirects', verify: 'No broken links, soft 404s, or multi-hop redirect chains' },
  { element: 'Canonical tags', verify: 'Self-referencing rel="canonical" prevents duplicate indexing' },
  { element: 'Mobile rendering', verify: 'All primary copy and navigation render cleanly on mobile' },
  { element: 'Server-rendered HTML', verify: 'Key headings and product copy exist in initial HTML response' },
  { element: 'Internal links', verify: 'Pillar guides and product pages link together logically' },
  { element: 'Metadata', verify: 'Unique titles and accurate descriptions on every public route' },
];

const PAGE_PRIORITIES = [
  { page: 'Homepage', priority: 'Clear brand identity, category, audience, and core value' },
  { page: 'Pricing', priority: 'Transparent plans, limits, and included features' },
  { page: 'Product / Studio', priority: 'Specific capabilities, workflows, and limitations' },
  { page: 'Documentation & Guides', priority: 'Accurate technical explanations and definitions' },
  { page: 'Blog', priority: 'Question-led articles, comparisons, and topical clusters' },
  { page: 'About / Security / Legal', priority: 'Entity trust, contactability, and policy clarity' },
];

const MISCONCEPTIONS = [
  {
    myth: 'Adding an llms.txt file guarantees ChatGPT or Perplexity citations.',
    reality:
      'llms.txt can serve as a helpful plain-text index for tools that choose to read it, but no AI platform guarantees crawling, indexing, or citations from any single file.',
  },
  {
    myth: 'Stuffing "AI" keywords into headings improves AI visibility.',
    reality:
      'Language models evaluate semantic meaning and entity clarity. Unnatural repetition degrades readability for both users and retrieval models.',
  },
  {
    myth: 'Schema markup alone forces Google AI Overviews to feature your site.',
    reality:
      'Structured data helps parsers understand entities and page types, but inclusion in AI Overviews still depends on search indexing, relevance, and helpful content.',
  },
  {
    myth: 'You should allow every automated bot unconditionally.',
    reality:
      'Different bots serve different purposes (live search retrieval vs model training). Review official bot documentation and set deliberate policies in robots.txt.',
  },
];

const FAQS: FaqItem[] = [
  {
    q: 'How do I get my website mentioned in ChatGPT?',
    a: 'Ensure your key pages are publicly accessible in HTML, allow search crawlers such as OAI-SearchBot if desired, clearly explain what your product does and who it serves, and publish evidence-backed guides. Mentions cannot be guaranteed because ChatGPT controls its own retrieval and synthesis.',
  },
  {
    q: 'How do I get my website indexed by Perplexity?',
    a: 'Keep important pages publicly accessible with clean semantic HTML, maintain a clear internal link structure and XML sitemap, and review PerplexityBot policies against Perplexity’s official crawler documentation.',
  },
  {
    q: 'Does Google AI Overviews use traditional SEO signals?',
    a: 'Yes. Google AI Overviews operate on top of Google Search indexing, ranking, and helpful-content systems. Technical accessibility, strong page structure, and accurate information remain essential.',
  },
  {
    q: 'What is the difference between OAI-SearchBot and GPTBot?',
    a: 'According to OpenAI documentation, OAI-SearchBot is used to surface websites as links in ChatGPT search responses, whereas GPTBot is used to crawl content for model training. Site owners can configure them independently in robots.txt.',
  },
  {
    q: 'Can structured data improve AI search visibility?',
    a: 'Valid JSON-LD (such as Organization, Article, SoftwareApplication, and BreadcrumbList) helps disambiguate your brand and content structure, though it does not guarantee citations or rankings.',
  },
  {
    q: 'Why does server-rendered HTML matter for AI crawlers?',
    a: 'Many automated crawlers fetch initial HTML without executing heavy client-side JavaScript bundles. If your main copy only renders after hydration, crawlers may see an empty shell.',
  },
  {
    q: 'How do I measure traffic from AI search platforms?',
    a: 'Track referral sources such as chatgpt.com and perplexity.ai in your web analytics, monitor landing-page engagement, and periodically test representative buyer queries across platforms while accounting for personalization and location variance.',
  },
  {
    q: 'How often should I audit my website for AI search readiness?',
    a: 'Run a technical and content audit after major site updates, navigation changes, or new product launches, and review key landing pages on a recurring monthly or quarterly cadence.',
  },
];

const TOC_ITEMS = [
  { id: 'how-ai-discovery-works', label: '1. How AI Discovery Works' },
  { id: 'chatgpt-vs-google', label: '2. ChatGPT vs Google Search' },
  { id: 'perplexity-sources', label: '3. How Perplexity Cites Sources' },
  { id: 'google-ai-overviews', label: '4. Google AI Overviews & SEO' },
  { id: 'crawler-accessibility', label: '5. AI Crawler Accessibility' },
  { id: 'robots-policies', label: '6. robots.txt & Bot Policies' },
  { id: 'answer-structure', label: '7. Content Structure & Direct Answers' },
  { id: 'entity-consistency', label: '8. Entity & Brand Consistency' },
  { id: 'schema-markup', label: '9. Schema Markup' },
  { id: 'topical-authority', label: '10. Internal Linking & Authority' },
  { id: 'credibility-citations', label: '11. Credibility & Evidence' },
  { id: 'measure-visibility', label: '12. Measuring AI Visibility' },
  { id: 'optimization-checklist', label: '13. Optimization Checklist' },
  { id: 'misconceptions', label: '14. Common AI SEO Misconceptions' },
  { id: 'faq', label: 'Frequently Asked Questions' },
];

export default function HowToGetWebsiteVisibleInAiSearchPage() {
  const schemas = [
    {
      ...getArticleSchema({
        headline: 'How to Make Your Website Visible in ChatGPT, Perplexity and Google AI Overviews',
        description: META_DESCRIPTION,
        path: ARTICLE_PATH,
        datePublished: '2026-12-20T00:00:00.000Z',
        dateModified: '2026-12-20T00:00:00.000Z',
        keywords: KEYWORDS,
      }),
      image: OG_IMAGE_URL,
      articleSection: 'AI Search & GEO Implementation',
    },
    getBreadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Blog', path: '/blog' },
      { name: 'AI Search Visibility', path: ARTICLE_PATH },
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
            { label: 'AI Search Visibility' },
          ]}
        />

        <article className="space-y-12 max-w-4xl">
          {/* Header */}
          <header className="space-y-5 pb-8 border-b border-[var(--border-hairline)]">
            <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] font-medium text-[var(--text-secondary)]">
                <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
                AI Search Playbook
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
                13 min read
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-[var(--text-primary)] leading-[1.15]">
              How to Make Your Website Visible in ChatGPT, Perplexity and Google AI Overviews
            </h1>

            <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
              {META_DESCRIPTION}
            </p>

            <ArticleShareBar url={ARTICLE_URL} title={META_TITLE} />

            <ArticleFigure
              src="/blog/ai-search/hero.jpg"
              alt="Editorial illustration of a structured website core radiating verified data signals to abstract AI search discovery nodes"
              caption="Making a website discoverable in AI search requires clean HTML accessibility, unambiguous entity positioning, and verifiable content."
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
              Imagine a prospect evaluating software in your category. Instead of opening ten browser tabs, they ask an AI assistant: &quot;What&apos;s the best platform for auditing both technical SEO and AI search readiness?&quot; The assistant summarizes the category, compares options, and links to supporting sources. Your competitor appears; your website does not.
            </p>
            <p>
              Improving <strong className="text-[var(--text-primary)]">AI search visibility</strong> is not about gaming prompts or adding buzzwords to your homepage. It requires combining technical accessibility, answer-ready content, and consistent brand context. If you want the broader conceptual foundation first, start with our{' '}
              <Link href="/blog/seo-vs-aeo-vs-geo" className="text-emerald-500 hover:underline font-medium">
                SEO vs AEO vs GEO complete guide
              </Link>. Below is the practical implementation playbook.
            </p>
          </section>

          {/* Section 1 */}
          <section id="how-ai-discovery-works" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-500">
              <Globe className="w-4 h-4" />
              Section 1
            </div>
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              1. How AI-Powered Search Discovery Works
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              AI discovery systems combine two mechanisms: <strong className="text-[var(--text-primary)]">parametric model knowledge</strong> (patterns learned during training) and <strong className="text-[var(--text-primary)]">live web retrieval</strong> (fetching current pages to ground answers in up-to-date facts). When live retrieval runs, the system behaves much like a fast research assistant: it queries an index, fetches candidate URLs, extracts relevant passages, and synthesizes an answer with citations.
            </p>
          </section>

          {/* Section 2 */}
          <section id="chatgpt-vs-google" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              2. How ChatGPT Search Differs from Traditional Google Search
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Traditional Google Search ranks individual pages and hands the evaluation work to the user. ChatGPT Search, by contrast, interprets multi-part conversational intent, retrieves passages from multiple domains, and composes a synthesized answer. Pages that state concrete specifications, pricing models, supported integrations, and clear comparisons are much easier for retrieval pipelines to match to nuanced prompts than pages filled with generic marketing slogans.
            </p>
          </section>

          {/* Section 3 */}
          <section id="perplexity-sources" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              3. How Perplexity Discovers and References Sources
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Perplexity is built around citation-first answer synthesis. When a user asks a technical or product question, Perplexity retrieves relevant web pages, extracts verifiable statements, and attaches numbered source links directly to the claims. Well-structured guides, transparent documentation, and clear HTML tables perform well as reference material because individual facts can be attributed cleanly without misinterpretation.
            </p>
          </section>

          {/* Section 4 */}
          <section id="google-ai-overviews" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              4. Google AI Overviews and Organic Search
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Per{' '}
              <a
                href="https://developers.google.com/search/docs/appearance/ai-features"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-500 hover:underline inline-flex items-center gap-1"
              >
                Google Search Central&apos;s AI features guidance
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              , Google AI Overviews sit directly on top of Google&apos;s core search index and ranking systems. Strong traditional SEO, clean canonicalization, fast mobile performance, and helpful people-first content remain the prerequisites. Optimizing for AI Overviews does not require a separate site or special markup; it requires making your best pages easy for Googlebot to index and clear for readers to verify.
            </p>
          </section>

          {/* Section 5 */}
          <section id="crawler-accessibility" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-500">
              <ShieldCheck className="w-4 h-4" />
              Section 5
            </div>
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              5. AI Crawler Accessibility &amp; Technical Verification
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Before rewriting copy, confirm that search and AI crawlers can actually read your pages. Many single-page applications look complete in a desktop browser while serving an almost empty HTML document to automated bots.
            </p>

            <div className="overflow-x-auto rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">Technical element</th>
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">What to verify</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {TECHNICAL_CHECKS.map((row) => (
                    <tr key={row.element}>
                      <td className="py-3 px-4 font-medium text-[var(--text-primary)] whitespace-nowrap">
                        {row.element}
                      </td>
                      <td className="py-3 px-4 text-[var(--text-secondary)]">{row.verify}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <CrawlerAccessibilityDiagram />
          </section>

          {/* Section 6 */}
          <section id="robots-policies" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              6. robots.txt and Crawler Policies
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Do not blindly allow or blindly block every bot. Review official crawler documentation from{' '}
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
              </a>{' '}
              so you understand the difference between live search retrieval bots (such as <code className="text-xs px-1.5 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-hairline)]">OAI-SearchBot</code> and <code className="text-xs px-1.5 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-hairline)]">PerplexityBot</code>) and training crawlers (<code className="text-xs px-1.5 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-hairline)]">GPTBot</code>). Also verify that your <code className="text-xs px-1.5 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-hairline)]">robots.txt</code> keeps private dashboard or internal API routes disallowed while keeping public marketing, docs, and blog routes open.
            </p>
          </section>

          {/* Section 7 */}
          <section id="answer-structure" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              7. Content Structure and Direct Answers
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Structure key sections around the exact questions buyers and practitioners ask. Lead with a direct, plain-language definition, then expand with context and a concrete example:
            </p>
            <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2.5 text-sm text-[var(--text-secondary)]">
              <div className="text-xs font-semibold uppercase tracking-wider text-emerald-500">
                Answer-first pattern
              </div>
              <p>
                <strong className="text-[var(--text-primary)]">Heading (H2):</strong> What is technical SEO?
              </p>
              <p>
                <strong className="text-[var(--text-primary)]">Direct answer:</strong> Technical SEO is the practice of optimizing a website&apos;s infrastructure so search engines and retrieval crawlers can fetch, render, and index its pages reliably.
              </p>
              <p>
                <strong className="text-[var(--text-primary)]">Practical example:</strong> An accidental <code className="text-xs px-1 py-0.5 rounded bg-[var(--bg-canvas)] border border-[var(--border-hairline)]">noindex</code> header on a product page prevents indexing regardless of how strong the copy is.
              </p>
            </div>
          </section>

          {/* Section 8 */}
          <section id="entity-consistency" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              8. Entity and Brand Consistency Across Key Pages
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Each core page on your website has a distinct job in building a coherent entity profile. Avoid forcing your homepage to answer every question; give each page a clear responsibility:
            </p>

            <div className="overflow-x-auto rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">Page</th>
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">Optimization priority</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {PAGE_PRIORITIES.map((row) => (
                    <tr key={row.page}>
                      <td className="py-3 px-4 font-medium text-[var(--text-primary)] whitespace-nowrap">
                        {row.page}
                      </td>
                      <td className="py-3 px-4 text-[var(--text-secondary)]">{row.priority}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Section 9 */}
          <section id="schema-markup" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              9. Schema Markup Without Overpromising
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Implement clean JSON-LD using{' '}
              <a
                href="https://schema.org/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-500 hover:underline inline-flex items-center gap-1"
              >
                Schema.org
                <ExternalLink className="w-3.5 h-3.5" />
              </a>{' '}
              types that genuinely match each route: <code className="text-xs px-1.5 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-hairline)]">Organization</code> and <code className="text-xs px-1.5 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-hairline)]">WebSite</code> on the root layout, <code className="text-xs px-1.5 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-hairline)]">SoftwareApplication</code> for SaaS products, and <code className="text-xs px-1.5 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-hairline)]">Article</code> + <code className="text-xs px-1.5 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-hairline)]">BreadcrumbList</code> for editorial guides. Ensure accessibility best practices from{' '}
              <a
                href="https://www.w3.org/WAI/standards-guidelines/wcag/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-500 hover:underline inline-flex items-center gap-1"
              >
                W3C WCAG guidelines
                <ExternalLink className="w-3.5 h-3.5" />
              </a>{' '}
              are followed alongside structured data so semantic headings and landmarks work for both assistive tech and crawlers.
            </p>
          </section>

          {/* Section 10 */}
          <section id="topical-authority" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              10. Internal Linking and Topical Authority
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              A single isolated post rarely establishes authority. Build interconnected topic clusters linking conceptual overviews, technical implementation guides, and product documentation using descriptive anchor text.
            </p>
            <EntityAuthorityDiagram />
          </section>

          {/* Section 11 */}
          <section id="credibility-citations" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              11. Content Credibility and Evidence-Based Claims
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Distinguish clearly between verified product capabilities, documented platform behavior, and recommendations. Avoid unverified claims like &quot;Increase AI citations by 300%&quot;. Instead, explain what your methodology checks, link to primary documentation, and state limitations transparently.
            </p>
          </section>

          {/* Section 12 */}
          <section id="measure-visibility" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              12. Measuring AI Search Visibility
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Combine traditional Google Search Console metrics with AI referral monitoring (<code className="text-xs px-1.5 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-hairline)]">chatgpt.com</code>, <code className="text-xs px-1.5 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-hairline)]">perplexity.ai</code>) and recurring query checks. Because AI outputs vary with location, personalization, and model updates, treat single prompt tests as directional signals rather than deterministic rankings.
            </p>
            <CombinedOptimizationWorkflowDiagram />
          </section>

          {/* Section 13: Interactive Checklist */}
          <section id="optimization-checklist" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              13. Practical Website Optimization Checklist
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Work through this 12-point verification list before shipping major page updates, fixing technical blockers before rewriting copy.
            </p>

            <AiSearchChecklist />

            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              To run these checks across live pages automatically, open{' '}
              <Link href="/dashboard/tool" className="text-emerald-500 hover:underline font-medium">
                OverlaySEO Visual Studio
              </Link>{' '}
              or explore our{' '}
              <Link href="/guides" className="text-emerald-500 hover:underline font-medium">
                technical SEO, AEO &amp; GEO guides
              </Link>.
            </p>
          </section>

          {/* Section 14: Misconceptions */}
          <section id="misconceptions" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-500">
              <AlertTriangle className="w-4 h-4" />
              Section 14
            </div>
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              14. Common AI SEO Misconceptions
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {MISCONCEPTIONS.map((item) => (
                <div
                  key={item.myth}
                  className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2"
                >
                  <div className="text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                    Myth
                  </div>
                  <div className="text-sm font-semibold text-[var(--text-primary)]">{item.myth}</div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 pt-1">
                    Reality
                  </div>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{item.reality}</p>
                </div>
              ))}
            </div>
          </section>

          {/* FAQ */}
          <section id="faq" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              Frequently Asked Questions
            </h2>
            <ArticleFaqSection faqs={FAQS} />
          </section>

          {/* Closing CTA */}
          <section className="p-6 sm:p-8 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-4">
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              Inspect your website across SEO, AEO and GEO
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed max-w-2xl">
              Explore{' '}
              <Link href="/" className="text-emerald-500 hover:underline font-medium">
                OverlaySEO by affynk
              </Link>{' '}
              to audit live pages, verify crawler-accessible HTML, and review AI-assisted copy improvements before publishing.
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
                href="/blog/seo-vs-aeo-vs-geo"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
              >
                Previous: SEO vs AEO vs GEO
              </Link>
            </div>
          </section>

          <ArticleFooterNav
            prev={{
              href: '/blog/seo-vs-aeo-vs-geo',
              label: 'Previous Guide',
              title: "SEO vs AEO vs GEO: What's the Difference and Why Your Business Needs All Three in 2027?",
            }}
            next={{
              href: '/blog/javascript-seo',
              label: 'Next Guide',
              title: 'JavaScript SEO: Why Search Engines and AI Crawlers May Not See Your Website Content',
            }}
          />
        </article>
      </GuideContainer>
    </PublicLayout>
  );
}

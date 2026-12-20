import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  HelpCircle,
  Layers,
  Search,
  Sparkles,
} from 'lucide-react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { Breadcrumbs, GuideContainer } from '@/components/layout/Containers';
import { buildPageMetadata } from '@/lib/seo/siteConfig';
import { getArticleSchema, getBreadcrumbSchema, getFaqSchema } from '@/lib/seo/schema';

const ARTICLE_PATH = '/blog/seo-vs-aeo-vs-geo';
const META_TITLE = 'SEO vs AEO vs GEO: Complete Guide for 2027';
const META_DESCRIPTION =
  'Understand SEO, AEO and GEO, how they differ, and how to optimize your website for Google, ChatGPT, Perplexity and AI-powered search.';
const KEYWORDS = [
  'SEO vs AEO vs GEO',
  'Answer Engine Optimization',
  'Generative Engine Optimization',
  'AI SEO',
  'AI search optimization',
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
  },
};

const COMPARISON_ROWS = [
  {
    area: 'Primary focus',
    seo: 'Search rankings',
    aeo: 'Direct answers',
    geo: 'AI-generated discovery',
  },
  {
    area: 'Main objective',
    seo: 'Search visibility',
    aeo: 'Answer readiness',
    geo: 'Brand and source visibility',
  },
  {
    area: 'Content structure',
    seo: 'Search-intent focused',
    aeo: 'Question and answer focused',
    geo: 'Context-rich and evidence-backed',
  },
  {
    area: 'Important signals',
    seo: 'Metadata, links, technical health',
    aeo: 'Clear answers, headings, schema',
    geo: 'Entities, context, accessible sources',
  },
  {
    area: 'Discovery experience',
    seo: 'Search results',
    aeo: 'Answer engines',
    geo: 'Generative AI responses',
  },
];

const FAQS = [
  {
    q: 'Is GEO replacing SEO?',
    a: 'No. GEO complements traditional SEO by addressing generative AI discovery. Technical SEO and accessible content remain important foundations.',
  },
  {
    q: 'What is the difference between AEO and GEO?',
    a: 'AEO focuses on making information suitable for direct answers. GEO focuses on how brands and content are understood and potentially referenced by generative AI systems.',
  },
  {
    q: 'Does Google AI Overviews use SEO signals?',
    a: "Google's AI-powered search experiences rely on Google's underlying search and ranking systems. Strong technical foundations and useful content remain important, although inclusion is not guaranteed.",
  },
  {
    q: 'Can a website rank on Google but not appear in ChatGPT?',
    a: 'Yes. Search rankings and AI-generated responses are different discovery experiences. Visibility in one does not guarantee visibility in another.',
  },
  {
    q: "How can I check my website's SEO, AEO and GEO readiness?",
    a: 'Use a combined audit that evaluates technical SEO, content structure, answer readiness, entity clarity and crawler accessibility. OverlaySEO provides a unified environment for examining these areas.',
  },
  {
    q: 'Does schema markup guarantee AI visibility?',
    a: 'No. Structured data can help describe page content and entities, but it does not guarantee rankings, AI citations or recommendations.',
  },
];

const TOC_ITEMS = [
  { id: 'what-is-seo', label: '1. What is SEO?' },
  { id: 'what-is-aeo', label: '2. What is AEO?' },
  { id: 'what-is-geo', label: '3. What is GEO?' },
  { id: 'key-differences', label: '4. Key Differences' },
  { id: 'why-seo-alone', label: '5. Why SEO Alone Is Not Enough' },
  { id: 'how-to-optimize', label: '6. How to Optimize for All Three' },
  { id: 'how-to-audit', label: '7. How to Audit Together' },
  { id: 'future', label: '8. Future of Discoverability' },
  { id: 'faq', label: 'Frequently Asked Questions' },
];

export default function SeoVsAeoVsGeoPage() {
  const schemas = [
    getArticleSchema({
      headline: "SEO vs AEO vs GEO: What's the Difference and Why Your Business Needs All Three in 2027?",
      description: META_DESCRIPTION,
      path: ARTICLE_PATH,
      datePublished: '2026-12-20T00:00:00.000Z',
      dateModified: '2026-12-20T00:00:00.000Z',
      keywords: KEYWORDS,
    }),
    getBreadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Blog', path: '/blog' },
      { name: 'SEO vs AEO vs GEO', path: ARTICLE_PATH },
    ]),
    getFaqSchema(FAQS),
  ];

  return (
    <PublicLayout>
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
                <Calendar className="w-3.5 h-3.5" />
                December 20, 2026
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                9 min read
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-[var(--text-primary)] leading-[1.15]">
              SEO vs AEO vs GEO: What&apos;s the Difference and Why Your Business Needs All Three in 2027?
            </h1>

            <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
              {META_DESCRIPTION}
            </p>

            {/* Quick Summary Cards */}
            <div className="grid sm:grid-cols-3 gap-3 pt-2">
              <div className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
                <div className="text-xs font-semibold uppercase tracking-wider text-emerald-500 mb-1">SEO</div>
                <div className="text-sm font-medium text-[var(--text-primary)]">Search Engine Optimization</div>
                <p className="text-xs text-[var(--text-secondary)] mt-1">Crawlability, indexability, metadata, and search rankings.</p>
              </div>
              <div className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
                <div className="text-xs font-semibold uppercase tracking-wider text-sky-500 mb-1">AEO</div>
                <div className="text-sm font-medium text-[var(--text-primary)]">Answer Engine Optimization</div>
                <p className="text-xs text-[var(--text-secondary)] mt-1">Direct, question-led answers structured for extraction.</p>
              </div>
              <div className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
                <div className="text-xs font-semibold uppercase tracking-wider text-violet-500 mb-1">GEO</div>
                <div className="text-sm font-medium text-[var(--text-primary)]">Generative Engine Optimization</div>
                <p className="text-xs text-[var(--text-secondary)] mt-1">Entity clarity, context depth, and AI crawler readiness.</p>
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
              SEO vs AEO vs GEO: The New Rules of Website Discoverability
            </h2>
            <p>
              For years, getting discovered online meant one thing: ranking on Google.
            </p>
            <p>
              Businesses invested in keywords, backlinks, technical SEO, content marketing and website performance to appear on the first page of search results.
            </p>
            <p>
              But the way people discover information is changing.
            </p>
            <p>
              Someone looking for project management software might search Google. Someone else might ask ChatGPT for the best project management tools. Another person might use Perplexity to compare products and receive an answer containing links to supporting sources.
            </p>
            <p>
              These are different discovery experiences, and they create a new challenge for businesses. Your website needs to be understandable, accessible and useful across traditional search engines and AI-powered discovery platforms.
            </p>
            <p>
              This is where three disciplines come together:
            </p>
            <ul className="space-y-2 pl-5 list-disc">
              <li>
                <strong className="text-[var(--text-primary)]">SEO:</strong> Search Engine Optimization.
              </li>
              <li>
                <strong className="text-[var(--text-primary)]">AEO:</strong> Answer Engine Optimization.
              </li>
              <li>
                <strong className="text-[var(--text-primary)]">GEO:</strong> Generative Engine Optimization.
              </li>
            </ul>
            <p>
              Although these terms are related, they solve different problems. In this guide, we&apos;ll explore how each works, what makes them different, and how to build a website optimization strategy that accounts for all three.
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
              SEO is the process of improving your website so search engines can discover, understand, index and rank its pages for relevant searches.
            </p>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Consider a company selling accounting software. When someone searches for &quot;best accounting software for startups&quot;, the company wants its website to appear among the relevant results.
            </p>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Traditional SEO focuses on several important areas:
            </p>

            <div className="grid sm:grid-cols-3 gap-4">
              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2.5">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">Technical SEO</h3>
                <ul className="space-y-1.5 text-sm text-[var(--text-secondary)] list-disc pl-4">
                  <li>Crawlability and indexability</li>
                  <li>XML sitemaps and robots.txt</li>
                  <li>Canonical URLs</li>
                  <li>Website performance</li>
                  <li>Mobile usability</li>
                  <li>Internal linking</li>
                  <li>Structured data</li>
                </ul>
              </div>

              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2.5">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">On-page SEO</h3>
                <ul className="space-y-1.5 text-sm text-[var(--text-secondary)] list-disc pl-4">
                  <li>Page titles and meta descriptions</li>
                  <li>Heading hierarchy</li>
                  <li>Keyword relevance</li>
                  <li>Search intent</li>
                  <li>Content quality</li>
                  <li>Image alt text</li>
                </ul>
              </div>

              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2.5">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">Off-page SEO</h3>
                <ul className="space-y-1.5 text-sm text-[var(--text-secondary)] list-disc pl-4">
                  <li>Relevant backlinks</li>
                  <li>Brand mentions</li>
                  <li>Industry authority</li>
                  <li>Digital reputation</li>
                </ul>
              </div>
            </div>

            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              The objective is to make your website relevant and technically accessible to search engines.
            </p>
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
              AEO focuses on making your content easy for answer engines to understand and use when responding to specific questions. Instead of simply displaying a list of websites, answer engines aim to provide direct answers.
            </p>
            <div className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-sm text-[var(--text-secondary)]">
              <span className="font-medium text-[var(--text-primary)]">Example query: </span>
              &quot;What is the difference between a CRM and an ERP?&quot;
              <p className="mt-1.5">
                A website with a clear, concise explanation, meaningful headings and supporting context is easier to interpret than a page filled with vague marketing language.
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="text-base font-semibold text-[var(--text-primary)]">AEO focuses on:</h3>
              <ul className="grid sm:grid-cols-2 gap-2 text-sm text-[var(--text-secondary)]">
                {[
                  'Question-based content',
                  'Direct and useful answers',
                  'Descriptive headings',
                  'FAQ sections',
                  'Structured information',
                  'Clearly defined entities',
                  'Supporting evidence and references',
                ].map((point) => (
                  <li key={point} className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-sky-500 shrink-0" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              AEO doesn&apos;t mean adding an FAQ section to every page and expecting automatic visibility. The content must genuinely answer the questions people are asking.
            </p>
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
              GEO focuses on improving how your website and brand are understood, evaluated and potentially referenced by generative AI systems, including ChatGPT, Perplexity, Google AI Overviews, Gemini, and other AI-powered discovery experiences.
            </p>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Imagine someone asks: &quot;Which SEO platforms can help SaaS companies optimize their websites for AI search?&quot; AI systems may synthesize information from multiple sources. Your website needs to communicate what your product does, who it serves, which problems it solves and why its information is trustworthy.
            </p>
            <div className="space-y-2">
              <h3 className="text-base font-semibold text-[var(--text-primary)]">GEO considers:</h3>
              <ul className="grid sm:grid-cols-2 gap-2 text-sm text-[var(--text-secondary)]">
                {[
                  'Brand and entity consistency',
                  'Clear product descriptions',
                  'Relevant topical coverage',
                  'Supporting evidence',
                  'Accessible website content',
                  'Crawlability and AI crawler accessibility',
                  'Consistent information across relevant sources',
                ].map((point) => (
                  <li key={point} className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-violet-500 shrink-0" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Importantly, GEO cannot guarantee that an AI platform will cite your website. These systems control their own retrieval and recommendation processes. The goal is to improve the quality and accessibility of the information available about your business.
            </p>
          </section>

          {/* Section 4: Key Differences Table */}
          <section id="key-differences" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-500">
              <Layers className="w-4 h-4" />
              Section 4
            </div>
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              4. SEO vs AEO vs GEO: Key Differences
            </h2>

            <div className="overflow-x-auto rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
                    <th className="py-3.5 px-4 font-semibold text-[var(--text-primary)]">Area</th>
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

            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              These disciplines overlap considerably. They should work together rather than operate as isolated marketing activities.
            </p>
          </section>

          {/* Section 5: Why SEO Alone Is Not Enough */}
          <section id="why-seo-alone" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              5. Why Traditional SEO Alone Is No Longer the Complete Strategy
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Imagine you have a technically excellent website. Your pages load quickly, your titles are optimized, your sitemap works and your website is indexed. But consider these problems:
            </p>
            <ul className="space-y-2 pl-5 list-disc text-base text-[var(--text-secondary)]">
              <li>Your homepage never clearly explains what your product does.</li>
              <li>Your service pages contain generic descriptions.</li>
              <li>Your articles don&apos;t answer specific customer questions.</li>
              <li>Your brand is described differently across pages.</li>
              <li>Your important information is difficult to extract.</li>
              <li>Your website provides little supporting evidence.</li>
            </ul>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Your technical SEO might be healthy while your content remains difficult for people and AI systems to interpret. This is why website optimization needs to go beyond traditional keyword placement.
            </p>
          </section>

          {/* Section 6: 6 Steps */}
          <section id="how-to-optimize" className="scroll-mt-24 space-y-6 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              6. How to Optimize Your Website for SEO, AEO and GEO
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Let&apos;s turn the concepts into an actionable process.
            </p>

            <div className="space-y-4">
              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">
                  Step 1: Establish a clear website identity
                </h3>
                <p className="text-sm text-[var(--text-secondary)]">
                  Every important page should communicate: What is this business? What does it offer? Who is it for? What problem does it solve? What makes it different?
                </p>
                <p className="text-sm text-[var(--text-secondary)]">
                  Avoid vague statements such as &quot;We provide revolutionary digital solutions.&quot; Prefer something specific: &quot;Cloud-based inventory management software for multi-location retail businesses.&quot; Specificity improves understanding.
                </p>
              </div>

              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">
                  Step 2: Improve your page structure
                </h3>
                <p className="text-sm text-[var(--text-secondary)]">
                  Use one descriptive H1 for the primary topic. Organize supporting information using meaningful H2 and H3 headings. Make every section answer a specific question or explain a distinct concept.
                </p>
              </div>

              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">
                  Step 3: Strengthen technical SEO
                </h3>
                <p className="text-sm text-[var(--text-secondary)]">
                  Review title tags and meta descriptions, canonical URLs, robots directives, XML sitemaps, internal links, HTTP status codes, mobile rendering, and structured data.
                </p>
              </div>

              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">
                  Step 4: Build answer-ready content
                </h3>
                <p className="text-sm text-[var(--text-secondary)]">
                  Identify the questions your audience actually asks. Create dedicated explanations, comparison articles, tutorials and FAQs. Lead with the answer, then provide context, examples and supporting details.
                </p>
              </div>

              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">
                  Step 5: Improve entity consistency
                </h3>
                <p className="text-sm text-[var(--text-secondary)]">
                  Ensure your business name, product descriptions, services and industry positioning are consistent throughout your website. Use appropriate structured data where relevant.
                </p>
              </div>

              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">
                  Step 6: Monitor AI discovery readiness
                </h3>
                <p className="text-sm text-[var(--text-secondary)]">
                  Check whether important pages are accessible to relevant crawlers and review how your content appears in different discovery experiences. Remember that crawler accessibility is only one part of AI visibility.
                </p>
              </div>
            </div>
          </section>

          {/* Section 7: Auditing All Three */}
          <section id="how-to-audit" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              7. How to Audit All Three Together
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Checking SEO, AEO and GEO manually across dozens of pages can become difficult. A practical audit should evaluate three layers:
            </p>

            <div className="grid sm:grid-cols-3 gap-4">
              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2.5">
                <h3 className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">SEO health</h3>
                <ul className="space-y-1.5 text-sm text-[var(--text-secondary)] list-disc pl-4">
                  <li>Metadata completeness</li>
                  <li>Heading structure</li>
                  <li>Indexability</li>
                  <li>Canonical configuration</li>
                  <li>Internal linking</li>
                  <li>Sitemap health</li>
                </ul>
              </div>

              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2.5">
                <h3 className="text-sm font-semibold text-sky-600 dark:text-sky-400">AEO readiness</h3>
                <ul className="space-y-1.5 text-sm text-[var(--text-secondary)] list-disc pl-4">
                  <li>Question coverage</li>
                  <li>Direct-answer quality</li>
                  <li>FAQ opportunities</li>
                  <li>Content clarity</li>
                  <li>Structured information</li>
                </ul>
              </div>

              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2.5">
                <h3 className="text-sm font-semibold text-violet-600 dark:text-violet-400">GEO readiness</h3>
                <ul className="space-y-1.5 text-sm text-[var(--text-secondary)] list-disc pl-4">
                  <li>Brand identity</li>
                  <li>Entity consistency</li>
                  <li>Contextual completeness</li>
                  <li>AI crawler accessibility</li>
                  <li>Evidence and source clarity</li>
                </ul>
              </div>
            </div>

            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              This is precisely the type of combined website intelligence that platforms such as{' '}
              <Link href="/" className="text-emerald-500 hover:underline font-medium">
                OverlaySEO
              </Link>{' '}
              are designed to help with. With OverlaySEO, you can inspect live website pages, evaluate SEO, AEO and GEO signals, identify content opportunities and review AI-generated optimization proposals before approving changes.
            </p>
          </section>

          {/* Section 8: Future */}
          <section id="future" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              8. The Future of Website Discoverability
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              SEO isn&apos;t disappearing. AEO isn&apos;t a replacement for SEO, and GEO isn&apos;t a shortcut to appearing in AI-generated responses.
            </p>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              They represent complementary approaches to a broader objective: making your website discoverable and understandable wherever people search for information. Businesses that invest in technically sound websites, useful content, clear positioning and consistent information will be better prepared for evolving discovery experiences.
            </p>
            <p className="text-base font-medium text-[var(--text-primary)] leading-relaxed">
              The most important question is no longer simply whether your website can rank. It&apos;s whether your website communicates its value clearly across the entire discovery journey.
            </p>
          </section>

          {/* FAQ Section */}
          <section id="faq" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              Frequently Asked Questions
            </h2>
            <div className="space-y-4">
              {FAQS.map((faq) => (
                <div
                  key={faq.q}
                  className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2"
                >
                  <h3 className="text-base font-semibold text-[var(--text-primary)]">{faq.q}</h3>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{faq.a}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Closing CTA */}
          <section className="p-6 sm:p-8 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-4">
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              Ready to understand your website beyond traditional SEO?
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed max-w-2xl">
              Explore{' '}
              <Link href="/" className="text-emerald-500 hover:underline font-medium">
                OverlaySEO
              </Link>{' '}
              to inspect your website, discover optimization opportunities and review improvements across SEO, AEO and GEO. Better discoverability starts with better website intelligence.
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
                href="/guides"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
              >
                Explore Guides
              </Link>
            </div>
          </section>
        </article>
      </GuideContainer>
    </PublicLayout>
  );
}

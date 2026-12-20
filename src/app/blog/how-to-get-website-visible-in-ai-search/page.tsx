import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Globe,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { Breadcrumbs, GuideContainer } from '@/components/layout/Containers';
import { AiSearchChecklist } from '@/components/blog/AiSearchChecklist';
import { buildPageMetadata } from '@/lib/seo/siteConfig';
import { getArticleSchema, getBreadcrumbSchema, getFaqSchema } from '@/lib/seo/schema';

const ARTICLE_PATH = '/blog/how-to-get-website-visible-in-ai-search';
const META_TITLE = 'How to Get Your Website Visible in AI Search (2027)';
const META_DESCRIPTION =
  'Learn how to improve website visibility in ChatGPT, Perplexity and Google AI Overviews with practical GEO, technical SEO and content optimization strategies.';
const KEYWORDS = [
  'How to get website visible in AI search',
  'ChatGPT website visibility',
  'Perplexity SEO',
  'Google AI Overviews optimization',
  'AI search visibility',
  'GEO optimization',
  'AI search engine optimization',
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

const TECHNICAL_CHECKS = [
  { element: 'robots.txt', verify: 'Important crawlers are not unintentionally blocked' },
  { element: 'XML sitemap', verify: 'Important canonical pages are discoverable' },
  { element: 'HTTP status', verify: 'Pages return appropriate responses' },
  { element: 'Canonical tags', verify: 'Preferred URLs are correctly identified' },
  { element: 'Mobile rendering', verify: 'Important content is available on mobile' },
  { element: 'JavaScript rendering', verify: 'Main page content is accessible' },
  { element: 'Internal links', verify: 'Important pages can be discovered' },
  { element: 'Metadata', verify: 'Titles and descriptions accurately describe pages' },
];

const PAGE_PRIORITIES = [
  { page: 'Homepage', priority: 'Brand identity and product positioning' },
  { page: 'Pricing', priority: 'Plans, features and pricing clarity' },
  { page: 'Features', priority: 'Specific product capabilities' },
  { page: 'Documentation', priority: 'Accurate technical explanations' },
  { page: 'Blog', priority: 'Educational questions and topical coverage' },
  { page: 'About', priority: 'Business identity and credibility' },
];

const FAQS = [
  {
    q: 'How do I get my website mentioned in ChatGPT?',
    a: 'Build useful, accessible and well-structured content, maintain clear brand information and ensure relevant pages can be discovered. ChatGPT controls its own retrieval and response systems, so mentions cannot be guaranteed.',
  },
  {
    q: 'How do I get my website indexed by Perplexity?',
    a: "Make important pages publicly accessible, maintain a sensible site structure and review crawler access policies. Perplexity's own documentation should be consulted for its current crawling requirements.",
  },
  {
    q: 'Does Google AI Overviews use traditional SEO?',
    a: "Google AI Overviews operate within Google's search ecosystem. Traditional SEO fundamentals, helpful content and technical accessibility remain relevant, but there is no guaranteed route to inclusion.",
  },
  {
    q: 'What is GEO in digital marketing?',
    a: 'Generative Engine Optimization is the practice of improving how a business and its content can be understood and potentially referenced by generative AI systems.',
  },
  {
    q: 'Is AI SEO different from traditional SEO?',
    a: 'AI SEO generally refers to optimization strategies that account for AI-powered discovery alongside traditional search. It builds on many existing SEO principles while emphasizing contextual clarity, entities and answer-ready information.',
  },
  {
    q: 'Can structured data improve AI search visibility?',
    a: 'Structured data can help supported systems interpret website content, but it does not guarantee rankings, citations or AI recommendations.',
  },
  {
    q: 'How often should I audit my website for AI search readiness?',
    a: 'Audit after significant website changes and establish a regular monitoring schedule based on your publishing activity, technical changes and business requirements.',
  },
];

const TOC_ITEMS = [
  { id: 'how-ai-discovery-works', label: '1. How AI Discovery Works' },
  { id: 'technical-accessibility', label: '2. Technical Accessibility' },
  { id: 'answer-real-questions', label: '3. Answer Real Questions' },
  { id: 'brand-entity-identity', label: '4. Brand & Entity Identity' },
  { id: 'structured-data', label: '5. Structured Data' },
  { id: 'topical-authority', label: '6. Topical Authority' },
  { id: 'evidence-based-content', label: '7. Evidence-Based Content' },
  { id: 'optimize-individual-pages', label: '8. Optimize Pages Individually' },
  { id: 'measure-visibility', label: '9. Measure AI Visibility' },
  { id: 'repeatable-workflow', label: '10. Repeatable Workflow' },
  { id: 'how-overlayseo-helps', label: '11. How OverlaySEO Helps' },
  { id: 'future-of-search', label: '12. Future of Search' },
  { id: 'faq', label: 'Frequently Asked Questions' },
];

export default function HowToGetWebsiteVisibleInAiSearchPage() {
  const schemas = [
    getArticleSchema({
      headline: 'How to Make Your Website Visible in ChatGPT, Perplexity and Google AI Overviews',
      description: META_DESCRIPTION,
      path: ARTICLE_PATH,
      datePublished: '2026-12-20T00:00:00.000Z',
      dateModified: '2026-12-20T00:00:00.000Z',
      keywords: KEYWORDS,
    }),
    getBreadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Blog', path: '/blog' },
      { name: 'AI Search Visibility', path: ARTICLE_PATH },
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
                <Calendar className="w-3.5 h-3.5" />
                December 20, 2026
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                11 min read
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-[var(--text-primary)] leading-[1.15]">
              How to Make Your Website Visible in ChatGPT, Perplexity and Google AI Overviews
            </h1>

            <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
              {META_DESCRIPTION}
            </p>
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
              Imagine someone searching for a product or service that your business offers. Instead of opening Google and browsing ten different websites, they ask ChatGPT:
            </p>
            <blockquote className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-sm sm:text-base italic text-[var(--text-primary)]">
              &quot;What&apos;s the best platform for optimizing my website for search engines and AI discovery?&quot;
            </blockquote>
            <p>
              The AI responds with an explanation, compares several options and may reference specific websites. Your competitor gets mentioned. Your business doesn&apos;t.
            </p>
            <p>
              This creates an important question for website owners: how do you make your website more discoverable across AI-powered search experiences?
            </p>
            <p>
              The answer involves more than adding an AI-related keyword to your homepage. You need a website that communicates its purpose clearly, provides useful information, maintains technical accessibility and establishes consistent brand context. This guide explains how to approach that process.
            </p>
          </section>

          {/* Section 1 */}
          <section id="how-ai-discovery-works" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-500">
              <Globe className="w-4 h-4" />
              Section 1
            </div>
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              1. Understand How AI-Powered Search Discovery Works
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Different AI platforms use different systems to retrieve, process and present information. Understanding their differences is important.
            </p>

            <div className="grid sm:grid-cols-3 gap-4">
              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">ChatGPT</h3>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  ChatGPT can provide answers using its existing model knowledge and, when search is used, information retrieved from external sources. Your website&apos;s content may become relevant to those responses when it is accessible and useful to the retrieval process.
                </p>
              </div>
              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">Perplexity</h3>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  Perplexity is designed around answer generation with linked sources. Clear, relevant and informative pages can provide useful material for answering user queries.
                </p>
              </div>
              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">Google AI Overviews</h3>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  Google AI Overviews provide AI-generated summaries within Google Search. They operate within Google&apos;s search ecosystem, making traditional search fundamentals and helpful, relevant content important.
                </p>
              </div>
            </div>

            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              These platforms are not identical. Optimizing for one does not guarantee visibility on another.
            </p>
          </section>

          {/* Section 2 */}
          <section id="technical-accessibility" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-500">
              <ShieldCheck className="w-4 h-4" />
              Section 2
            </div>
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              2. Start With Technical Accessibility
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Before improving your content, make sure your website can actually be accessed and interpreted. Check the following:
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

            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              A common mistake is assuming that a website looking perfect in a browser means every crawler can access all its important content. Rendering, permissions, scripts and indexing directives can create unexpected issues.
            </p>

            <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2">
              <h3 className="text-base font-semibold text-[var(--text-primary)]">What about AI crawlers?</h3>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                Some AI services publish documentation about their crawlers and access controls. For example, OpenAI documents its crawlers and their purposes. Website owners should understand the distinction between search-related crawling and other automated access, then configure their website according to their intended policies. Do not blindly allow every bot. Review your access requirements first.
              </p>
            </div>
          </section>

          {/* Section 3 */}
          <section id="answer-real-questions" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              3. Write Content That Answers Real Questions
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              AI search experiences are built around user questions and information needs. Your website should address those needs directly. For example, instead of publishing only &quot;Advanced Business Automation Platform&quot;, create useful supporting content:
            </p>
            <ul className="space-y-2 pl-5 list-disc text-base text-[var(--text-secondary)]">
              <li>What is business automation?</li>
              <li>How does business automation work?</li>
              <li>Which business processes should be automated?</li>
              <li>What should businesses consider before choosing an automation platform?</li>
              <li>How does automation compare with manual workflows?</li>
            </ul>

            <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-3 text-sm text-[var(--text-secondary)]">
              <div className="text-xs font-semibold uppercase tracking-wider text-emerald-500">
                Useful content structure example
              </div>
              <p>
                <strong className="text-[var(--text-primary)]">Question:</strong> What is technical SEO?
              </p>
              <p>
                <strong className="text-[var(--text-primary)]">Direct answer:</strong> Technical SEO is the process of improving a website&apos;s technical infrastructure so search engines can crawl, understand and index its pages effectively.
              </p>
              <p>
                <strong className="text-[var(--text-primary)]">Supporting explanation:</strong> This includes crawlability, canonical URLs, sitemaps, rendering, site architecture and other technical elements.
              </p>
              <p>
                <strong className="text-[var(--text-primary)]">Practical example:</strong> A page with an incorrect noindex directive may be excluded from search indexing even when its content is valuable.
              </p>
            </div>

            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              This structure improves clarity for readers and makes important information easier to identify.
            </p>
          </section>

          {/* Section 4 */}
          <section id="brand-entity-identity" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              4. Establish Strong Brand and Entity Identity
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              AI systems need context to understand what a business represents. Imagine your website mentions your company name but never clearly explains your industry, products, target customers, core services, expertise, or product use cases. The website may contain plenty of text without communicating a coherent identity.
            </p>

            <div className="grid sm:grid-cols-3 gap-4">
              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2.5">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">Your homepage should explain</h3>
                <ul className="space-y-1.5 text-sm text-[var(--text-secondary)] list-disc pl-4">
                  <li>Your business name</li>
                  <li>What your business does</li>
                  <li>Who your customers are</li>
                  <li>Which problems you solve</li>
                  <li>What differentiates your offering</li>
                </ul>
              </div>
              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2.5">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">Your product pages should explain</h3>
                <ul className="space-y-1.5 text-sm text-[var(--text-secondary)] list-disc pl-4">
                  <li>What the product is</li>
                  <li>How it works</li>
                  <li>Who should use it</li>
                  <li>Important features</li>
                  <li>Limitations and requirements</li>
                  <li>Relevant integrations</li>
                </ul>
              </div>
              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2.5">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">Your supporting content should demonstrate</h3>
                <ul className="space-y-1.5 text-sm text-[var(--text-secondary)] list-disc pl-4">
                  <li>Industry knowledge</li>
                  <li>Practical examples</li>
                  <li>Original explanations</li>
                  <li>Documented experience</li>
                  <li>Consistent terminology</li>
                </ul>
              </div>
            </div>

            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Brand clarity is not achieved by repeating your company name everywhere. It comes from communicating a consistent, meaningful identity.
            </p>
          </section>

          {/* Section 5 */}
          <section id="structured-data" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              5. Use Structured Data Correctly
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Structured data helps describe information on your website in a format that supported search systems can interpret. Depending on the page, relevant Schema.org types may include Organization, SoftwareApplication, Article, Product, BreadcrumbList, and FAQPage where applicable.
            </p>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              For example, a software product page may use SoftwareApplication structured data to describe the application, while a blog article may use Article or BlogPosting. However, structured data must accurately represent visible page content and comply with the relevant platform guidelines. Adding every available schema type to every page is not a useful strategy, and schema markup does not guarantee AI citations or enhanced search appearances.
            </p>
          </section>

          {/* Section 6 */}
          <section id="topical-authority" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              6. Build Topical Authority Instead of Publishing Random Articles
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              One article about SEO does not establish comprehensive expertise in SEO. Create connected content around important topics. For example, a business focused on website optimization could build a content cluster around AI Search Optimization:
            </p>
            <ul className="grid sm:grid-cols-2 gap-2 text-sm text-[var(--text-secondary)] p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>What is Generative Engine Optimization?</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <Link href="/blog/seo-vs-aeo-vs-geo" className="text-emerald-500 hover:underline font-medium">
                  SEO vs AEO vs GEO
                </Link>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>How ChatGPT search discovers websites</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>How Perplexity uses website sources</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>How to optimize content for AI answers</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Technical SEO requirements for AI discovery</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>How to measure AI search visibility</span>
              </li>
            </ul>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Connect these articles through relevant internal links. A good internal linking structure helps readers explore related information and gives crawlers additional paths through your website. Avoid creating dozens of nearly identical articles just to target variations of the same keyword. Useful depth is more valuable than artificial volume.
            </p>
          </section>

          {/* Section 7 */}
          <section id="evidence-based-content" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              7. Make Your Content Evidence-Based
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              AI-generated answers need information that can be evaluated and contextualized. Your content should distinguish between verified facts, opinions, estimates, predictions, product claims, and illustrative examples.
            </p>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              For example, avoid publishing &quot;Our platform increases AI search visibility by 300%&quot; unless you have reliable evidence supporting that claim. Instead, explain what your platform actually checks, what its measurements represent and what outcomes cannot be guaranteed. Use original research, documented examples, relevant references and transparent methodology whenever possible.
            </p>
          </section>

          {/* Section 8 */}
          <section id="optimize-individual-pages" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              8. Optimize Important Pages Individually
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Not every page on your website serves the same purpose. Your homepage, pricing page, feature pages, documentation and blog articles have different search intents.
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

            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              A homepage should not be forced to answer every possible question. Build dedicated pages for important topics and connect them through a logical site structure.
            </p>
          </section>

          {/* Section 9 */}
          <section id="measure-visibility" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              9. Measure AI Search Visibility
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              One of the biggest challenges with AI search optimization is measurement. Traditional SEO provides established measurements such as impressions, clicks, average positions and indexed pages through tools such as Google Search Console. AI discovery requires additional monitoring:
            </p>
            <ul className="grid sm:grid-cols-2 gap-2 text-sm text-[var(--text-secondary)] pl-5 list-disc">
              <li>Referral traffic from AI platforms</li>
              <li>Brand mentions in relevant AI responses</li>
              <li>Linked source URLs</li>
              <li>Relevant query coverage</li>
              <li>Landing-page engagement</li>
              <li>Conversions from AI-referred visitors</li>
              <li>Changes in visibility over time</li>
            </ul>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              You can create a repeatable monitoring process by testing target queries (for example, &quot;Best website SEO audit platforms for SaaS companies&quot;), recording whether your brand is mentioned or cited, and repeating those checks periodically. Remember that responses can vary based on search settings, location, personalization and time. A single test is not a reliable visibility measurement.
            </p>
          </section>

          {/* Section 10: Interactive Workflow */}
          <section id="repeatable-workflow" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              10. Use a Repeatable Website Optimization Workflow
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Instead of making random changes, follow a structured process.
            </p>

            <AiSearchChecklist />

            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Once you have identified the gaps, prioritize them by impact and implementation effort. Fix technical blockers before spending time rewriting already-accessible content.
            </p>
          </section>

          {/* Section 11 */}
          <section id="how-overlayseo-helps" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              11. How OverlaySEO Helps With AI Search Readiness
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Understanding these requirements is one thing. Auditing them across an entire website is another. OverlaySEO by affynk brings website inspection, traditional SEO, AEO and GEO analysis into one environment.
            </p>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">Inspect live website pages</h3>
                <p className="text-sm text-[var(--text-secondary)]">
                  Use Visual Studio to navigate live pages, switch between desktop, tablet and mobile views, and inspect individual website elements.
                </p>
              </div>
              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">Analyze SEO, AEO and GEO</h3>
                <p className="text-sm text-[var(--text-secondary)]">
                  Evaluate website signals across traditional search optimization, answer readiness, generative search readiness, technical health and content structure.
                </p>
              </div>
              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">Understand individual page elements</h3>
                <p className="text-sm text-[var(--text-secondary)]">
                  Inspect headings, metadata, page content and other important elements instead of relying only on a single website-wide score.
                </p>
              </div>
              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">Generate reviewable improvements &amp; keep control</h3>
                <p className="text-sm text-[var(--text-secondary)]">
                  Review before-and-after optimization proposals, preserve snapshots and revert changes when necessary.
                </p>
              </div>
            </div>

            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              The goal is not to automate SEO blindly. It is to make website optimization more understandable, measurable and manageable.
            </p>
          </section>

          {/* Section 12 */}
          <section id="future-of-search" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              12. The Future of Search Belongs to Discoverable Websites
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              AI-powered discovery is changing how people find information, compare products and evaluate businesses. But the fundamentals of a useful website haven&apos;t changed: your content needs to be accurate, your website needs to be technically accessible, your business needs to communicate what it does, and your pages need to provide genuine value.
            </p>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              SEO, AEO and GEO work best when they support the same objective: helping people and discovery systems understand your website. You cannot guarantee that ChatGPT, Perplexity or Google will recommend your business, but you can make your website clearer, more accessible, more informative and better prepared for the changing search landscape.
            </p>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Start with your website. Understand what&apos;s missing. Then make improvements backed by evidence.{' '}
              <Link href="/" className="text-emerald-500 hover:underline font-medium">
                Explore OverlaySEO
              </Link>{' '}
              to inspect your website across SEO, AEO and GEO.
            </p>
          </section>

          {/* FAQ */}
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
              Want to understand how your website performs across traditional and AI-powered discovery?
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed max-w-2xl">
              Try{' '}
              <Link href="/" className="text-emerald-500 hover:underline font-medium">
                OverlaySEO by affynk
              </Link>{' '}
              and start with a deeper website inspection. Understand your website. Improve your discoverability.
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
                <BookOpen className="w-4 h-4" />
                Read: SEO vs AEO vs GEO
              </Link>
            </div>
          </section>
        </article>
      </GuideContainer>
    </PublicLayout>
  );
}

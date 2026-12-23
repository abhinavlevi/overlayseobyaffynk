import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  Braces,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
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
import { SchemaImplementationChecklist } from '@/components/blog/SchemaImplementationChecklist';
import { EntityGraphSchemaDiagram } from '@/components/blog/ArticleDiagrams';
import { SITE_URL, buildPageMetadata } from '@/lib/seo/siteConfig';
import { getArticleSchema, getBreadcrumbSchema, getFaqSchema } from '@/lib/seo/schema';

const ARTICLE_PATH = '/blog/schema-markup-for-ai-search';
const ARTICLE_URL = `${SITE_URL}${ARTICLE_PATH}`;
const OG_IMAGE_URL = `${SITE_URL}/og/schema-markup-for-ai-search-og.png`;
const META_TITLE = 'Schema Markup for AI Search: JSON-LD & Entity Guide (2027)';
const META_DESCRIPTION =
  'Learn how schema markup and JSON-LD help search engines and AI systems understand your website entities, plus 8 essential schema types and validation steps.';
const KEYWORDS = [
  'Schema Markup for AI Search',
  'JSON-LD SEO',
  'Structured data SEO',
  'Schema.org types',
  'Organization schema',
  'SoftwareApplication schema',
  'Entity SEO',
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
        alt: 'Schema Markup for AI Search: How JSON-LD & Structured Data Clarify Entities',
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

const BENEFITS = [
  {
    num: '1',
    title: 'Better content understanding',
    desc: 'Structured data describes the type and meaning of information on a page. An Article schema identifies headline, author, publication date, and publisher; a Product schema describes product details; an Organization schema identifies official company details.',
  },
  {
    num: '2',
    title: 'Eligibility for enhanced search appearances',
    desc: "Google uses supported structured data to understand pages and determine eligibility for certain rich results. However, valid schema does not guarantee that Google will display a rich result.",
  },
  {
    num: '3',
    title: 'Clearer entity relationships',
    desc: 'Structured data connects your organization, website, products, and authors so machines understand that an organization publishes a website, an author writes an article, or a company develops a software product.',
  },
  {
    num: '4',
    title: 'More consistent machine-readable information',
    desc: 'Structured data gives systems a standardized way to interpret important website information across pages containing multiple types of content, services, and entities.',
  },
  {
    num: '5',
    title: 'A stronger technical foundation for AI discovery',
    desc: 'Structured data provides additional context, though it does not guarantee that ChatGPT, Gemini, Perplexity, or another AI system will cite or recommend your website. It works best as part of a broader strategy.',
  },
];

const SCHEMA_TYPES = [
  {
    name: '1. Organization schema',
    summary:
      'Describes a company or organization, including name, website URL, logo, contact information, and official social profiles using sameAs.',
  },
  {
    name: '2. WebSite schema',
    summary: 'Describes your website as an entity, identifying the website name, URL, and publisher relationship.',
  },
  {
    name: '3. WebPage schema',
    summary: 'Describes an individual webpage with its name, description, URL, and relationship to the broader website.',
  },
  {
    name: '4. Article schema',
    summary:
      'Describes blog posts and editorial content using headline, author, datePublished, dateModified, image, publisher, and mainEntityOfPage.',
  },
  {
    name: '5. BreadcrumbList schema',
    summary: 'Describes the navigational hierarchy of a page (for example, Home > Blog > Schema Markup) within your site structure.',
  },
  {
    name: '6. Product schema',
    summary: 'Describes product pages with accurate product names, images, descriptions, brands, and supported offer details.',
  },
  {
    name: '7. SoftwareApplication schema',
    summary: 'Particularly relevant to SaaS products, describing software name, applicationCategory, operatingSystem, and offers.',
  },
  {
    name: '8. FAQPage schema',
    summary:
      'Describes frequently asked questions and answers. Google has restricted FAQ rich results primarily to authoritative government and health websites, so do not add FAQ schema expecting guaranteed rich-result visibility.',
  },
];

const PAGE_TO_SCHEMA = [
  { page: 'Homepage', schema: 'Organization, WebSite' },
  { page: 'Blog article', schema: 'Article, WebPage, BreadcrumbList' },
  { page: 'Product page', schema: 'Product, WebPage' },
  { page: 'SaaS landing page', schema: 'SoftwareApplication, Organization' },
  { page: 'About page', schema: 'AboutPage, WebPage' },
  { page: 'Service page', schema: 'Service, WebPage' },
];

const MISTAKES = [
  { title: '1. Adding irrelevant schema types', desc: 'Do not add Product schema to a generic blog post simply because your company sells software.' },
  { title: '2. Inventing reviews and ratings', desc: 'Never generate fake aggregate ratings or testimonials through structured data.' },
  { title: '3. Using inconsistent business information', desc: 'Company names, logos, URLs, and other entity details should remain consistent across all routes.' },
  { title: '4. Marking up invisible information', desc: 'Do not describe information using schema that visitors cannot reasonably find on the page.' },
  { title: '5. Duplicating structured data', desc: 'Multiple plugins or components can generate conflicting JSON-LD scripts. Inspect the final rendered HTML.' },
  { title: '6. Forgetting dynamic pages', desc: 'Ensure dynamically routed pages each generate their own accurate metadata and structured data.' },
  { title: '7. Assuming schema guarantees AI citations', desc: 'Structured data is not an AI ranking switch; AI visibility depends on multiple content and technical factors.' },
];

const DISCIPLINE_FIT = [
  { discipline: 'SEO', objective: 'Search engine visibility', role: 'Helps describe pages and entities' },
  { discipline: 'AEO', objective: 'Answer engine readiness', role: 'Adds structured context to information' },
  { discipline: 'GEO', objective: 'Generative search discoverability', role: 'Supports consistent machine-readable context' },
];

const FAQS: FaqItem[] = [
  {
    q: 'Does schema markup improve Google rankings?',
    a: 'There is no guarantee that adding schema directly improves rankings. It can help Google understand page information and may make eligible pages qualify for supported rich results.',
  },
  {
    q: 'Is JSON-LD better than Microdata?',
    a: 'Google generally recommends JSON-LD because it is easier to implement and maintain without modifying individual HTML tags, though Google supports other formats as well.',
  },
  {
    q: 'Does ChatGPT use schema markup?',
    a: 'There is no universal guarantee that ChatGPT uses a website’s JSON-LD as a direct source of information. Structured data should be part of a broader machine-readable website strategy alongside clear HTML copy.',
  },
  {
    q: 'Does every website need schema markup?',
    a: 'Not every website needs every schema type. Implement relevant markup that accurately describes your pages, organization, and content.',
  },
  {
    q: 'What is the difference between Schema.org and JSON-LD?',
    a: 'Schema.org provides the standardized vocabulary used to describe entities and relationships. JSON-LD is the JSON-based format used to express that structured information in HTML.',
  },
  {
    q: 'Can incorrect schema cause SEO problems?',
    a: 'Incorrect or misleading structured data can make pages ineligible for rich results and may violate Google’s structured data policies.',
  },
  {
    q: 'How often should structured data be audited?',
    a: 'Review it whenever you change page templates, product information, URLs, content types, or website architecture. Periodic validation is also recommended.',
  },
];

const TOC_ITEMS = [
  { id: 'what-is-schema', label: '1. What is Schema Markup?' },
  { id: 'what-is-json-ld', label: '2. What is JSON-LD?' },
  { id: 'why-it-matters', label: '3. Why Structured Data Matters' },
  { id: 'eight-schema-types', label: '4. 8 Essential Schema Types' },
  { id: 'how-to-implement', label: '5. How to Implement Schema' },
  { id: 'mistakes-to-avoid', label: '6. 7 Mistakes to Avoid' },
  { id: 'seo-aeo-geo-fit', label: '7. Schema in SEO, AEO & GEO' },
  { id: 'checklist', label: '8. Implementation Checklist' },
  { id: 'how-overlayseo-helps', label: '9. How OverlaySEO Helps' },
  { id: 'faq', label: 'Frequently Asked Questions' },
];

export default function SchemaMarkupForAiSearchPage() {
  const schemas = [
    {
      ...getArticleSchema({
        headline: 'Schema Markup for AI Search: How Structured Data Helps Search Engines Understand Your Website',
        description: META_DESCRIPTION,
        path: ARTICLE_PATH,
        datePublished: '2026-12-22T00:00:00.000Z',
        dateModified: '2026-12-22T00:00:00.000Z',
        keywords: KEYWORDS,
      }),
      image: OG_IMAGE_URL,
      articleSection: 'Structured Data & Entity SEO',
    },
    getBreadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Blog', path: '/blog' },
      { name: 'Schema Markup for AI Search', path: ARTICLE_PATH },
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
            { label: 'Schema Markup for AI Search' },
          ]}
        />

        <article className="space-y-12 max-w-4xl">
          {/* Header */}
          <header className="space-y-5 pb-8 border-b border-[var(--border-hairline)]">
            <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] font-medium text-[var(--text-secondary)]">
                <Braces className="w-3.5 h-3.5 text-emerald-500" />
                Structured Data Guide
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
                11 min read
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-[var(--text-primary)] leading-[1.15]">
              Schema Markup for AI Search: How Structured Data Helps Search Engines Understand Your Website
            </h1>

            <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
              {META_DESCRIPTION}
            </p>

            <ArticleShareBar url={ARTICLE_URL} title={META_TITLE} />

            <ArticleFigure
              src="/blog/schema-markup/hero.jpg"
              alt="Editorial illustration of an interconnected JSON-LD knowledge graph linking Organization, WebSite, Article, and SoftwareApplication entities"
              caption="Structured data links your organization, website, products, and articles into a consistent machine-readable graph."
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
              Your website might contain excellent content, detailed product information, and useful resources. But how clearly does that information communicate what your website is actually about?
            </p>
            <p>
              Search engines do not interpret websites exactly like humans do. They analyze text, links, page structure, metadata, and other signals to understand the meaning and relationships behind online content. This is where schema markup becomes important.
            </p>
            <p>
              In this guide, you&apos;ll learn what schema markup is, how JSON-LD works, which schema types matter, and how to implement structured data for better search readiness across{' '}
              <Link href="/blog/seo-vs-aeo-vs-geo" className="text-emerald-500 hover:underline font-medium">
                SEO, AEO, and GEO
              </Link>.
            </p>
          </section>

          {/* Section 1 */}
          <section id="what-is-schema" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              What is Schema Markup?
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              <strong className="text-[var(--text-primary)]">Schema markup</strong> is structured information added to a webpage using a standardized vocabulary from{' '}
              <a
                href="https://schema.org/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-500 hover:underline inline-flex items-center gap-1"
              >
                Schema.org
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              . For example, while a search engine can read the sentence &quot;OverlaySEO is a website optimization platform developed by affynk&quot;, structured data explicitly describes the software name, category, URL, developing organization, and entity relationships.
            </p>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Schema markup does not replace your website content. It provides a structured description of information that should already be represented accurately on the visible page.
            </p>
          </section>

          {/* Section 2 */}
          <section id="what-is-json-ld" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              What is JSON-LD?
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              <strong className="text-[var(--text-primary)]">JSON-LD</strong> stands for JavaScript Object Notation for Linked Data. Per{' '}
              <a
                href="https://developers.google.com/search/docs/appearance/structured-data/intro-structured-data"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-500 hover:underline inline-flex items-center gap-1"
              >
                Google&apos;s structured data documentation
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              , Google generally recommends JSON-LD because it is easier to implement and maintain compared with embedding structured data directly into HTML attributes.
            </p>
            <pre className="p-4 sm:p-5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-xs sm:text-sm font-mono text-[var(--text-secondary)] overflow-x-auto leading-relaxed">
{`<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "name": "OverlaySEO",
  "applicationCategory": "BusinessApplication",
  "description": "A platform for website SEO, AEO and GEO optimization.",
  "url": "https://overlayseo.affynk.com/"
}
</script>`}
            </pre>
          </section>

          {/* Section 3 */}
          <section id="why-it-matters" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              Why Structured Data Matters for Modern SEO
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Search engines need context, not just isolated keywords. The word &quot;Apple&quot; could refer to a technology company or a fruit; structured data disambiguates the entity and provides five key benefits:
            </p>
            <div className="space-y-3">
              {BENEFITS.map((b) => (
                <div
                  key={b.num}
                  className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-1.5"
                >
                  <h3 className="text-base font-semibold text-[var(--text-primary)]">
                    {b.num}. {b.title}
                  </h3>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{b.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Section 4 */}
          <section id="eight-schema-types" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              8 Schema Types Every Website Owner Should Understand
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {SCHEMA_TYPES.map((s) => (
                <div
                  key={s.name}
                  className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2"
                >
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">{s.name}</h3>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{s.summary}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Section 5 */}
          <section id="how-to-implement" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              How to Implement Schema Markup Correctly
            </h2>

            <div className="space-y-4">
              <h3 className="text-base font-semibold text-[var(--text-primary)]">
                Step 1: Identify the page type
              </h3>
              <div className="overflow-x-auto rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
                      <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">Page</th>
                      <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">Suitable schema</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-hairline)]">
                    {PAGE_TO_SCHEMA.map((row) => (
                      <tr key={row.page}>
                        <td className="py-3 px-4 font-medium text-[var(--text-primary)] whitespace-nowrap">
                          {row.page}
                        </td>
                        <td className="py-3 px-4 font-mono text-xs text-[var(--text-secondary)]">{row.schema}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <h3 className="text-base font-semibold text-[var(--text-primary)] pt-2">
                Step 2: Use accurate information
              </h3>
              <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                Ensure your schema matches the visible page. Never invent aggregate ratings, fake reviews, or conflicting publication dates.
              </p>

              <h3 className="text-base font-semibold text-[var(--text-primary)] pt-2">
                Step 3: Add page-specific JSON-LD
              </h3>
              <pre className="p-4 sm:p-5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-xs font-mono text-[var(--text-secondary)] overflow-x-auto leading-relaxed">
{`{
  "@context": "https://schema.org",
  "@type": "Article",
  "headline": "JavaScript SEO: Why Search Engines and AI Crawlers May Not See Your Website Content",
  "description": "Learn how JavaScript affects website crawling and indexing.",
  "author": { "@type": "Organization", "name": "OverlaySEO" },
  "publisher": { "@type": "Organization", "name": "Affynk", "url": "https://overlayseo.affynk.com/" },
  "mainEntityOfPage": {
    "@type": "WebPage",
    "@id": "https://overlayseo.affynk.com/blog/javascript-seo"
  }
}`}
              </pre>

              <h3 className="text-base font-semibold text-[var(--text-primary)] pt-2">
                Step 4: Connect related entities
              </h3>
              <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                Reuse stable <code className="text-xs px-1.5 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-hairline)]">@id</code>, <code className="text-xs px-1.5 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-hairline)]">url</code>, <code className="text-xs px-1.5 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-hairline)]">sameAs</code>, <code className="text-xs px-1.5 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-hairline)]">publisher</code>, and <code className="text-xs px-1.5 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-hairline)]">mainEntityOfPage</code> properties so your organization, website, and articles form one consistent graph.
              </p>
              <EntityGraphSchemaDiagram />

              <h3 className="text-base font-semibold text-[var(--text-primary)] pt-2">
                Step 5: Validate your implementation
              </h3>
              <ul className="space-y-2 text-sm sm:text-base text-[var(--text-secondary)] pl-5 list-disc">
                <li>
                  <a
                    href="https://search.google.com/test/rich-results"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-500 hover:underline inline-flex items-center gap-1"
                  >
                    Google Rich Results Test
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>{' '}
                  to check eligibility for supported Google rich-result features.
                </li>
                <li>
                  <a
                    href="https://validator.schema.org/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-500 hover:underline inline-flex items-center gap-1"
                  >
                    Schema Markup Validator
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>{' '}
                  to validate Schema.org syntax and vocabulary.
                </li>
                <li>
                  <a
                    href="https://search.google.com/search-console/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-500 hover:underline inline-flex items-center gap-1"
                  >
                    Google Search Console
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>{' '}
                  to monitor indexing and rich-result reports over time.
                </li>
              </ul>
            </div>
          </section>

          {/* Section 6 */}
          <section id="mistakes-to-avoid" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-500">
              <AlertTriangle className="w-4 h-4" />
              Avoid These Pitfalls
            </div>
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              7 Schema Markup Mistakes That Can Damage Your Implementation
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

          {/* Section 7 */}
          <section id="seo-aeo-geo-fit" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-500">
              <Layers className="w-4 h-4" />
              Unified Architecture
            </div>
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              How Schema Markup Fits Into SEO, AEO and GEO
            </h2>
            <div className="overflow-x-auto rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
                    <th className="py-3.5 px-4 font-semibold text-[var(--text-primary)]">Discipline</th>
                    <th className="py-3.5 px-4 font-semibold text-[var(--text-primary)]">Primary objective</th>
                    <th className="py-3.5 px-4 font-semibold text-[var(--text-primary)]">Role of structured data</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {DISCIPLINE_FIT.map((row) => (
                    <tr key={row.discipline}>
                      <td className="py-3.5 px-4 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                        {row.discipline}
                      </td>
                      <td className="py-3.5 px-4 text-[var(--text-secondary)]">{row.objective}</td>
                      <td className="py-3.5 px-4 text-[var(--text-secondary)]">{row.role}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Think of structured data as part of your information architecture. It complements quality content,{' '}
              <Link href="/blog/javascript-seo" className="text-emerald-500 hover:underline font-medium">
                reliable HTML rendering
              </Link>
              , internal linking, and entity consistency.
            </p>
          </section>

          {/* Section 8: Checklist */}
          <section id="checklist" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              Interactive Schema Implementation Checklist
            </h2>
            <SchemaImplementationChecklist />
          </section>

          {/* Section 9 */}
          <section id="how-overlayseo-helps" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              How OverlaySEO Helps With Structured Website Optimization
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Managing SEO, AEO, and GEO signals across multiple pages can quickly become complicated.{' '}
              <Link href="/" className="text-emerald-500 hover:underline font-medium">
                OverlaySEO
              </Link>{' '}
              brings these workflows together, letting you inspect page metadata, heading structures, technical signals, content, and structured information inside{' '}
              <Link href="/dashboard/tool" className="text-emerald-500 hover:underline font-medium">
                Visual Studio
              </Link>{' '}
              and review optimization proposals before approving changes.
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
              Search visibility is not only about the words on your website. It is also about how clearly your website communicates the meaning and relationships behind those words. Structured data helps establish that foundation, making it an important part of a modern SEO, AEO, and GEO strategy.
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
                href="/blog/how-to-get-website-visible-in-ai-search"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                AI Search Visibility Guide
              </Link>
            </div>
          </section>

          <ArticleFooterNav
            prev={{
              href: '/blog/javascript-seo',
              label: 'Previous Guide',
              title: 'JavaScript SEO: Why Search Engines and AI Crawlers May Not See Your Website Content',
            }}
            next={{
              href: '/blog/core-web-vitals-explained',
              label: 'Next Guide',
              title: 'Core Web Vitals Explained: How Website Speed and User Experience Affect SEO',
            }}
          />
        </article>
      </GuideContainer>
    </PublicLayout>
  );
}

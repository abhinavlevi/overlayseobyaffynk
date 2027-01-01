import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, BookOpen, Calendar, Clock } from 'lucide-react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { Breadcrumbs, GuideContainer } from '@/components/layout/Containers';
import { buildPageMetadata } from '@/lib/seo/siteConfig';
import { getBreadcrumbSchema } from '@/lib/seo/schema';

export const metadata: Metadata = buildPageMetadata({
  title: 'Blog | OverlaySEO by affynk',
  description:
    'Insights, deep-dive guides, and practical playbooks on SEO, Answer Engine Optimization (AEO), Generative Engine Optimization (GEO), and AI search discoverability.',
  path: '/blog',
});

const POSTS = [
  {
    slug: '/blog/seo-friendly-url-structure-guide',
    category: 'On-Page SEO',
    title: 'SEO-Friendly URL Structure: How to Create Clean, Readable Website URLs',
    description:
      'Learn how to create SEO-friendly URLs with practical examples. Understand URL length, keywords, folders, parameters, capitalization, and URL consistency.',
    date: 'January 1, 2027',
    readTime: '12 min read',
    tags: ['URL Structure', 'On-Page SEO', 'Technical SEO'],
  },
  {
    slug: '/blog/http-status-codes-seo-guide',
    category: 'Technical SEO',
    title: 'HTTP Status Codes and SEO: What 200, 301, 404 and 500 Really Mean',
    description:
      'Understand HTTP status codes and their SEO impact. Learn how 200, 301, 302, 404 and 500 responses affect crawling, indexing and website health.',
    date: 'January 1, 2027',
    readTime: '12 min read',
    tags: ['HTTP Status Codes', 'Technical SEO', 'Redirects'],
  },
  {
    slug: '/blog/orphan-pages-seo-guide',
    category: 'Technical SEO',
    title: 'Orphan Pages in SEO: How to Find and Fix Pages With No Internal Links',
    description:
      'Learn what orphan pages are, why they matter for SEO, how to find them using a website crawl, and how to reconnect important pages.',
    date: 'December 31, 2026',
    readTime: '11 min read',
    tags: ['Orphan Pages', 'Internal Linking', 'Technical SEO'],
  },
  {
    slug: '/blog/pdf-seo-guide',
    category: 'Technical SEO',
    title: 'PDF SEO: How to Make Your PDF Documents Discoverable in Google',
    description:
      'Learn how to optimize PDF files for SEO, improve their discoverability, make text searchable, and avoid common indexing problems.',
    date: 'December 31, 2026',
    readTime: '11 min read',
    tags: ['PDF SEO', 'Technical SEO', 'Google Indexing'],
  },
  {
    slug: '/blog/crawl-budget-optimization-guide',
    category: 'Technical SEO',
    title: 'Crawl Budget Explained: How to Help Search Engines Crawl Your Important Pages',
    description:
      'Understand crawl budget, how Google crawls websites, what wastes crawl resources, and how to improve crawl efficiency for large websites.',
    date: 'December 30, 2026',
    readTime: '12 min read',
    tags: ['Crawl Budget', 'Technical SEO', 'Googlebot'],
  },
  {
    slug: '/blog/hreflang-tags-international-seo-guide',
    category: 'International SEO',
    title: 'Hreflang Tags Explained: How to Target Multiple Countries and Languages',
    description:
      'Learn how hreflang tags work, how to target different languages and countries, and how to avoid common international SEO implementation mistakes.',
    date: 'December 30, 2026',
    readTime: '11 min read',
    tags: ['Hreflang', 'International SEO', 'Multilingual SEO'],
  },
  {
    slug: '/blog/pagination-seo-guide',
    category: 'Technical SEO',
    title: 'Pagination SEO: How to Handle Paginated Pages Without Creating Indexing Problems',
    description:
      'Learn pagination SEO best practices for blogs, e-commerce websites, and large content libraries. Understand crawling, indexing, canonical tags, and internal links.',
    date: 'December 28, 2026',
    readTime: '10 min read',
    tags: ['Pagination SEO', 'Technical SEO', 'Crawling'],
  },
  {
    slug: '/blog/website-migration-seo-checklist',
    category: 'Technical SEO',
    title: 'Website Migration SEO Checklist: How to Change Your Website Without Losing Rankings',
    description:
      'Planning a website migration? Follow this SEO checklist for redirects, URLs, canonical tags, sitemaps, indexing, and Google Search Console.',
    date: 'December 28, 2026',
    readTime: '12 min read',
    tags: ['Website Migration', 'Redirects', 'Technical SEO'],
  },
  {
    slug: '/blog/image-seo-optimization-guide',
    category: 'On-Page SEO',
    title: 'Image SEO: How to Optimize Images for Google, Accessibility and Website Speed',
    description:
      'Learn image SEO best practices, including alt text, WebP and AVIF formats, image compression, responsive images, lazy loading, and image indexing.',
    date: 'December 26, 2026',
    readTime: '11 min read',
    tags: ['Image SEO', 'WebP & AVIF', 'Accessibility'],
  },
  {
    slug: '/blog/canonical-tags-seo-guide',
    category: 'Technical SEO',
    title: 'Canonical Tags Explained: How to Fix Duplicate Content and Choose the Right URL',
    description:
      'Learn what canonical tags are, how rel=canonical works, how to fix duplicate URLs, and how to prevent conflicting canonical signals.',
    date: 'December 26, 2026',
    readTime: '10 min read',
    tags: ['Canonical Tags', 'Duplicate Content', 'Technical SEO'],
  },
  {
    slug: '/blog/broken-internal-links-seo-guide',
    category: 'Technical SEO',
    title: 'Broken Internal Links: How to Find and Fix Them for Better SEO',
    description:
      'Learn how to find broken internal links, fix 404 errors, manage redirects, improve website navigation, and strengthen your internal linking strategy.',
    date: 'December 25, 2026',
    readTime: '9 min read',
    tags: ['Internal Linking', 'Broken Links', '404 Errors'],
  },
  {
    slug: '/blog/robots-txt-vs-xml-sitemap',
    category: 'Technical SEO',
    title: "Robots.txt vs XML Sitemap: What's the Difference and How to Use Both for SEO?",
    description:
      'Understand the difference between robots.txt and XML sitemaps, how they work, common mistakes to avoid, and how to configure both for better SEO.',
    date: 'December 25, 2026',
    readTime: '9 min read',
    tags: ['Robots.txt', 'XML Sitemap', 'Technical SEO'],
  },
  {
    slug: '/blog/topical-authority-in-seo',
    category: 'Topic Clusters',
    title: 'Topical Authority in SEO: How to Build a Website Google Can Understand and Trust',
    description:
      'Learn what topical authority is in SEO, how topic clusters and internal linking work, and how to build a connected content library for search and AI discovery.',
    date: 'December 24, 2026',
    readTime: '12 min read',
    tags: ['Topical Authority', 'Topic Clusters', 'Internal Linking'],
  },
  {
    slug: '/blog/keyword-cannibalization',
    category: 'Content Strategy',
    title: 'Keyword Cannibalization: Why Your Own Website Pages Are Competing Against Each Other',
    description:
      'Learn what keyword cannibalization is, 6 warning signs, how to find competing URLs in Search Console, and how to consolidate or differentiate search intent.',
    date: 'December 24, 2026',
    readTime: '10 min read',
    tags: ['Keyword Cannibalization', 'Search Intent', 'Content Strategy'],
  },
  {
    slug: '/blog/why-google-not-indexing-pages',
    category: 'Indexing Diagnostics',
    title: 'Why Is Google Not Indexing Your Pages? 12 Common SEO Problems and Fixes',
    description:
      'Discover 12 common reasons Google may not index your pages, how to diagnose Search Console statuses, and step-by-step fixes for crawling and indexing.',
    date: 'December 23, 2026',
    readTime: '12 min read',
    tags: ['Google Indexing', 'Search Console', 'Technical SEO'],
  },
  {
    slug: '/blog/core-web-vitals-explained',
    category: 'Performance & UX',
    title: 'Core Web Vitals Explained: How Website Speed and User Experience Affect SEO',
    description:
      "Understand Core Web Vitals (LCP, INP, CLS), Google's thresholds, lab vs field data, and how to optimize React and Next.js performance for SEO.",
    date: 'December 23, 2026',
    readTime: '11 min read',
    tags: ['Core Web Vitals', 'LCP / INP / CLS', 'Page Speed SEO'],
  },
  {
    slug: '/blog/schema-markup-for-ai-search',
    category: 'Structured Data',
    title: 'Schema Markup for AI Search: How Structured Data Helps Search Engines Understand Your Website',
    description:
      'Learn how schema markup and JSON-LD help search engines and AI systems understand your website entities, plus 8 essential schema types and validation steps.',
    date: 'December 22, 2026',
    readTime: '11 min read',
    tags: ['Schema Markup', 'JSON-LD', 'Entity SEO'],
  },
  {
    slug: '/blog/javascript-seo',
    category: 'Technical SEO',
    title: 'JavaScript SEO: Why Search Engines and AI Crawlers May Not See Your Website Content',
    description:
      'Learn how JavaScript SEO works, why search engines and AI crawlers may miss client-rendered content, and how SSR, SSG, and clean HTML improve discoverability.',
    date: 'December 22, 2026',
    readTime: '10 min read',
    tags: ['JavaScript SEO', 'SSR vs SSG vs CSR', 'AI Crawlers'],
  },
  {
    slug: '/blog/how-to-get-website-visible-in-ai-search',
    category: 'AI Search Playbook',
    title: 'How to Make Your Website Visible in ChatGPT, Perplexity and Google AI Overviews',
    description:
      'Learn how to improve website visibility in ChatGPT, Perplexity and Google AI Overviews with practical GEO, technical SEO and content optimization strategies.',
    date: 'December 20, 2026',
    readTime: '11 min read',
    tags: ['AI Search Visibility', 'ChatGPT & Perplexity', 'Google AI Overviews'],
  },
  {
    slug: '/blog/seo-vs-aeo-vs-geo',
    category: 'Complete Guide',
    title: "SEO vs AEO vs GEO: What's the Difference and Why Your Business Needs All Three in 2027?",
    description:
      'Understand SEO, AEO and GEO, how they differ, and how to optimize your website for Google, ChatGPT, Perplexity and AI-powered search.',
    date: 'December 20, 2026',
    readTime: '9 min read',
    tags: ['SEO vs AEO vs GEO', 'Answer Engine Optimization', 'Generative Engine Optimization'],
  },
];

export default function BlogIndexPage() {
  const breadcrumbSchema = getBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Blog', path: '/blog' },
  ]);

  return (
    <PublicLayout>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <GuideContainer className="py-14 sm:py-20 space-y-10">
        <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Blog' }]} />

        <header className="space-y-4 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs font-medium text-[var(--text-secondary)]">
            <BookOpen className="w-3.5 h-3.5 text-emerald-500" />
            OverlaySEO Editorial
          </div>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--text-primary)]">
            Search, Answer &amp; Generative Discovery Blog
          </h1>
          <p className="text-base text-[var(--text-secondary)] leading-relaxed">
            Practical guides on Traditional SEO, Answer Engine Optimization (AEO), and Generative Engine Optimization (GEO) for teams building discoverable websites.
          </p>
        </header>

        <section className="grid gap-6">
          {POSTS.map((post) => (
            <article
              key={post.slug}
              className="group rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 sm:p-8 transition-colors hover:border-[var(--border-subtle)]"
            >
              <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-muted)] mb-3">
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-medium">
                  {post.category}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  {post.date}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {post.readTime}
                </span>
              </div>

              <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--text-primary)] group-hover:text-emerald-500 transition-colors">
                <Link href={post.slug}>{post.title}</Link>
              </h2>

              <p className="mt-3 text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed max-w-3xl">
                {post.description}
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[var(--border-hairline)]">
                <div className="flex flex-wrap gap-2">
                  {post.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-[11px] px-2.5 py-1 rounded-md bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-[var(--text-secondary)]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <Link
                  href={post.slug}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-primary)] hover:text-emerald-500 transition-colors"
                >
                  Read full guide
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </article>
          ))}
        </section>
      </GuideContainer>
    </PublicLayout>
  );
}

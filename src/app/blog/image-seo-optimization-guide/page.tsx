import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Image as ImageIcon,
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
import { ImageSeoChecklist } from '@/components/blog/ImageSeoChecklist';
import { ImageFormatPipelineDiagram } from '@/components/blog/ArticleDiagrams';
import { SITE_URL, buildPageMetadata } from '@/lib/seo/siteConfig';
import { getArticleSchema, getBreadcrumbSchema, getFaqSchema } from '@/lib/seo/schema';

const ARTICLE_PATH = '/blog/image-seo-optimization-guide';
const ARTICLE_URL = `${SITE_URL}${ARTICLE_PATH}`;
const OG_IMAGE_URL = `${SITE_URL}/og/image-seo-optimization-guide-og.png`;
const META_TITLE = 'Image SEO: How to Optimize Images for Google in 2027';
const META_DESCRIPTION =
  'Learn image SEO best practices, including alt text, WebP and AVIF formats, image compression, responsive images, lazy loading, and image indexing.';
const KEYWORDS = [
  'image SEO',
  'image optimization SEO',
  'image alt text',
  'WebP vs AVIF',
  'image compression',
  'Google Images SEO',
  'website image speed',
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
    publishedTime: '2026-12-26T00:00:00.000Z',
    modifiedTime: '2026-12-26T00:00:00.000Z',
    authors: ['Affynk'],
    tags: ['Image SEO', 'Image Optimization', 'Website Speed', 'Accessibility', 'Technical SEO'],
    images: [
      {
        url: OG_IMAGE_URL,
        width: 1200,
        height: 630,
        alt: 'Image SEO: How to Optimize Images for Google, Accessibility and Website Speed',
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

const ALT_COMPARISON = [
  { bad: 'image123', good: 'Person reviewing an SEO dashboard on a laptop' },
  { bad: 'SEO SEO SEO tools', good: 'SEO performance dashboard showing page-level metrics' },
  { bad: 'best SEO tool 2027', good: 'SEO specialist analyzing website search performance' },
];

const FORMAT_ROWS = [
  { format: 'JPEG', use: 'Photographs', advantage: 'Broad compatibility' },
  { format: 'PNG', use: 'Graphics requiring transparency', advantage: 'Lossless image quality' },
  { format: 'WebP', use: 'Photos and graphics', advantage: 'Good compression and broad browser support' },
  { format: 'AVIF', use: 'Modern web images', advantage: 'Often excellent compression' },
  { format: 'SVG', use: 'Logos and icons', advantage: 'Scalable vector graphics' },
  { format: 'GIF', use: 'Simple animations', advantage: 'Animation support, though often inefficient' },
];

const FILENAME_ROWS = [
  { avoid: 'IMG_001.jpg', prefer: 'technical-seo-dashboard.jpg' },
  { avoid: 'screenshot-final.png', prefer: 'website-audit-results.png' },
  { avoid: 'image-new-2.webp', prefer: 'modern-office-workspace.webp' },
  { avoid: 'banner123.jpg', prefer: 'image-seo-guide-banner.jpg' },
];

const FAQS: FaqItem[] = [
  {
    q: 'Does alt text directly improve Google rankings?',
    a: 'Alt text helps search engines understand image content and improves accessibility. It can support image discovery, but it is not a guaranteed ranking boost.',
  },
  {
    q: 'Is WebP better than JPEG for SEO?',
    a: 'WebP often offers smaller files at comparable visual quality. The format itself is not a magic ranking factor; the performance and usability benefits of optimized images are what matter.',
  },
  {
    q: 'Should every image have alt text?',
    a: 'Every image should have an appropriate alt attribute. Meaningful images need descriptive text, while purely decorative images should generally use an empty alt attribute (alt="").',
  },
  {
    q: 'Does image size affect SEO?',
    a: 'Large images can slow down a page and negatively affect user experience and Core Web Vitals metrics. Optimizing image dimensions and file size helps.',
  },
  {
    q: 'Should I lazy-load all images?',
    a: 'No. Lazy-load images that are below the fold when appropriate. Important above-the-fold images, especially the LCP image, should generally be loaded promptly.',
  },
  {
    q: 'Do image filenames matter for SEO?',
    a: 'Descriptive filenames provide useful context about image content. They are a supporting signal, not a replacement for relevant page content and good alt text.',
  },
  {
    q: 'Can images appear in Google Images without an image sitemap?',
    a: 'Yes. Search engines can discover images through normal page crawling. An image sitemap is an additional discovery option, not a requirement for every website.',
  },
];

const TOC_ITEMS = [
  { id: 'what-is-image-seo', label: '1. What Is Image SEO?' },
  { id: 'why-important', label: '2. Why Image SEO Matters' },
  { id: 'alt-text', label: '3. Write Better Alt Text' },
  { id: 'image-formats', label: '4. Choose the Right Format' },
  { id: 'compression', label: '5. Compress Without Losing Quality' },
  { id: 'responsive-images', label: '6. Use Responsive Images' },
  { id: 'lazy-loading-lcp', label: '7. Lazy Loading & LCP' },
  { id: 'filenames', label: '8. Descriptive Filenames' },
  { id: 'context', label: '9. Contextual Placement' },
  { id: 'image-sitemap', label: '10. Image Sitemaps' },
  { id: 'checklist', label: '11. Image SEO Checklist' },
  { id: 'how-overlayseo-helps', label: '12. How OverlaySEO Helps' },
  { id: 'faq', label: 'Frequently Asked Questions' },
];

export default function ImageSeoOptimizationGuidePage() {
  const schemas = [
    {
      ...getArticleSchema({
        headline: 'Image SEO: How to Optimize Images for Google, Accessibility and Website Speed',
        description: META_DESCRIPTION,
        path: ARTICLE_PATH,
        datePublished: '2026-12-26T00:00:00.000Z',
        dateModified: '2026-12-26T00:00:00.000Z',
        keywords: KEYWORDS,
      }),
      image: OG_IMAGE_URL,
      articleSection: 'On-Page SEO',
    },
    getBreadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Blog', path: '/blog' },
      { name: 'Image SEO', path: ARTICLE_PATH },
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
            { label: 'Image SEO' },
          ]}
        />

        <article className="space-y-12 max-w-4xl">
          {/* Header */}
          <header className="space-y-5 pb-8 border-b border-[var(--border-hairline)]">
            <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] font-medium text-[var(--text-secondary)]">
                <ImageIcon className="w-3.5 h-3.5 text-emerald-500" />
                On-Page SEO
              </span>
              <span className="inline-flex items-center gap-1">
                <UserCheck className="w-3.5 h-3.5" />
                Affynk Editorial Team
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                Published Dec 26, 2026
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                11 min read
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-[var(--text-primary)] leading-[1.15]">
              Image SEO: How to Optimize Images for Google, Accessibility and Website Speed
            </h1>

            <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
              {META_DESCRIPTION}
            </p>

            <ArticleShareBar url={ARTICLE_URL} title={META_TITLE} />

            <ArticleFigure
              src="/blog/image-seo/hero.jpg"
              alt="Editorial illustration showing modern AVIF and WebP image formats, responsive srcset delivery, and semantic alt text signals"
              caption="Image SEO combines descriptive filenames and alt text with modern formats, compression, and responsive loading."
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
              Search engines don&apos;t experience your website the same way a human visitor does. They need technical and contextual signals to understand what your images represent, and unnecessarily large files can slow down your pages. Image SEO is about making your visual content understandable, accessible, discoverable, and efficient to load.
            </p>
          </section>

          {/* 1. What Is Image SEO */}
          <section id="what-is-image-seo" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              1. What Is Image SEO?
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Image SEO is the process of optimizing website images so search engines and visitors can understand and access them effectively. It covers descriptive filenames, useful alt text, modern image formats, compression, responsive delivery, explicit dimensions, contextual placement, and sitemap considerations.
            </p>
            <div className="grid sm:grid-cols-2 gap-3 text-xs font-mono">
              <div className="p-3.5 rounded-xl border border-rose-500/30 bg-rose-500/5 text-[var(--text-secondary)]">
                Avoid: IMG_847291.jpg
              </div>
              <div className="p-3.5 rounded-xl border border-emerald-500/30 bg-emerald-500/5 text-[var(--text-primary)]">
                Prefer: modern-minimalist-office-workspace.jpg
              </div>
            </div>
          </section>

          {/* 2. Why Important */}
          <section id="why-important" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              2. Why Is Image SEO Important?
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-1.5">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">A. Helps search engines understand images</h3>
                <p className="text-sm text-[var(--text-secondary)]">Search engines evaluate alt text, filenames, captions, surrounding copy, and technical accessibility together.</p>
              </div>
              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-1.5">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">B. Creates additional discovery opportunities</h3>
                <p className="text-sm text-[var(--text-secondary)]">Well-optimized images can appear in Google Images and visual discovery surfaces.</p>
              </div>
              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-1.5">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">C. Improves website performance</h3>
                <p className="text-sm text-[var(--text-secondary)]">Compressing and sizing images reduces page weight and speeds up mobile loading.</p>
              </div>
              <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-1.5">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">D. Improves accessibility</h3>
                <p className="text-sm text-[var(--text-secondary)]">Alternative text helps people using screen readers understand meaningful visuals.</p>
              </div>
            </div>
          </section>

          {/* 3. Alt Text */}
          <section id="alt-text" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              3. Write Better Alt Text
            </h2>
            <pre className="p-4 sm:p-5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-xs sm:text-sm font-mono text-[var(--text-secondary)] overflow-x-auto leading-relaxed">
{`<img
  src="/images/seo-dashboard.webp"
  alt="SEO dashboard showing website performance metrics"
/>`}
            </pre>

            <div className="overflow-x-auto rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
                    <th className="py-3 px-4 font-semibold text-rose-500">Bad alt text</th>
                    <th className="py-3 px-4 font-semibold text-emerald-500">Better alt text</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {ALT_COMPARISON.map((row) => (
                    <tr key={row.bad}>
                      <td className="py-3 px-4 font-mono text-xs text-[var(--text-secondary)]">{row.bad}</td>
                      <td className="py-3 px-4 text-[var(--text-secondary)]">{row.good}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">What about decorative images?</h3>
              <p className="text-sm text-[var(--text-secondary)]">
                If an image is purely decorative and adds no meaningful information, use an empty alt attribute (<code className="text-xs">alt=&quot;&quot;</code>) so assistive technologies skip it cleanly.
              </p>
            </div>
          </section>

          {/* 4. Image Formats */}
          <section id="image-formats" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              4. Choose the Right Image Format
            </h2>
            <div className="overflow-x-auto rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">Format</th>
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">Best use</th>
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">Main advantage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {FORMAT_ROWS.map((r) => (
                    <tr key={r.format}>
                      <td className="py-3 px-4 font-mono font-semibold text-[var(--text-primary)]">{r.format}</td>
                      <td className="py-3 px-4 text-[var(--text-secondary)]">{r.use}</td>
                      <td className="py-3 px-4 text-[var(--text-secondary)]">{r.advantage}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <ImageFormatPipelineDiagram />
            <pre className="p-4 sm:p-5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-xs sm:text-sm font-mono text-[var(--text-secondary)] overflow-x-auto leading-relaxed">
{`<picture>
  <source srcset="/images/workspace.avif" type="image/avif" />
  <source srcset="/images/workspace.webp" type="image/webp" />
  <img src="/images/workspace.jpg" alt="Modern workspace with a laptop and notebook" />
</picture>`}
            </pre>
          </section>

          {/* 5. Compression */}
          <section id="compression" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              5. Compress Images Without Destroying Quality
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Uploading a 5 MB file when a 150 KB version looks identical wastes bandwidth. Before uploading, resize to the exact display dimensions needed, pick the right format, compress once, verify visual quality, and avoid re-compressing already compressed files.
            </p>
          </section>

          {/* 6. Responsive Images */}
          <section id="responsive-images" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              6. Use Responsive Images
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Use <code className="text-xs">srcset</code> and <code className="text-xs">sizes</code> so mobile devices do not download desktop-sized hero files:
            </p>
            <pre className="p-4 sm:p-5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-xs sm:text-sm font-mono text-[var(--text-secondary)] overflow-x-auto leading-relaxed">
{`<img
  src="/images/office-800.webp"
  srcset="/images/office-400.webp 400w, /images/office-800.webp 800w, /images/office-1200.webp 1200w"
  sizes="(max-width: 600px) 100vw, 800px"
  alt="Modern office workspace"
/>`}
            </pre>
          </section>

          {/* 7. Lazy Loading & LCP */}
          <section id="lazy-loading-lcp" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              7. Understand Lazy Loading and LCP
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Use <code className="text-xs">loading=&quot;lazy&quot;</code> on below-the-fold images, but <strong className="text-[var(--text-primary)]">do not lazy-load your main hero or Largest Contentful Paint (LCP) image</strong>. Give your primary above-the-fold hero <code className="text-xs">fetchpriority=&quot;high&quot;</code> selectively, and read our{' '}
              <Link href="/blog/core-web-vitals-explained" className="text-emerald-500 hover:underline font-medium">
                Core Web Vitals guide
              </Link>{' '}
              for full LCP optimization details.
            </p>
          </section>

          {/* 8. Filenames */}
          <section id="filenames" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              8. Use Descriptive Image Filenames
            </h2>
            <div className="overflow-x-auto rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
                    <th className="py-3 px-4 font-semibold text-rose-500">Avoid</th>
                    <th className="py-3 px-4 font-semibold text-emerald-500">Prefer</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {FILENAME_ROWS.map((r) => (
                    <tr key={r.avoid}>
                      <td className="py-3 px-4 font-mono text-xs text-[var(--text-secondary)]">{r.avoid}</td>
                      <td className="py-3 px-4 font-mono text-xs text-[var(--text-primary)]">{r.prefer}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* 9. Context */}
          <section id="context" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              9. Add Images in the Right Context
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Every image should reinforce the surrounding section (dashboards, diagrams, comparisons, and explanatory captions) rather than filling space with unrelated stock photography.
            </p>
          </section>

          {/* 10. Image Sitemap */}
          <section id="image-sitemap" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              10. Should You Use an Image Sitemap?
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              For most websites, focus first on making images accessible in clean HTML on crawlable pages. Consider an image sitemap or image entries inside your{' '}
              <Link href="/blog/robots-txt-vs-xml-sitemap" className="text-emerald-500 hover:underline font-medium">
                XML sitemap
              </Link>{' '}
              when managing a large media library or JavaScript-loaded galleries.
            </p>
          </section>

          {/* 11. Checklist */}
          <section id="checklist" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              11. Image SEO Audit Checklist
            </h2>
            <ImageSeoChecklist />
          </section>

          {/* 12. How OverlaySEO Helps */}
          <section id="how-overlayseo-helps" className="scroll-mt-24 space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              12. How OverlaySEO Fits Into Your Image SEO Workflow
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              A strong image strategy works alongside clean page structure, metadata, and accessible HTML.{' '}
              <Link href="/" className="text-emerald-500 hover:underline font-medium">
                OverlaySEO
              </Link>{' '}
              lets you inspect live page titles, meta descriptions, canonicals, headings, internal links, and image signals inside{' '}
              <Link href="/dashboard/tool" className="text-emerald-500 hover:underline font-medium">
                Visual Studio
              </Link>.
            </p>
          </section>

          {/* FAQ */}
          <section id="faq" className="scroll-mt-24 space-y-5 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              Frequently Asked Questions
            </h2>
            <ArticleFaqSection faqs={FAQS} />
          </section>

          {/* Final Thoughts & CTA */}
          <section className="p-6 sm:p-8 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-4">
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              Final thoughts
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed max-w-2xl">
              Images are not just design elements; they are content, accessibility resources, and part of your website&apos;s performance. Make every image count for visitors, accessibility, and search.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/dashboard/tool"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[var(--accent)] text-[var(--accent-fg)] text-sm font-medium hover:opacity-90 transition-opacity"
              >
                Start with OverlaySEO
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/blog/canonical-tags-seo-guide"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                Canonical Tags Guide
              </Link>
            </div>
          </section>

          <ArticleFooterNav
            prev={{
              href: '/blog/canonical-tags-seo-guide',
              label: 'Previous Guide',
              title: 'Canonical Tags Explained: How to Fix Duplicate Content and Choose the Right URL',
            }}
            next={{
              href: '/blog/website-migration-seo-checklist',
              label: 'Next Guide',
              title: 'Website Migration SEO Checklist: How to Change Your Website Without Losing Rankings',
            }}
          />
        </article>
      </GuideContainer>
    </PublicLayout>
  );
}

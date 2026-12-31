import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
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
import { PdfSeoChecklist } from '@/components/blog/PdfSeoChecklist';
import { PdfSeoAnatomyDiagram } from '@/components/blog/ArticleDiagrams';
import { SITE_URL, buildPageMetadata } from '@/lib/seo/siteConfig';
import { getArticleSchema, getBreadcrumbSchema, getFaqSchema } from '@/lib/seo/schema';

const ARTICLE_PATH = '/blog/pdf-seo-guide';
const ARTICLE_URL = `${SITE_URL}${ARTICLE_PATH}`;
const OG_IMAGE_URL = `${SITE_URL}/og/pdf-seo-guide-og.png`;
const META_TITLE = 'PDF SEO: How to Optimize PDFs for Google Search';
const META_DESCRIPTION =
  'Learn how to optimize PDF files for SEO, improve their discoverability, make text searchable, and avoid common indexing problems.';
const KEYWORDS = [
  'PDF SEO',
  'optimize PDF for SEO',
  'PDF indexing',
  'PDF search engine optimization',
  'searchable PDF',
  'PDF metadata',
  'PDF accessibility',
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
    publishedTime: '2026-12-31T00:00:00.000Z',
    modifiedTime: '2026-12-31T00:00:00.000Z',
    authors: ['Affynk'],
    tags: ['PDF SEO', 'Technical SEO', 'Google Indexing', 'Content Optimization', 'Website SEO'],
    images: [
      {
        url: OG_IMAGE_URL,
        width: 1200,
        height: 630,
        alt: 'PDF SEO: How to Make Your PDF Documents Discoverable in Google',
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

const FILENAME_ROWS = [
  { poor: 'document-final.pdf', better: 'technical-seo-checklist.pdf' },
  { poor: 'download-01.pdf', better: 'product-pricing-guide.pdf' },
  { poor: 'report-new-v3.pdf', better: '2026-industry-research-report.pdf' },
  { poor: 'file123.pdf', better: 'website-audit-guide.pdf' },
];

const METADATA_ROWS = [
  { field: 'Title', example: 'Complete Technical SEO Checklist' },
  { field: 'Author', example: 'OverlaySEO' },
  { field: 'Subject', example: 'A practical guide to technical website optimization' },
  { field: 'Keywords', example: 'Technical SEO, website audit, indexing' },
];

const FAQS: FaqItem[] = [
  {
    q: 'Can PDF files rank on Google?',
    a: 'Yes. Google can index supported PDF files, and they can appear in organic search results. Indexing and rankings are not guaranteed.',
  },
  {
    q: 'Are PDFs better than HTML pages for SEO?',
    a: 'Not generally. HTML usually provides more flexibility for responsive layouts, accessibility, analytics, navigation, and content updates. PDFs are useful when readers need a downloadable or printable document.',
  },
  {
    q: 'Do PDF filenames affect SEO?',
    a: 'Descriptive filenames provide useful context and make documents easier to manage. However, filenames alone do not determine rankings.',
  },
  {
    q: 'Can Google read scanned PDFs?',
    a: 'Scanned PDFs often contain images rather than selectable text. OCR can convert the images into text, but the extracted content should be checked for accuracy.',
  },
  {
    q: 'Should PDFs be included in an XML sitemap?',
    a: 'They can be included as URLs if they are important resources you want search engines to discover. However, adding a PDF to a sitemap does not guarantee indexing.',
  },
  {
    q: 'Can a PDF appear in AI search results?',
    a: 'PDF content may be processed and referenced by search systems, including AI-powered search experiences. There is no guaranteed method to make a particular PDF appear in an AI-generated answer.',
  },
];

export default function PdfSeoGuidePage() {
  const articleSchema = getArticleSchema({
    headline: 'PDF SEO: How to Make Your PDF Documents Discoverable in Google',
    description: META_DESCRIPTION,
    path: ARTICLE_PATH,
    datePublished: '2026-12-31T00:00:00.000Z',
    dateModified: '2026-12-31T00:00:00.000Z',
    keywords: KEYWORDS,
  });

  const breadcrumbSchema = getBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Blog', path: '/blog' },
    { name: 'PDF SEO Guide', path: ARTICLE_PATH },
  ]);

  const faqSchema = getFaqSchema(FAQS);

  return (
    <PublicLayout>
      <ReadingProgressBar />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([articleSchema, breadcrumbSchema, faqSchema]),
        }}
      />

      <GuideContainer className="py-10 sm:py-16 space-y-10">
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: 'Blog', href: '/blog' },
            { label: 'PDF SEO' },
          ]}
        />

        <article className="space-y-10">
          {/* Header */}
          <header className="space-y-6 pb-8 border-b border-[var(--border-hairline)]">
            <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-[var(--text-muted)]">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                Technical SEO
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                December 31, 2026
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                11 min read
              </span>
              <span className="inline-flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5" />
                By Affynk
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[var(--text-primary)] leading-[1.15]">
              PDF SEO: How to Make Your PDF Documents Discoverable in Google
            </h1>

            <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed max-w-3xl">
              Businesses publish product catalogs, pricing sheets, research reports, whitepapers, documentation, and downloadable guides as PDFs. The good news is that PDF files can appear in Google Search. Here is how PDF SEO works and how to make your documents easier to discover.
            </p>

            <ArticleShareBar
              title="PDF SEO: How to Make Your PDF Documents Discoverable in Google"
              url={ARTICLE_URL}
            />
          </header>

          {/* Hero Visual */}
          <ArticleFigure
            src="/blog/pdf-seo/hero.jpg"
            alt="Three-step PDF SEO workflow covering descriptive naming, selectable tagged text, and HTML landing pages with HTTP canonical headers"
            caption="Making PDFs discoverable combines clean metadata, selectable text, and clear HTML entry points."
          />

          {/* Section 1 */}
          <section id="can-google-index-pdfs" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              1. Can Google Index PDF Files?
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              Yes. Google can crawl and index supported PDF files, provided they are accessible and meet its technical requirements. A PDF may appear directly in search results just like a regular webpage for queries such as annual financial reports, digital marketing guides, product specification sheets, or research papers.
            </p>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              Google processes PDFs into a representation its search systems can work with, meaning searchable text and links inside a PDF can contribute to discovery. However, being indexable does not guarantee that a PDF will be indexed or rank for a particular keyword.
            </p>
            <PdfSeoAnatomyDiagram />
          </section>

          {/* Section 2 */}
          <section id="descriptive-pdf-filenames" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              2. Use Descriptive PDF Filenames
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              One of the simplest improvements is choosing a meaningful filename. Use relevant words separated by hyphens, avoid random numbers or characters, keep filenames reasonably short, and avoid repeatedly changing URLs after publishing.
            </p>
            <div className="overflow-x-auto rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-elevated)]">
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">Poor filename</th>
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">Better filename</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {FILENAME_ROWS.map((row) => (
                    <tr key={row.poor}>
                      <td className="py-3 px-4 font-mono text-amber-500">{row.poor}</td>
                      <td className="py-3 px-4 font-mono text-emerald-500">{row.better}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Section 3 */}
          <section id="optimize-pdf-metadata" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              3. Optimize the PDF Title and Metadata
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              PDF files can contain metadata describing the document. Do not leave important fields filled with generic values such as &quot;Untitled Document&quot; or &quot;Microsoft Word.&quot;
            </p>
            <div className="overflow-x-auto rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-elevated)]">
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">Metadata field</th>
                    <th className="py-3 px-4 font-semibold text-[var(--text-primary)]">Example</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {METADATA_ROWS.map((row) => (
                    <tr key={row.field}>
                      <td className="py-3 px-4 font-medium text-[var(--text-primary)]">{row.field}</td>
                      <td className="py-3 px-4 text-[var(--text-secondary)]">{row.example}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Section 4 */}
          <section id="selectable-text-and-ocr" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              4. Make Sure Your PDF Contains Selectable Text
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              A scanned PDF may consist entirely of images rather than actual text. Open the PDF in your browser, select a sentence, copy it, and paste it into a text editor. If the text cannot be selected, consider running Optical Character Recognition (OCR) and reviewing the extracted content carefully, especially in tables, technical terminology, and numbers.
            </p>
          </section>

          {/* Section 5 */}
          <section id="structure-your-pdf" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              5. Structure Your PDF Like a Proper Document
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              Organize the document so readers and assistive technologies can understand its structure. Use one clear document title, logical section headings, consistent subheadings, properly structured paragraphs, readable tables and lists, descriptive links, and page numbers where useful. When exporting from Word or Docs, use actual heading styles and export as a tagged, accessible PDF.
            </p>
          </section>

          {/* Section 6 */}
          <section id="optimize-images-and-links" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              6. Optimize Images and Links Inside PDFs
            </h2>
            <div className="grid sm:grid-cols-2 gap-3">
              <div className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2">
                <div className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
                  <FileText className="w-4 h-4 text-emerald-500 shrink-0" />
                  For images
                </div>
                <ul className="text-xs sm:text-sm text-[var(--text-secondary)] space-y-1.5 list-disc pl-4">
                  <li>Keep specifications as selectable text, not flattened screenshots.</li>
                  <li>Use appropriate image quality and avoid blurry captures.</li>
                  <li>Add alternative text where the authoring software supports it.</li>
                  <li>Provide text descriptions for essential charts.</li>
                </ul>
              </div>
              <div className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-2">
                <div className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  For links
                </div>
                <ul className="text-xs sm:text-sm text-[var(--text-secondary)] space-y-1.5 list-disc pl-4">
                  <li>Use descriptive anchor text instead of &quot;Click here.&quot;</li>
                  <li>Link to relevant pages on your website.</li>
                  <li>Ensure external links point to trustworthy resources.</li>
                  <li>Test that every link works after exporting the PDF.</li>
                </ul>
              </div>
            </div>
          </section>

          {/* Section 7 */}
          <section id="html-landing-page" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              7. Give Your PDF a Proper Place on Your Website
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              Do not leave a PDF as an isolated file. Create a relevant HTML page (for example, <code className="px-1.5 py-0.5 rounded bg-[var(--bg-surface)] text-xs font-mono">/resources/technical-seo-checklist/</code>) that introduces the document, explains who should use it, previews its contents, and links to it with descriptive anchor text:
            </p>
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 overflow-x-auto">
              <pre className="text-xs sm:text-sm font-mono text-[var(--text-primary)] leading-relaxed">
{`<a href="/downloads/technical-seo-checklist.pdf">
  Download the technical SEO checklist (PDF)
</a>`}
              </pre>
            </div>
          </section>

          {/* Section 8 */}
          <section id="avoid-duplicate-pdfs" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              8. Avoid Duplicate PDF Versions
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              Publishing the same PDF across multiple URLs (<code className="px-1.5 py-0.5 rounded bg-[var(--bg-surface)] text-xs font-mono">/downloads/seo-guide.pdf</code>, <code className="px-1.5 py-0.5 rounded bg-[var(--bg-surface)] text-xs font-mono">/resources/seo-guide.pdf</code>, <code className="px-1.5 py-0.5 rounded bg-[var(--bg-surface)] text-xs font-mono">/uploads/seo-guide-final.pdf</code>) makes it harder to tell which version is preferred. Consolidate duplicates where appropriate, or use an HTTP <code className="px-1.5 py-0.5 rounded bg-[var(--bg-surface)] text-xs font-mono">Link</code> response header with <code className="px-1.5 py-0.5 rounded bg-[var(--bg-surface)] text-xs font-mono">rel=&quot;canonical&quot;</code>. Do not assume an HTML landing page canonical tag sets the canonical for a separate PDF file.
            </p>
          </section>

          {/* Section 9 */}
          <section id="check-pdf-accessibility" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              9. Check Whether Search Engines Can Access Your PDF
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              Confirm that the PDF URL returns a successful HTTP response without an unnecessary login wall, is not blocked in <code className="px-1.5 py-0.5 rounded bg-[var(--bg-surface)] text-xs font-mono">robots.txt</code>, serves the proper content type, and is linked from a relevant HTML page. You can inspect the PDF URL in Google Search Console&apos;s URL Inspection tool.
            </p>
          </section>

          {/* Section 10 */}
          <section id="pdf-seo-checklist" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              10. PDF SEO Checklist
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              Before publishing your next PDF, verify each item below.
            </p>
            <PdfSeoChecklist />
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
              PDFs can be valuable organic resources when published with discoverability, accessibility, and technical quality in mind. Make your PDFs searchable, give them meaningful titles, link them from relevant HTML pages, and verify that search engines can access them.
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
                href="/blog/crawl-budget-optimization-guide"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                Crawl Budget Guide
              </Link>
            </div>
          </section>

          <ArticleFooterNav
            prev={{
              href: '/blog/crawl-budget-optimization-guide',
              label: 'Previous Guide',
              title: 'Crawl Budget Explained: How to Help Search Engines Crawl Your Important Pages',
            }}
            next={{
              href: '/blog/orphan-pages-seo-guide',
              label: 'Next Guide',
              title: 'Orphan Pages in SEO: How to Find and Fix Pages With No Internal Links',
            }}
          />
        </article>
      </GuideContainer>
    </PublicLayout>
  );
}

import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, BookOpen, CheckCircle2 } from 'lucide-react';
import { buildPageMetadata } from '@/lib/seo/siteConfig';
import { getBreadcrumbSchema, getFaqSchema } from '@/lib/seo/schema';
import { GuideLayout } from '@/components/layout/GuideLayout';

export const metadata: Metadata = buildPageMetadata({
  title: 'SEO, AEO & GEO Optimization Guides | OverlaySEO by affynk',
  description:
    'Practical guides on Technical SEO, Answer Engine Optimization (AEO), Generative Engine Optimization (GEO), Open Graph metadata, and JSON-LD structured data.',
  path: '/guides',
});

const GUIDES = [
  {
    id: 'technical-seo',
    category: 'Technical SEO',
    title: 'How search engines crawl, index, and rank your pages',
    summary:
      'Before content can rank, crawlers must reach it cleanly. Learn how robots.txt, XML sitemaps, canonical tags, and clean H1–H3 structure prevent wasted crawl budget.',
    checklist: [
      'Serve an XML sitemap listing only canonical, indexable URLs returning HTTP 200.',
      'Use one clear <h1> per page that states the primary topic in plain language.',
      'Set explicit rel="canonical" URLs so query parameters or duplicate paths do not split authority.',
      'Write unique 30–65 character titles and 110–160 character meta descriptions for every public route.',
    ],
  },
  {
    id: 'aeo',
    category: 'AEO: Answer Engine Optimization',
    title: 'Structuring pages for ChatGPT Search, Perplexity & featured answers',
    summary:
      'Answer engines extract concise, direct statements rather than marketing slogans. Clear question-led headings and explicit entity names make your content easy to quote.',
    checklist: [
      'Lead sections with descriptive headings that match real user questions.',
      'Replace vague claims ("integrates with everything") with specific product and integration names.',
      'Keep key definitions and explanations concise (2–3 sentences) directly beneath headings.',
      'Use clean HTML lists and tables for comparisons and step-by-step workflows.',
    ],
  },
  {
    id: 'geo',
    category: 'GEO: Generative Engine Optimization',
    title: 'Making your brand verifiable for Google AI Overviews & Gemini',
    summary:
      'Generative engines cross-check claims against structured entities and consistent facts across your site. Consistency between visible copy and JSON-LD is critical.',
    checklist: [
      'Align Organization, WebSite, and SoftwareApplication JSON-LD with visible page copy.',
      'Never add schema types (like fake reviews or local addresses) that do not match the page.',
      'Clearly separate observed metrics from projections or illustrative models.',
      'Provide accessible About, Privacy, Terms, and Security pages to establish entity trust.',
    ],
  },
  {
    id: 'social-og',
    category: 'Social & Open Graph',
    title: 'Ensuring every shared link renders a clean 1200×630 preview',
    summary:
      'Open Graph and Twitter/X cards control how your pages appear in Slack, LinkedIn, X, and messaging apps, directly affecting click-through rates.',
    checklist: [
      'Include og:title, og:description, og:url, og:type, and absolute HTTPS og:image URLs.',
      'Use 1200×630 PNG/WebP images with high-contrast typography and safe margins.',
      'Set twitter:card to summary_large_image with descriptive twitter:image:alt text.',
    ],
  },
];

const GUIDE_FAQS = [
  {
    q: 'What is the difference between SEO, AEO, and GEO?',
    a: 'Traditional SEO focuses on ranking links in search results. AEO (Answer Engine Optimization) structures content for direct answers in tools like ChatGPT Search and Perplexity. GEO (Generative Engine Optimization) improves entity clarity and factual consistency for AI-generated summaries such as Google AI Overviews.',
  },
  {
    q: 'Does adding llms.txt or JSON-LD guarantee AI citations?',
    a: 'No file or schema markup guarantees citations or rankings. Structured data and clean HTML simply make your website easier for crawlers and language models to parse accurately.',
  },
];

export default function GuidesPage() {
  const schemas = [
    getBreadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Guides', path: '/guides' },
    ]),
    getFaqSchema(GUIDE_FAQS),
  ];

  return (
    <GuideLayout breadcrumbLabel="Guides">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemas) }}
      />
      <div className="space-y-14">
        <div className="space-y-4 max-w-3xl">
          <div className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-emerald-500">
            <BookOpen className="w-3.5 h-3.5" /> Optimization Guides
          </div>
          <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.1]">
            Practical guides for Search &amp; AI Discovery
          </h1>
          <p className="text-base text-[var(--text-secondary)] leading-relaxed">
            Clear, jargon-free documentation on Technical SEO, AEO, GEO, and Open Graph, written for founders, marketers, and engineers.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-5">
          {GUIDES.map((guide) => (
            <article
              key={guide.id}
              id={guide.id}
              className="p-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="font-mono text-[11px] uppercase tracking-wider text-emerald-500">
                  {guide.category}
                </div>
                <h2 className="text-lg font-semibold text-[var(--text-primary)] leading-snug">
                  {guide.title}
                </h2>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                  {guide.summary}
                </p>
                <ul className="space-y-2 pt-2 border-t border-[var(--border-hairline)]">
                  {guide.checklist.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-xs text-[var(--text-secondary)] leading-relaxed">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="pt-2">
                <Link
                  href="/dashboard/tool"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)] hover:underline"
                >
                  Test your website in OverlaySEO Studio <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>

        <section className="space-y-6 pt-4 border-t border-[var(--border-hairline)]">
          <h2 className="text-xl font-semibold">Common Questions</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {GUIDE_FAQS.map((faq) => (
              <div key={faq.q} className="p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] space-y-2">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">{faq.q}</h3>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </GuideLayout>
  );
}

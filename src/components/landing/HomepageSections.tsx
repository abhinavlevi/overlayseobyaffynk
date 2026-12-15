'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  ArrowRight,
  Bot,
  Check,
  CheckCircle2,
  Compass,
  FileCode2,
  GitCompare,
  Globe,
  Layers,
  Lock,
  Network,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
  Terminal,
  Zap,
} from 'lucide-react';

/* ── Section 2: Search has changed ───────────────────────────────────────── */
const DISCOVERY_CHANNELS = [
  {
    id: 'traditional',
    label: 'Traditional search',
    surface: 'Google & Bing SERP',
    signal: 'Title tags, H1 hierarchy, canonicals, internal links & XML sitemaps',
    outcome: 'Helps search crawlers index pages accurately and match keyword intent.',
  },
  {
    id: 'ai_answers',
    label: 'AI-powered answers',
    surface: 'Google AI Overviews & Gemini',
    signal: 'Verifiable claims, entity clarity, schema markup & factual depth',
    outcome: 'Makes your product facts unambiguous when AI models synthesize summaries.',
  },
  {
    id: 'conversational',
    label: 'Conversational search',
    surface: 'ChatGPT Search & Claude',
    signal: 'Clear brand positioning, audience fit & structured comparisons',
    outcome: 'Helps conversational engines understand who your product is built for.',
  },
  {
    id: 'answer_engines',
    label: 'Answer engines',
    surface: 'Perplexity & direct Q&A',
    signal: 'Question-led headings, concise 40–60 word answers & FAQPage JSON-LD',
    outcome: 'Improves structural extractability for direct citation-ready answers.',
  },
  {
    id: 'entity',
    label: 'Topic & entity discovery',
    surface: 'Knowledge Graphs & topic clusters',
    signal: 'Consistent Organization schema, topic clusters & semantic coverage',
    outcome: 'Connects your brand name with the problems and categories you solve.',
  },
];

export function SearchEvolutionSection() {
  const [activeId, setActiveId] = useState(DISCOVERY_CHANNELS[0].id);
  const current = DISCOVERY_CHANNELS.find((c) => c.id === activeId) || DISCOVERY_CHANNELS[0];

  return (
    <section className="py-20 px-5 sm:px-8 border-b border-[var(--border-hairline)] bg-[var(--bg-page)] transition-colors duration-300">
      <div className="max-w-[1280px] mx-auto grid lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-5 space-y-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--text-muted)]">
            Multi-Channel Discovery
          </p>
          <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.03em] leading-[1.12] text-[var(--text-primary)]">
            Search has changed. Has your website kept up?
          </h2>
          <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
            People discover businesses through search engines, AI answers, recommendations and increasingly conversational experiences. Your website needs to be ready for all of them.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            {DISCOVERY_CHANNELS.map((ch) => {
              const active = ch.id === activeId;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setActiveId(ch.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] border-transparent'
                      : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-hairline)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  {ch.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 space-y-5">
            <div className="flex items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
              <div>
                <div className="text-[11px] font-mono uppercase text-[var(--text-muted)]">Discovery Channel</div>
                <div className="text-base font-semibold text-[var(--text-primary)] mt-0.5">{current.surface}</div>
              </div>
              <span className="px-2.5 py-1 rounded-full text-[11px] font-mono bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                Readiness Signal
              </span>
            </div>

            <div className="grid sm:grid-cols-3 gap-3 items-center">
              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-3.5 space-y-1">
                <div className="text-[10px] font-mono uppercase text-[var(--text-muted)]">1. Your Website</div>
                <div className="text-xs font-medium text-[var(--text-primary)]">HTML, Headings &amp; Schema</div>
              </div>
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3.5 space-y-1">
                <div className="text-[10px] font-mono uppercase text-emerald-500">2. Signals Checked</div>
                <div className="text-xs text-[var(--text-primary)]">{current.signal}</div>
              </div>
              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-3.5 space-y-1">
                <div className="text-[10px] font-mono uppercase text-[var(--text-muted)]">3. Why It Helps</div>
                <div className="text-xs text-[var(--text-secondary)]">{current.outcome}</div>
              </div>
            </div>

            <p className="text-[11px] text-[var(--text-muted)]">
              OverlaySEO improves structural readiness and clarity across these channels without making false guarantees about third-party rankings or citations.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── Section 3: One platform. Complete website intelligence ──────────────── */
const ECOSYSTEM_PILLARS = [
  {
    title: 'SEO Intelligence',
    desc: 'On-page SEO, technical SEO, keyword opportunities, search intent, internal linking, content gaps, and metadata & schema.',
    points: ['On-page & metadata checks', 'Keyword & content gap mapping', 'Internal linking & schema'],
    href: '/dashboard/audit',
    cta: 'Explore SEO',
    span: 'lg:col-span-7',
  },
  {
    title: 'AEO — Answer Engine Optimization',
    desc: 'Question discovery, direct-answer readiness, content structure, FAQ opportunities, entity clarity, and structured data.',
    points: ['Question-led headings', 'FAQPage & direct answers', 'Extractable proof points'],
    href: '/dashboard/agents',
    cta: 'Explore AEO',
    span: 'lg:col-span-5',
  },
  {
    title: 'GEO — Generative Engine Optimization',
    desc: 'AI search discoverability, entity consistency, content clarity, source & citation readiness, and AI crawler accessibility.',
    points: ['AI bot robots.txt checks', 'Entity & brand consistency', 'Evidence-backed structure'],
    href: '/dashboard/readiness',
    cta: 'Explore GEO',
    span: 'lg:col-span-4',
  },
  {
    title: 'Content Intelligence',
    desc: 'Website content understanding, semantic coverage, brand voice alignment, and context-aware optimization.',
    points: ['Section & intent classification', 'Brand voice preservation', 'Topic depth analysis'],
    href: '/dashboard/tool',
    cta: 'See Visual Studio',
    span: 'lg:col-span-4',
  },
  {
    title: 'Technical Website Health',
    desc: 'Crawling and indexing, broken links, redirects, canonicals, robots & sitemaps, and performance diagnostics.',
    points: ['Sitemap & robots.txt validation', 'Broken link detection', 'Canonical & HTTP status checks'],
    href: '/dashboard/website',
    cta: 'See Scanning',
    span: 'lg:col-span-4',
  },
];

export function EcosystemSection() {
  return (
    <section id="product" className="py-24 px-5 sm:px-8 border-b border-white/[0.06] bg-[#08090a] text-[#f7f8f8]" data-theme="dark">
      <div className="max-w-[1280px] mx-auto space-y-12">
        <div className="max-w-3xl space-y-4">
          <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#8a8f98]">
            One Platform · Complete Website Intelligence
          </p>
          <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.03em] leading-[1.12]">
            Everything your website needs to get discovered.
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {ECOSYSTEM_PILLARS.map((pillar) => (
            <div
              key={pillar.title}
              className={`${pillar.span} rounded-2xl border border-white/[0.08] bg-[#101113] p-6 flex flex-col justify-between gap-6 hover:border-white/20 transition-colors`}
            >
              <div className="space-y-3">
                <h3 className="text-lg font-medium text-[#f7f8f8]">{pillar.title}</h3>
                <p className="text-xs sm:text-sm text-[#8a8f98] leading-relaxed">{pillar.desc}</p>
                <ul className="space-y-1.5 pt-2">
                  {pillar.points.map((pt) => (
                    <li key={pt} className="flex items-center gap-2 text-xs text-[#d0d6e0]">
                      <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <Link
                  href={pillar.href}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#f7f8f8] hover:text-emerald-400 transition-colors"
                >
                  {pillar.cta} <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── Section 4: How OverlaySEO understands a website ─────────────────────── */
const UNDERSTANDING_STAGES = [
  { step: 1, title: 'Discover website pages', detail: 'Maps internal navigation links and parses /sitemap.xml to inventory indexable URLs on your root domain.', example: 'Example: 58 URLs discovered on example.com' },
  { step: 2, title: 'Understand page structure', detail: 'Inspects DOM hierarchy, H1/H2/H3 nesting, canonical tags, and viewport configuration.', example: 'Example: 1 primary H1, 6 H2 sections, canonical verified' },
  { step: 3, title: 'Identify sections & elements', detail: 'Classifies headers, hero positioning, feature blocks, pricing tables, FAQs, and footers.', example: 'Example: Hero headline (14 words) vs Navigation label (1 word)' },
  { step: 4, title: 'Read & organize content', detail: 'Measures word depth, semantic coverage, and extracts clean text without script/style noise.', example: 'Example: 1,240 words across 4 topical sections' },
  { step: 5, title: 'Understand business & brand context', detail: 'Combines your niche, audience, problem statement, and brand voice into workspace memory.', example: 'Example: B2B SaaS · Premium tone · Engineering leaders' },
  { step: 6, title: 'Analyze technical SEO', detail: 'Checks HTTP status codes, broken links, robots.txt AI crawler rules, and JSON-LD schema.', example: 'Example: Organization + SoftwareApplication JSON-LD present' },
  { step: 7, title: 'Identify search opportunities', detail: 'Finds missing meta descriptions, uncovered target keywords, and AEO question gaps.', example: 'Example: 3 target keywords absent from page titles' },
  { step: 8, title: 'Build useful recommendations', detail: 'Creates context-aware, length-appropriate suggestions bound to your approval.', example: 'Example: Proposed 148-char meta description draft' },
];

export function UnderstandingProcessSection() {
  const [selected, setSelected] = useState(0);
  const current = UNDERSTANDING_STAGES[selected];

  return (
    <section className="py-24 px-5 sm:px-8 border-b border-[var(--border-hairline)] bg-[var(--bg-page)] transition-colors duration-300">
      <div className="max-w-[1280px] mx-auto space-y-10">
        <div className="max-w-3xl space-y-3">
          <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--text-muted)]">
            Deep Website Intelligence
          </p>
          <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.03em] text-[var(--text-primary)]">
            Not just a scan. A deeper understanding of your website.
          </h2>
        </div>

        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 grid sm:grid-cols-2 gap-2.5">
            {UNDERSTANDING_STAGES.map((st, idx) => (
              <button
                key={st.step}
                type="button"
                onClick={() => setSelected(idx)}
                className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                  selected === idx
                    ? 'border-[var(--border-strong)] bg-[var(--bg-elevated)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-page)] hover:border-[var(--border-strong)]'
                }`}
              >
                <div className="text-[10px] font-mono text-[var(--text-muted)]">Stage 0{st.step}</div>
                <div className="text-xs font-semibold text-[var(--text-primary)] mt-0.5">{st.title}</div>
              </button>
            ))}
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase text-[var(--text-muted)]">Stage 0{current.step} of 08</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[var(--bg-page)] border border-[var(--border-hairline)] text-[var(--text-muted)]">
                Illustrative Example
              </span>
            </div>
            <h3 className="text-lg font-semibold text-[var(--text-primary)]">{current.title}</h3>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{current.detail}</p>
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-3.5 font-mono text-xs text-[var(--text-primary)]">
              {current.example}
            </div>
            <Link
              href="/onboarding"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)] hover:underline"
            >
              Start analyzing your website <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── Section 5: Multi-layer interactive inspector ────────────────────────── */
const ANALYSIS_LAYERS = [
  {
    id: 'seo',
    label: 'SEO',
    highlight: 'Title, Meta Description & H1',
    finding: 'Title is 58 chars; H1 matches primary intent; meta description can be tightened to 145 chars.',
    score: '94/100',
  },
  {
    id: 'technical',
    label: 'Technical',
    highlight: 'Canonicals, Robots & Status',
    finding: 'HTTP 200, self-referencing canonical present, /sitemap.xml valid, 0 broken internal links.',
    score: '96/100',
  },
  {
    id: 'content',
    label: 'Content',
    highlight: 'Sections, Topics & Depth',
    finding: '4 structured content sections (1,240 words); 2 target keywords missing from H2 subheadings.',
    score: '82/100',
  },
  {
    id: 'aeo',
    label: 'AEO',
    highlight: 'Question & Answer Structure',
    finding: 'Adding 3 buyer-intent Q&A headings and FAQPage JSON-LD improves direct-answer extractability.',
    score: '85/100',
  },
  {
    id: 'geo',
    label: 'GEO',
    highlight: 'Entity & Source Clarity',
    finding: 'Organization + SoftwareApplication schema detected; GPTBot & ClaudeBot allowed in robots.txt.',
    score: '86/100',
  },
  {
    id: 'performance',
    label: 'Performance',
    highlight: 'HTML Weight & CWV Readiness',
    finding: 'Lightweight HTML payload; connect a PageSpeed Insights key in Settings for live CrUX LCP/INP/CLS.',
    score: 'API Optional',
  },
];

export function MultiLayerInspectorSection() {
  const [layerId, setLayerId] = useState('seo');
  const layer = ANALYSIS_LAYERS.find((l) => l.id === layerId) || ANALYSIS_LAYERS[0];

  return (
    <section className="py-24 px-5 sm:px-8 border-b border-white/[0.06] bg-[#08090a] text-[#f7f8f8]" data-theme="dark">
      <div className="max-w-[1280px] mx-auto space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#8a8f98]">
              Multi-Layer Inspection
            </p>
            <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.03em]">
              See what your website is really telling you.
            </h2>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {ANALYSIS_LAYERS.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => setLayerId(l.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                  layerId === l.id
                    ? 'bg-[#f7f8f8] text-[#08090a] border-transparent'
                    : 'bg-[#101113] text-[#8a8f98] border-white/[0.08] hover:text-white'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 rounded-2xl border border-white/[0.08] bg-[#101113] p-6 space-y-4">
            <div className="flex items-center justify-between text-[11px] font-mono text-[#8a8f98] border-b border-white/[0.06] pb-3">
              <span>example.com/pricing · Active Layer: {layer.label}</span>
              <span className="text-emerald-400">{layer.score}</span>
            </div>
            <div className="space-y-3">
              <div className={`p-3.5 rounded-xl border ${layerId === 'seo' ? 'border-emerald-500/50 bg-emerald-500/10' : 'border-white/[0.06] bg-white/[0.02]'}`}>
                <div className="text-[10px] font-mono text-[#8a8f98]">&lt;title&gt; &amp; &lt;h1&gt;</div>
                <div className="text-sm font-medium mt-0.5">Transparent Platform Pricing for Growth Teams</div>
              </div>
              <div className={`p-3.5 rounded-xl border ${layerId === 'content' || layerId === 'aeo' ? 'border-emerald-500/50 bg-emerald-500/10' : 'border-white/[0.06] bg-white/[0.02]'}`}>
                <div className="text-[10px] font-mono text-[#8a8f98]">Direct Answer / FAQ Block</div>
                <div className="text-xs text-[#d0d6e0] mt-0.5">How does workspace domain isolation work? Every workspace connects one primary root domain and its subdomains.</div>
              </div>
              <div className={`p-3.5 rounded-xl border ${layerId === 'technical' || layerId === 'geo' || layerId === 'performance' ? 'border-emerald-500/50 bg-emerald-500/10' : 'border-white/[0.06] bg-white/[0.02]'}`}>
                <div className="text-[10px] font-mono text-[#8a8f98]">Infrastructure &amp; Entity Layer</div>
                <div className="text-xs font-mono text-[#8a8f98] mt-0.5">canonical: https://example.com/pricing · JSON-LD: SoftwareApplication, FAQPage</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-white/[0.08] bg-[#101113] p-6 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="text-[11px] font-mono uppercase text-emerald-400">{layer.highlight}</div>
              <h3 className="text-xl font-medium">{layer.label} Layer Evidence</h3>
              <p className="text-sm text-[#8a8f98] leading-relaxed">{layer.finding}</p>
            </div>
            <Link
              href="/dashboard/tool"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#f7f8f8] text-[#08090a] text-xs font-semibold hover:bg-white transition-colors"
            >
              Inspect your own site in Visual Studio <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── Section 6: AI Website Intelligence Agent ────────────────────────────── */
export function AgentShowcaseSection() {
  return (
    <section className="py-24 px-5 sm:px-8 border-b border-[var(--border-hairline)] bg-[var(--bg-page)] transition-colors duration-300">
      <div className="max-w-[1280px] mx-auto grid lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-5 space-y-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--text-muted)]">
            Agentic SEO Workspace
          </p>
          <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.03em] leading-[1.12] text-[var(--text-primary)]">
            An AI agent that understands your website and knows what to do next.
          </h2>
          <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
            Instead of returning generic chat advice, OverlaySEO agents retrieve your workspace context, run real technical and content tools, verify results, and wait for your approval before saving changes.
          </p>
          <Link
            href="/dashboard/agents"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs font-semibold hover:opacity-90 transition-opacity"
          >
            Explore AI Agents <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 space-y-4">
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-3.5 text-xs">
            <span className="font-mono text-[10px] uppercase text-[var(--text-muted)] block mb-1">Customer Request</span>
            &ldquo;Find the most important SEO problems on my website.&rdquo;
          </div>
          <div className="grid sm:grid-cols-2 gap-2.5 text-xs">
            {[
              '1. Understand request & verify RBAC',
              '2. Retrieve workspace brand & pages',
              '3. Run crawl, links & AEO/GEO tools',
              '4. Inspect live evidence & prioritize',
              '5. Create hash-bound approval draft',
              '6. Independently verify outcome',
            ].map((step) => (
              <div key={step} className="flex items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3 py-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span className="text-[var(--text-primary)]">{step}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── Section 7: Before & After Optimization Workflow ───────────────────────── */
const BEFORE_AFTER_TABS = [
  {
    id: 'title',
    label: 'Page Title',
    before: 'Pricing | Acme',
    after: 'Acme Cloud Pricing — Plans for Startups & Enterprise Teams',
  },
  {
    id: 'meta',
    label: 'Meta Description',
    before: 'Check out our pricing page for more details.',
    after: 'Compare Starter, Growth, and Enterprise plans with transparent limits for websites, team seats, and AI search audits.',
  },
  {
    id: 'copy',
    label: 'Section Copy',
    before: 'Our platform is super fast and helps teams do better SEO every day.',
    after: 'Audit Traditional SEO, AEO, and GEO across your entire domain with evidence-backed recommendations and versioned drafts.',
  },
];

export function BeforeAfterWorkflowSection() {
  const [tab, setTab] = useState('title');
  const item = BEFORE_AFTER_TABS.find((t) => t.id === tab) || BEFORE_AFTER_TABS[0];

  return (
    <section className="py-24 px-5 sm:px-8 border-b border-white/[0.06] bg-[#08090a] text-[#f7f8f8]" data-theme="dark">
      <div className="max-w-[1280px] mx-auto space-y-10">
        <div className="max-w-3xl space-y-3">
          <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#8a8f98]">
            Analyze → Understand → Recommend → Preview → Approve → Apply → Verify
          </p>
          <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.03em]">
            Don&apos;t just discover problems. Do something about them.
          </h2>
          <p className="text-sm text-[#8a8f98] leading-relaxed">
            Review every before-and-after change in Visual Studio. Sensitive updates require approval, previous snapshots are preserved for rollback, and saved OverlaySEO drafts stay distinct from live external publishing.
          </p>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#101113] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-2">
              {BEFORE_AFTER_TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                    tab === t.id
                      ? 'bg-[#f7f8f8] text-[#08090a] border-transparent'
                      : 'border-white/[0.08] text-[#8a8f98] hover:text-white'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <Link href="/dashboard/tool" className="text-xs font-medium text-emerald-400 hover:underline inline-flex items-center gap-1">
              Open Visual Studio <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-white/[0.08] bg-[#08090a] p-4 space-y-2">
              <div className="text-[10px] font-mono uppercase text-[#8a8f98]">Original {item.label}</div>
              <p className="text-sm text-[#8a8f98]">{item.before}</p>
            </div>
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 space-y-2">
              <div className="text-[10px] font-mono uppercase text-emerald-400">Improved {item.label} (Preview)</div>
              <p className="text-sm text-[#f7f8f8]">{item.after}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── Section 8: Complete transparency ────────────────────────────────────── */
export function TransparencySection() {
  const [expanded, setExpanded] = useState(true);
  return (
    <section className="py-24 px-5 sm:px-8 border-b border-[var(--border-hairline)] bg-[var(--bg-page)] transition-colors duration-300">
      <div className="max-w-[1280px] mx-auto space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl space-y-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--text-muted)]">
              Full Auditability &amp; Control
            </p>
            <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.03em] text-[var(--text-primary)]">
              Know exactly what happens to your website.
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Inspect every page discovered, tool executed, data source used, approval decision, and version snapshot available to restore.
            </p>
          </div>
          <Link href="/dashboard/agents" className="text-xs font-semibold text-[var(--text-primary)] hover:underline inline-flex items-center gap-1">
            Understand transparency <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            {[
              { k: 'Pages Discovered', v: 'Sitemap + Internal Links' },
              { k: 'Tool Execution Log', v: 'Redacted & Timestamped' },
              { k: 'Approval Binding', v: 'SHA-256 Proposal Hash' },
              { k: 'Version History', v: '1-Click Draft Revert' },
            ].map((item) => (
              <div key={item.k} className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-3.5">
                <div className="text-[11px] text-[var(--text-muted)]">{item.k}</div>
                <div className="text-xs font-semibold text-[var(--text-primary)] mt-1">{item.v}</div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Terminal className="w-3.5 h-3.5" />
            {expanded ? 'Hide sample execution log' : 'Show sample execution log'}
          </button>

          {expanded && (
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-4 font-mono text-[11px] space-y-1.5 text-[var(--text-secondary)]">
              <div>[tool:get_website_overview] ok · verified workspace domain scope</div>
              <div>[tool:crawl_page_metadata] ok · HTTP 200 · extracted title, H1, canonical, JSON-LD</div>
              <div>[tool:create_optimization_proposal] pending · proposal_hash bound · awaiting owner approval</div>
              <div>[verifier] passed · before_snapshot preserved for rollback</div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/* ── Section 9 & 10: Knowledge & Continuous Monitoring ───────────────────── */
export function KnowledgeAndMonitoringSection() {
  const nodes = [
    'Business & Industry',
    'Products & Services',
    'Target Audience',
    'Brand Voice',
    'Website Content',
    'Keywords & Topics',
    'Competitors',
    'Business Goals',
  ];

  return (
    <section className="py-24 px-5 sm:px-8 border-b border-white/[0.06] bg-[#08090a] text-[#f7f8f8]" data-theme="dark">
      <div className="max-w-[1280px] mx-auto grid lg:grid-cols-2 gap-10">
        <div className="rounded-2xl border border-white/[0.08] bg-[#101113] p-6 space-y-5">
          <div className="space-y-2">
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#8a8f98]">Workspace-Isolated Memory</p>
            <h2 className="text-2xl sm:text-3xl font-medium tracking-[-0.02em]">
              Give your AI a complete understanding of your business.
            </h2>
            <p className="text-xs sm:text-sm text-[#8a8f98] leading-relaxed">
              Every recommendation draws from your isolated workspace knowledge—never shared across customers—so suggestions match your voice and audience.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            {nodes.map((n) => (
              <div key={n} className="flex items-center gap-2 rounded-lg border border-white/[0.08] bg-[#08090a] px-3 py-2">
                <Network className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>{n}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#101113] p-6 space-y-5">
          <div className="space-y-2">
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#8a8f98]">Continuous Intelligence</p>
            <h2 className="text-2xl sm:text-3xl font-medium tracking-[-0.02em]">
              Your website doesn&apos;t stand still. Neither should your insights.
            </h2>
            <p className="text-xs sm:text-sm text-[#8a8f98] leading-relaxed">
              Re-run audits anytime, compare historical audit snapshots, and configure bounded monitoring schedules inside your Agent Workspace.
            </p>
          </div>
          <div className="space-y-2.5 text-xs">
            {[
              { label: 'Scheduled Audits & Technical Monitors', status: 'Configurable in Agent Automations' },
              { label: 'SEO, AEO & GEO Score History', status: 'Persisted per audit run' },
              { label: 'Broken Link & Sitemap Checks', status: 'On-demand & scheduled' },
              { label: 'Audit Reports & Exports', status: 'Markdown & JSON history' },
            ].map((row) => (
              <div key={row.label} className="flex items-center justify-between rounded-lg border border-white/[0.08] bg-[#08090a] px-3.5 py-2.5">
                <span className="font-medium">{row.label}</span>
                <span className="font-mono text-[11px] text-[#8a8f98]">{row.status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── Section 11 & 12: Audiences & Why OverlaySEO ─────────────────────────── */
const AUDIENCE_CASES = [
  { id: 'saas', label: 'SaaS Companies', desc: 'Align product, pricing, and comparison pages for Google Search and AI software recommendations.' },
  { id: 'startups', label: 'Startups', desc: 'Establish entity clarity, clean technical foundations, and fast content iteration without an SEO team.' },
  { id: 'agencies', label: 'Agencies', desc: 'Manage isolated client workspaces, RBAC/ABAC permissions, and transparent audit reports.' },
  { id: 'publishers', label: 'Content Publishers', desc: 'Structure long-form guides with clear H1/H2 hierarchy, semantic depth, and FAQ schema.' },
  { id: 'ecommerce', label: 'E-Commerce', desc: 'Keep category metadata, canonicals, and product schema consistent across large catalogs.' },
  { id: 'services', label: 'Service Businesses', desc: 'Clarify service offerings, regional markets, and conversion CTAs.' },
  { id: 'marketing', label: 'Marketing Teams', desc: 'Preview title, meta, and copy improvements visually before handing changes to engineering.' },
  { id: 'owners', label: 'Independent Owners', desc: 'Plain-English 29-point discoverability checklists showing what is wrong and how to fix it.' },
];

export function UseCasesAndPhilosophySection() {
  const [active, setActive] = useState('saas');
  const current = AUDIENCE_CASES.find((a) => a.id === active) || AUDIENCE_CASES[0];

  return (
    <section className="py-24 px-5 sm:px-8 border-b border-[var(--border-hairline)] bg-[var(--bg-page)] transition-colors duration-300">
      <div className="max-w-[1280px] mx-auto space-y-16">
        <div className="space-y-6">
          <div className="max-w-2xl space-y-2">
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--text-muted)]">Built For Every Team</p>
            <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.03em] text-[var(--text-primary)]">
              Whether you&apos;re building, growing or managing websites.
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {AUDIENCE_CASES.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => setActive(a.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-medium border cursor-pointer transition-colors ${
                  active === a.id
                    ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] border-transparent'
                    : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-hairline)] hover:border-[var(--border-strong)]'
                }`}
              >
                {a.label}
              </button>
            ))}
          </div>

          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-sm font-semibold text-[var(--text-primary)]">{current.label}</div>
              <p className="text-sm text-[var(--text-secondary)]">{current.desc}</p>
            </div>
            <Link href="/signup" className="px-4 py-2 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs font-semibold shrink-0 inline-flex items-center gap-1.5">
              Start analyzing <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="space-y-6">
          <div className="max-w-2xl space-y-2">
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--text-muted)]">Why OverlaySEO</p>
            <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.03em] text-[var(--text-primary)]">
              More context. Better insights. More control.
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            {[
              { title: 'Website-wide context', desc: 'Understands your entire domain, brand voice, and audience instead of isolated single-page checks.' },
              { title: 'SEO, AEO & GEO unified', desc: 'Evaluates traditional search, answer-engine structure, and generative entity clarity in one place.' },
              { title: 'Evidence-backed agents', desc: 'Specialist agents run real tools, log evidence URLs, and never fabricate metrics.' },
              { title: 'Reviewable & reversible', desc: 'Every change proposal is hash-bound for approval with before/after snapshots and rollback.' },
            ].map((item) => (
              <div key={item.title} className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5 space-y-2">
                <div className="font-semibold text-sm text-[var(--text-primary)]">{item.title}</div>
                <p className="text-[var(--text-secondary)] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

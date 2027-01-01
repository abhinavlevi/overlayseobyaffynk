import React from 'react';
import { ArrowRight, Bot, CheckCircle2, Globe, Layers, Search, ShieldCheck, Sparkles } from 'lucide-react';

export function DiscoveryChannelsDiagram() {
  const channels = [
    {
      name: 'Traditional Search (SEO)',
      icon: <Search className="w-4 h-4 text-emerald-400" />,
      flow: ['Crawler fetches HTML', 'Index evaluates relevance & links', 'Ranked list of blue links'],
      signal: 'Crawlability, canonicals, metadata, internal links',
      accent: 'border-emerald-500/30 bg-emerald-500/5',
    },
    {
      name: 'Answer Engines (AEO)',
      icon: <Sparkles className="w-4 h-4 text-sky-400" />,
      flow: ['User asks direct question', 'System extracts concise definition', 'Direct answer + source link'],
      signal: 'Question headings, answer-first copy, clean lists',
      accent: 'border-sky-500/30 bg-sky-500/5',
    },
    {
      name: 'Generative Search (GEO)',
      icon: <Bot className="w-4 h-4 text-violet-400" />,
      flow: ['Retriever gathers multi-source context', 'LLM synthesizes entity claims', 'Cited summary or comparison'],
      signal: 'Entity consistency, evidence depth, AI crawler access',
      accent: 'border-violet-500/30 bg-violet-500/5',
    },
  ];

  return (
    <figure className="my-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
      <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
        Visual Architecture: Three Discovery Pipelines
      </div>
      <div className="grid md:grid-cols-3 gap-4">
        {channels.map((c) => (
          <div key={c.name} className={`rounded-xl border p-4 space-y-3 ${c.accent}`}>
            <div className="flex items-center gap-2 font-semibold text-sm text-[var(--text-primary)]">
              {c.icon}
              <span>{c.name}</span>
            </div>
            <ol className="space-y-2 text-xs text-[var(--text-secondary)]">
              {c.flow.map((step, idx) => (
                <li key={step} className="flex items-start gap-2">
                  <span className="w-4 h-4 rounded-full bg-[var(--bg-canvas)] border border-[var(--border-hairline)] flex items-center justify-center text-[10px] font-mono shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
            <div className="pt-2 border-t border-[var(--border-hairline)] text-[11px] text-[var(--text-muted)]">
              <strong className="text-[var(--text-secondary)]">Key signals:</strong> {c.signal}
            </div>
          </div>
        ))}
      </div>
      <figcaption className="text-xs text-[var(--text-muted)]">
        Comparison of how traditional search engines, answer engines, and generative AI platforms process the same website.
      </figcaption>
    </figure>
  );
}

export function TechnicalArchitectureDiagram() {
  const layers = [
    { label: 'Layer 1: Access & Transport', items: ['HTTPS / TLS', 'HTTP 200 Status', 'robots.txt Policy', 'XML Sitemap'] },
    { label: 'Layer 2: Rendering & Structure', items: ['SSR / Crawler HTML', 'Canonical URLs', 'Single H1 + H2/H3', 'Mobile Viewport'] },
    { label: 'Layer 3: Semantics & Entities', items: ['Title & Meta Desc', 'JSON-LD Schema', 'Internal Link Graph', 'Open Graph Cards'] },
  ];

  return (
    <figure className="my-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
        <Layers className="w-3.5 h-3.5 text-emerald-500" />
        Technical SEO Foundation Stack
      </div>
      <div className="space-y-3">
        {layers.map((layer) => (
          <div
            key={layer.label}
            className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <span className="text-xs font-semibold text-[var(--text-primary)] whitespace-nowrap">
              {layer.label}
            </span>
            <div className="flex flex-wrap gap-2">
              {layer.items.map((item) => (
                <span
                  key={item}
                  className="text-[11px] px-2.5 py-1 rounded-md bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-secondary)]"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
      <figcaption className="text-xs text-[var(--text-muted)]">
        Every higher-level AEO and GEO gain depends on clean access, rendering, and semantic foundations below it.
      </figcaption>
    </figure>
  );
}

export function EntityAuthorityDiagram() {
  return (
    <figure className="my-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
      <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
        Entity &amp; Topical Authority Hub-and-Spoke Model
      </div>
      <div className="grid md:grid-cols-5 gap-3 items-center">
        <div className="md:col-span-2 p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/5 space-y-1.5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-500">Core Entity Hub</div>
          <div className="text-sm font-semibold text-[var(--text-primary)]">Brand + Product Positioning</div>
          <p className="text-xs text-[var(--text-secondary)]">
            Homepage, Organization JSON-LD, clear category definition, and verified documentation.
          </p>
        </div>
        <div className="hidden md:flex items-center justify-center text-[var(--text-muted)]">
          <ArrowRight className="w-5 h-5" />
        </div>
        <div className="md:col-span-2 grid grid-cols-2 gap-2 text-xs">
          {[
            'Pillar Guides',
            'Comparison Pages',
            'Question-Led FAQs',
            'Technical Docs',
          ].map((spoke) => (
            <div
              key={spoke}
              className="p-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] font-medium flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              <span>{spoke}</span>
            </div>
          ))}
        </div>
      </div>
      <figcaption className="text-xs text-[var(--text-muted)]">
        Internal links connect pillar topics and supporting guides back to your primary entity pages using consistent terminology.
      </figcaption>
    </figure>
  );
}

export function CombinedOptimizationWorkflowDiagram() {
  const steps = [
    { step: '01', title: 'Technical Audit', desc: 'Verify robots.txt, sitemaps, status codes, and mobile HTML.' },
    { step: '02', title: 'Entity Clarity', desc: 'Align homepage, product copy, and Organization schema.' },
    { step: '03', title: 'Answer Structure', desc: 'Add question headings, direct definitions, and tables.' },
    { step: '04', title: 'Monitor & Iterate', desc: 'Track Search Console, AI referrals, and crawl logs.' },
  ];

  return (
    <figure className="my-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
      <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
        Combined SEO + AEO + GEO Optimization Loop
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {steps.map((s) => (
          <div key={s.step} className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] space-y-1.5">
            <span className="text-[11px] font-mono font-semibold text-emerald-500">{s.step}</span>
            <div className="text-sm font-semibold text-[var(--text-primary)]">{s.title}</div>
            <p className="text-xs text-[var(--text-secondary)]">{s.desc}</p>
          </div>
        ))}
      </div>
      <figcaption className="text-xs text-[var(--text-muted)]">
        A continuous four-stage cycle keeps technical health, answer quality, and entity signals synchronized.
      </figcaption>
    </figure>
  );
}

export function CrawlerAccessibilityDiagram() {
  const bots = [
    { name: 'Googlebot', role: 'Google Search & AI Overviews indexing', status: 'Check robots.txt & canonicals' },
    { name: 'OAI-SearchBot', role: 'OpenAI ChatGPT search retrieval', status: 'Review search access policy' },
    { name: 'PerplexityBot', role: 'Perplexity source indexing & citations', status: 'Verify public HTML availability' },
  ];

  return (
    <figure className="my-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
        <ShieldCheck className="w-3.5 h-3.5 text-sky-500" />
        Crawler Access &amp; HTML Verification
      </div>
      <div className="grid sm:grid-cols-3 gap-3">
        {bots.map((b) => (
          <div key={b.name} className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] space-y-1.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
              <Globe className="w-3.5 h-3.5 text-sky-500 shrink-0" />
              <span className="font-mono text-xs">{b.name}</span>
            </div>
            <p className="text-xs text-[var(--text-secondary)]">{b.role}</p>
            <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium pt-1">
              {b.status}
            </div>
          </div>
        ))}
      </div>
      <figcaption className="text-xs text-[var(--text-muted)]">
        Verify bot directives intentionally in robots.txt and confirm critical copy is present in server-rendered HTML.
      </figcaption>
    </figure>
  );
}

export function HtmlVsClientShellDiagram() {
  return (
    <figure className="my-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
      <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
        Initial HTML Response Comparison: SSR vs CSR
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/5 space-y-2.5">
          <div className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            Website A: Server-Rendered HTML
          </div>
          <pre className="p-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-[11px] font-mono text-[var(--text-secondary)] overflow-x-auto leading-relaxed">
{`<title>Multi-State Payroll Software</title>
<meta name="description" content="..." />
<h1>Automated Payroll for Teams</h1>
<p>Run compliant payroll in minutes.</p>
<a href="/pricing">View Pricing</a>`}
          </pre>
          <p className="text-xs text-[var(--text-secondary)]">
            Every crawler immediately receives titles, headings, copy, and internal links on first fetch.
          </p>
        </div>

        <div className="p-4 rounded-xl border border-amber-500/30 bg-amber-500/5 space-y-2.5">
          <div className="text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
            Website B: Client-Rendered Shell
          </div>
          <pre className="p-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-[11px] font-mono text-[var(--text-secondary)] overflow-x-auto leading-relaxed">
{`<title>App</title>
<body>
  <div id="root"></div>
  <script src="/bundle.js"></script>
</body>`}
          </pre>
          <p className="text-xs text-[var(--text-secondary)]">
            Crawlers that do not execute JavaScript see an empty container until rendering runs.
          </p>
        </div>
      </div>
      <figcaption className="text-xs text-[var(--text-muted)]">
        Both pages can appear identical to human visitors in Chrome, while delivering very different initial HTML to crawlers.
      </figcaption>
    </figure>
  );
}

export function JsRenderingPipelineDiagram() {
  const stages = [
    {
      step: 'Stage 1',
      title: 'Crawling',
      desc: 'Googlebot fetches the URL and downloads initial HTML, scripts, and stylesheets.',
    },
    {
      step: 'Stage 2',
      title: 'Rendering',
      desc: 'A separate headless browser queue executes JavaScript to build the rendered DOM.',
    },
    {
      step: 'Stage 3',
      title: 'Indexing',
      desc: 'Extracted headings, text, canonicals, and links are evaluated for search indexing.',
    },
  ];

  return (
    <figure className="my-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
      <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
        How Search Engines Process JavaScript Pages
      </div>
      <div className="grid sm:grid-cols-3 gap-3">
        {stages.map((s) => (
          <div
            key={s.step}
            className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] space-y-1.5"
          >
            <div className="text-[11px] font-mono font-semibold text-sky-500">{s.step}</div>
            <div className="text-sm font-semibold text-[var(--text-primary)]">{s.title}</div>
            <p className="text-xs text-[var(--text-secondary)]">{s.desc}</p>
          </div>
        ))}
      </div>
      <figcaption className="text-xs text-[var(--text-muted)]">
        Because rendering runs as a separate stage, pages that depend on client-side execution can face delays or incomplete parsing on non-rendering bots.
      </figcaption>
    </figure>
  );
}

export function EntityGraphSchemaDiagram() {
  return (
    <figure className="my-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
      <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
        Connected JSON-LD Entity Graph (@id Relationships)
      </div>
      <div className="grid md:grid-cols-3 gap-3 items-stretch">
        <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/5 space-y-1.5">
          <div className="text-[11px] font-mono font-semibold text-emerald-500">Organization</div>
          <div className="text-sm font-semibold text-[var(--text-primary)]">Affynk (#organization)</div>
          <p className="text-xs text-[var(--text-secondary)]">
            Canonical company name, official URL, verified logo, and <code className="text-[11px]">sameAs</code> profiles.
          </p>
        </div>
        <div className="p-4 rounded-xl border border-sky-500/30 bg-sky-500/5 space-y-1.5">
          <div className="text-[11px] font-mono font-semibold text-sky-500">WebSite &amp; Product</div>
          <div className="text-sm font-semibold text-[var(--text-primary)]">OverlaySEO (#website)</div>
          <p className="text-xs text-[var(--text-secondary)]">
            Links to <code className="text-[11px]">publisher: #organization</code> and describes <code className="text-[11px]">SoftwareApplication</code>.
          </p>
        </div>
        <div className="p-4 rounded-xl border border-violet-500/30 bg-violet-500/5 space-y-1.5">
          <div className="text-[11px] font-mono font-semibold text-violet-500">Article &amp; BreadcrumbList</div>
          <div className="text-sm font-semibold text-[var(--text-primary)]">Editorial Guide</div>
          <p className="text-xs text-[var(--text-secondary)]">
            Connects <code className="text-[11px]">author</code>, <code className="text-[11px]">publisher</code>, and <code className="text-[11px]">mainEntityOfPage</code> back to the site graph.
          </p>
        </div>
      </div>
      <figcaption className="text-xs text-[var(--text-muted)]">
        Reusing stable @id references connects your organization, software product, and articles into one consistent machine-readable graph.
      </figcaption>
    </figure>
  );
}

export function LcpRenderingDiagram() {
  const phases = [
    { label: 'TTFB', target: 'Server Response', desc: 'Initial HTML byte arrives quickly via CDN or edge cache.' },
    { label: 'Resource Load', target: 'Hero Asset', desc: 'Preloaded hero image/font downloads without render-blocking CSS.' },
    { label: 'Render Paint', target: 'LCP <= 2.5s', desc: 'Largest above-the-fold heading or hero visual paints immediately.' },
  ];

  return (
    <figure className="my-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
      <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
        LCP Loading Timeline: Above-the-Fold Critical Path
      </div>
      <div className="grid sm:grid-cols-3 gap-3">
        {phases.map((p) => (
          <div key={p.label} className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/5 space-y-1.5">
            <div className="text-[11px] font-mono font-semibold text-emerald-500">{p.label}</div>
            <div className="text-sm font-semibold text-[var(--text-primary)]">{p.target}</div>
            <p className="text-xs text-[var(--text-secondary)]">{p.desc}</p>
          </div>
        ))}
      </div>
      <figcaption className="text-xs text-[var(--text-muted)]">
        Optimizing TTFB, eliminating render-blocking scripts, and prioritizing hero media keeps LCP within 2.5 seconds.
      </figcaption>
    </figure>
  );
}

export function InpEventLoopDiagram() {
  const steps = [
    { phase: 'Input Delay', desc: 'Waiting for any long main-thread JS task to finish before handler runs.' },
    { phase: 'Processing', desc: 'Executing click/input event callbacks and state updates.' },
    { phase: 'Presentation', desc: 'Browser layout, paint, and next visual frame rendered (<= 200ms).' },
  ];

  return (
    <figure className="my-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
      <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
        INP Breakdown: Click to Next Visual Frame
      </div>
      <div className="grid sm:grid-cols-3 gap-3">
        {steps.map((s) => (
          <div key={s.phase} className="p-4 rounded-xl border border-sky-500/30 bg-sky-500/5 space-y-1.5">
            <div className="text-sm font-semibold text-[var(--text-primary)]">{s.phase}</div>
            <p className="text-xs text-[var(--text-secondary)]">{s.desc}</p>
          </div>
        ))}
      </div>
      <figcaption className="text-xs text-[var(--text-muted)]">
        Breaking up long JavaScript tasks and keeping event handlers lightweight prevents input lag across the session.
      </figcaption>
    </figure>
  );
}

export function ClsLayoutShiftDiagram() {
  return (
    <figure className="my-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
      <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
        CLS Visual Stability: Unreserved Space vs Reserved Dimensions
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <div className="p-4 rounded-xl border border-rose-500/30 bg-rose-500/5 space-y-2">
          <div className="text-xs font-semibold uppercase tracking-wider text-rose-500">
            Without Reserved Space (Layout Shift)
          </div>
          <div className="p-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] space-y-2 text-xs text-[var(--text-secondary)]">
            <div className="px-2.5 py-1.5 rounded bg-rose-500/15 border border-rose-500/30 text-rose-600 dark:text-rose-400">
              Late-loading banner injects at top
            </div>
            <div className="px-2.5 py-1.5 rounded bg-[var(--bg-surface)] border border-[var(--border-hairline)]">
              Primary CTA button pushed down mid-click
            </div>
          </div>
        </div>
        <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/5 space-y-2">
          <div className="text-xs font-semibold uppercase tracking-wider text-emerald-500">
            With Reserved Dimensions (CLS &le; 0.1)
          </div>
          <div className="p-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] space-y-2 text-xs text-[var(--text-secondary)]">
            <div className="px-2.5 py-1.5 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400">
              Fixed aspect-ratio container / skeleton
            </div>
            <div className="px-2.5 py-1.5 rounded bg-[var(--bg-surface)] border border-[var(--border-hairline)]">
              Primary CTA button stays anchored in place
            </div>
          </div>
        </div>
      </div>
      <figcaption className="text-xs text-[var(--text-muted)]">
        Setting explicit width/height attributes, aspect-ratio boxes, and skeleton loaders prevents unexpected layout jumps.
      </figcaption>
    </figure>
  );
}

export function CrawlIndexRankDiagram() {
  const stages = [
    {
      num: '01',
      title: 'Crawling',
      desc: 'Google discovers a URL via sitemaps or internal links and fetches its response.',
      color: 'text-sky-500 border-sky-500/30 bg-sky-500/5',
    },
    {
      num: '02',
      title: 'Indexing',
      desc: 'Google renders the page, checks noindex/canonicals/quality, and decides whether to store it.',
      color: 'text-amber-500 border-amber-500/30 bg-amber-500/5',
    },
    {
      num: '03',
      title: 'Ranking',
      desc: 'Indexed pages are evaluated for relevance and usefulness across search queries.',
      color: 'text-emerald-500 border-emerald-500/30 bg-emerald-500/5',
    },
  ];

  return (
    <figure className="my-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
      <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
        Three Separate Stages: Crawling, Indexing &amp; Ranking
      </div>
      <div className="grid sm:grid-cols-3 gap-3">
        {stages.map((s) => (
          <div key={s.num} className={`p-4 rounded-xl border space-y-1.5 ${s.color}`}>
            <div className="text-[11px] font-mono font-semibold">{s.num}</div>
            <div className="text-sm font-semibold text-[var(--text-primary)]">{s.title}</div>
            <p className="text-xs text-[var(--text-secondary)]">{s.desc}</p>
          </div>
        ))}
      </div>
      <figcaption className="text-xs text-[var(--text-muted)]">
        A URL can be crawled without being indexed, and indexed without ranking prominently.
      </figcaption>
    </figure>
  );
}

export function CannibalizationConsolidationDiagram() {
  return (
    <figure className="my-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
      <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
        Competing Pages vs Consolidated Primary Resource
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <div className="p-4 rounded-xl border border-rose-500/30 bg-rose-500/5 space-y-2">
          <div className="text-xs font-semibold uppercase tracking-wider text-rose-500">
            Before: Overlapping Search Intent
          </div>
          <ul className="space-y-1.5 text-xs text-[var(--text-secondary)]">
            <li className="px-2.5 py-1.5 rounded bg-[var(--bg-canvas)] border border-[var(--border-hairline)]">
              /blog/best-seo-tools-small-business
            </li>
            <li className="px-2.5 py-1.5 rounded bg-[var(--bg-canvas)] border border-[var(--border-hairline)]">
              /blog/top-seo-tools-startups
            </li>
            <li className="px-2.5 py-1.5 rounded bg-[var(--bg-canvas)] border border-[var(--border-hairline)]">
              /blog/best-seo-software-growing-teams
            </li>
          </ul>
          <p className="text-[11px] text-[var(--text-muted)]">
            Links, impressions, and internal anchors split across three nearly identical guides.
          </p>
        </div>
        <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/5 space-y-2">
          <div className="text-xs font-semibold uppercase tracking-wider text-emerald-500">
            After: Distinct Intent Mapping
          </div>
          <ul className="space-y-1.5 text-xs text-[var(--text-secondary)]">
            <li className="px-2.5 py-1.5 rounded bg-[var(--bg-canvas)] border border-emerald-500/30">
              <strong className="text-[var(--text-primary)]">Informational:</strong> /blog/what-is-seo
            </li>
            <li className="px-2.5 py-1.5 rounded bg-[var(--bg-canvas)] border border-emerald-500/30">
              <strong className="text-[var(--text-primary)]">Commercial:</strong> /blog/best-seo-tools (consolidated)
            </li>
            <li className="px-2.5 py-1.5 rounded bg-[var(--bg-canvas)] border border-emerald-500/30">
              <strong className="text-[var(--text-primary)]">Transactional:</strong> /dashboard/tool
            </li>
          </ul>
          <p className="text-[11px] text-[var(--text-muted)]">
            Each URL owns one clear intent, with retired duplicates 301-redirected to the primary resource.
          </p>
        </div>
      </div>
      <figcaption className="text-xs text-[var(--text-muted)]">
        Consolidating overlapping posts and separating informational, commercial, and transactional intents eliminates internal competition.
      </figcaption>
    </figure>
  );
}

export function TopicClusterDiagram() {
  const spokes = [
    'JavaScript SEO',
    'Core Web Vitals',
    'Google Indexing',
    'Schema Markup',
    'XML Sitemaps',
    'Robots.txt',
    'Canonical Tags',
    'Internal Linking',
  ];

  return (
    <figure className="my-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
      <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
        Topic Cluster Architecture: Pillar Page + Supporting Subtopics
      </div>
      <div className="p-4 rounded-xl border border-sky-500/35 bg-sky-500/5 text-center space-y-1">
        <div className="text-[11px] font-mono font-semibold uppercase tracking-wider text-sky-500">
          Pillar Page
        </div>
        <div className="text-base font-semibold text-[var(--text-primary)]">
          The Complete Guide to Technical SEO
        </div>
        <p className="text-xs text-[var(--text-secondary)]">
          Introduces the broad topic and links out to each deep-dive cluster article below.
        </p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {spokes.map((s) => (
          <div
            key={s}
            className="p-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-xs font-medium text-[var(--text-secondary)] text-center"
          >
            {s}
          </div>
        ))}
      </div>
      <figcaption className="text-xs text-[var(--text-muted)]">
        Supporting articles explore subtopics in depth and link back to the pillar page with descriptive anchor text.
      </figcaption>
    </figure>
  );
}

export function ThreePillarClusterDiagram() {
  const clusters = [
    {
      name: 'Cluster 1: Technical SEO',
      accent: 'border-emerald-500/30 bg-emerald-500/5',
      titleColor: 'text-emerald-500',
      items: ['JavaScript SEO', 'Core Web Vitals', 'Google Indexing', 'Schema Markup', 'Canonicals & Sitemaps'],
    },
    {
      name: 'Cluster 2: Answer Engine (AEO)',
      accent: 'border-sky-500/30 bg-sky-500/5',
      titleColor: 'text-sky-500',
      items: ['Direct Answer Structure', 'Question Headings', 'FAQ Architecture', 'Entity Consistency', 'Search Intent Clarity'],
    },
    {
      name: 'Cluster 3: Generative Engine (GEO)',
      accent: 'border-violet-500/30 bg-violet-500/5',
      titleColor: 'text-violet-500',
      items: ['AI Search Discovery', 'AI Crawler Access', 'Brand & Entity Signals', 'Evidence & Citations', 'AI Visibility Tracking'],
    },
  ];

  return (
    <figure className="my-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
      <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
        OverlaySEO Three-Pillar Knowledge Library (SEO + AEO + GEO)
      </div>
      <div className="grid md:grid-cols-3 gap-4">
        {clusters.map((c) => (
          <div key={c.name} className={`p-4 rounded-xl border space-y-2.5 ${c.accent}`}>
            <div className={`text-xs font-semibold uppercase tracking-wider ${c.titleColor}`}>
              {c.name}
            </div>
            <ul className="space-y-1.5 text-xs text-[var(--text-secondary)]">
              {c.items.map((item) => (
                <li key={item} className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0 opacity-80" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <figcaption className="text-xs text-[var(--text-muted)]">
        Three interconnected clusters cover technical foundations, direct-answer formatting, and generative AI discovery together.
      </figcaption>
    </figure>
  );
}

export function RobotsVsSitemapDiagram() {
  return (
    <figure className="my-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
      <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
        How Robots.txt and XML Sitemap Work Together
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <div className="p-4 rounded-xl border border-amber-500/30 bg-amber-500/5 space-y-2">
          <div className="text-xs font-mono font-semibold text-amber-500">/robots.txt</div>
          <div className="text-sm font-semibold text-[var(--text-primary)]">Crawling Rules</div>
          <p className="text-xs text-[var(--text-secondary)]">
            Tells compliant bots which directories to avoid (such as <code className="text-[11px]">/admin/</code> or <code className="text-[11px]">/account/</code>) and points to your sitemap.
          </p>
        </div>
        <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/5 space-y-2">
          <div className="text-xs font-mono font-semibold text-emerald-500">/sitemap.xml</div>
          <div className="text-sm font-semibold text-[var(--text-primary)]">URL Discovery Index</div>
          <p className="text-xs text-[var(--text-secondary)]">
            Lists canonical, indexable URLs (homepage, product pages, blog articles) with optional <code className="text-[11px]">lastmod</code> dates.
          </p>
        </div>
      </div>
      <figcaption className="text-xs text-[var(--text-muted)]">
        Robots.txt manages where crawlers should avoid going; your XML sitemap highlights which important URLs you want discovered.
      </figcaption>
    </figure>
  );
}

export function BrokenLinkRepairDiagram() {
  return (
    <figure className="my-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
      <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
        Repairing Broken Internal Links: Direct Update vs Redirect
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <div className="p-4 rounded-xl border border-rose-500/30 bg-rose-500/5 space-y-2">
          <div className="text-xs font-semibold uppercase tracking-wider text-rose-500">
            Broken Path (HTTP 404)
          </div>
          <div className="p-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-xs font-mono text-[var(--text-secondary)]">
            &lt;a href=&quot;/blog/old-seo-guide&quot;&gt; → 404 Not Found
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            Visitors hit a dead end and crawlers lose the link path to your updated page.
          </p>
        </div>
        <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/5 space-y-2">
          <div className="text-xs font-semibold uppercase tracking-wider text-emerald-500">
            Clean Fix (Direct href + 301 Backup)
          </div>
          <div className="p-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-xs font-mono text-[var(--text-secondary)]">
            &lt;a href=&quot;/blog/seo-guide&quot;&gt; → 200 OK
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            Update internal links directly to the final URL and add a 301 redirect for external bookmarks.
          </p>
        </div>
      </div>
      <figcaption className="text-xs text-[var(--text-muted)]">
        Updating source href attributes directly avoids unnecessary redirect hops while 301 redirects preserve external links.
      </figcaption>
    </figure>
  );
}

export function CanonicalSignalDiagram() {
  const variants = [
    '/products/laptop?color=black',
    '/products/laptop?utm_campaign=sale',
    '/products/laptop?sort=popular',
  ];

  return (
    <figure className="my-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
      <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
        How rel=&quot;canonical&quot; Consolidates Duplicate URL Variations
      </div>
      <div className="grid md:grid-cols-2 gap-4 items-center">
        <div className="space-y-2">
          {variants.map((v) => (
            <div
              key={v}
              className="p-3 rounded-xl border border-sky-500/30 bg-sky-500/5 text-xs font-mono text-[var(--text-secondary)]"
            >
              {v}
            </div>
          ))}
        </div>
        <div className="p-4 rounded-xl border border-emerald-500/40 bg-emerald-500/5 space-y-1.5">
          <div className="text-[11px] font-mono font-semibold text-emerald-500">
            Preferred Canonical URL
          </div>
          <div className="text-sm font-mono font-semibold text-[var(--text-primary)]">
            https://example.com/products/laptop
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            Each alternate URL points its <code className="text-[11px]">rel=&quot;canonical&quot;</code> here, and the primary URL includes a self-referencing canonical.
          </p>
        </div>
      </div>
      <figcaption className="text-xs text-[var(--text-muted)]">
        Canonical tags consolidate duplicate parameter signals toward one clean URL while keeping filtered views accessible to shoppers.
      </figcaption>
    </figure>
  );
}

export function ImageFormatPipelineDiagram() {
  const layers = [
    {
      format: 'AVIF',
      badge: 'Smallest payload',
      desc: 'Served first via <source type="image/avif"> for modern browsers.',
      accent: 'border-emerald-500/30 bg-emerald-500/5 text-emerald-500',
    },
    {
      format: 'WebP',
      badge: 'Broad modern support',
      desc: 'Fallback via <source type="image/webp"> when AVIF is unsupported.',
      accent: 'border-sky-500/30 bg-sky-500/5 text-sky-500',
    },
    {
      format: 'JPEG / PNG',
      badge: 'Universal fallback',
      desc: 'Base <img> with descriptive alt text and explicit width/height.',
      accent: 'border-violet-500/30 bg-violet-500/5 text-violet-500',
    },
  ];

  return (
    <figure className="my-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
      <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
        Progressive &lt;picture&gt; Format Delivery
      </div>
      <div className="grid sm:grid-cols-3 gap-3">
        {layers.map((l) => (
          <div key={l.format} className={`p-4 rounded-xl border space-y-1.5 ${l.accent}`}>
            <div className="text-[11px] font-mono font-semibold">{l.badge}</div>
            <div className="text-sm font-semibold text-[var(--text-primary)]">{l.format}</div>
            <p className="text-xs text-[var(--text-secondary)]">{l.desc}</p>
          </div>
        ))}
      </div>
      <figcaption className="text-xs text-[var(--text-muted)]">
        Combining &lt;picture&gt; fallbacks with responsive srcset sizes balances visual quality, speed, and browser compatibility.
      </figcaption>
    </figure>
  );
}

export function MigrationPipelineDiagram() {
  const phases = [
    {
      step: 'Phase 1',
      title: 'SEO Baseline',
      desc: 'Export URLs, Search Console clicks/impressions, and existing metadata.',
      accent: 'border-amber-500/30 bg-amber-500/5 text-amber-500',
    },
    {
      step: 'Phase 2',
      title: 'URL Mapping & 301s',
      desc: 'Map every moved URL 1-to-1 to its relevant destination without chains.',
      accent: 'border-sky-500/30 bg-sky-500/5 text-sky-500',
    },
    {
      step: 'Phase 3',
      title: 'Technical QA',
      desc: 'Verify production canonicals, noindex tags, robots.txt, and XML sitemap.',
      accent: 'border-violet-500/30 bg-violet-500/5 text-violet-500',
    },
    {
      step: 'Phase 4',
      title: 'Post-Launch GSC',
      desc: 'Submit updated sitemap and monitor 404s, redirects, and indexing.',
      accent: 'border-emerald-500/30 bg-emerald-500/5 text-emerald-500',
    },
  ];

  return (
    <figure className="my-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
      <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
        Four-Phase Website Migration SEO Workflow
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {phases.map((p) => (
          <div key={p.step} className={`p-4 rounded-xl border space-y-1.5 ${p.accent}`}>
            <div className="text-[11px] font-mono font-semibold">{p.step}</div>
            <div className="text-sm font-semibold text-[var(--text-primary)]">{p.title}</div>
            <p className="text-xs text-[var(--text-secondary)]">{p.desc}</p>
          </div>
        ))}
      </div>
      <figcaption className="text-xs text-[var(--text-muted)]">
        Treating website migration as both a development and SEO project prevents avoidable traffic drops after launch.
      </figcaption>
    </figure>
  );
}

export function PaginationFlowDiagram() {
  const pages = [
    {
      page: 'Page 1',
      url: '/shoes?page=1',
      items: '20 items',
      canonical: 'Canonical: /shoes?page=1',
      accent: 'border-emerald-500/30 bg-emerald-500/5 text-emerald-500',
    },
    {
      page: 'Page 2',
      url: '/shoes?page=2',
      items: '20 items',
      canonical: 'Canonical: /shoes?page=2',
      accent: 'border-sky-500/30 bg-sky-500/5 text-sky-500',
    },
    {
      page: 'Page 3',
      url: '/shoes?page=3',
      items: '20 items',
      canonical: 'Canonical: /shoes?page=3',
      accent: 'border-violet-500/30 bg-violet-500/5 text-violet-500',
    },
  ];

  return (
    <figure className="my-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
      <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
        Crawlable Category Pagination Tree (/shoes)
      </div>
      <div className="grid sm:grid-cols-3 gap-3">
        {pages.map((p) => (
          <div key={p.page} className={`p-4 rounded-xl border space-y-1.5 ${p.accent}`}>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono font-semibold">{p.page}</span>
              <span className="text-[11px] font-mono text-[var(--text-muted)]">{p.items}</span>
            </div>
            <div className="text-sm font-mono font-semibold text-[var(--text-primary)]">{p.url}</div>
            <p className="text-xs font-mono text-[var(--text-secondary)]">{p.canonical}</p>
          </div>
        ))}
      </div>
      <figcaption className="text-xs text-[var(--text-muted)]">
        Each paginated page exposes crawlable &lt;a href&gt; links and a self-referencing canonical tag when displaying distinct products or articles.
      </figcaption>
    </figure>
  );
}

export function HreflangReciprocalDiagram() {
  const nodes = [
    {
      code: 'en-in',
      url: '/in/',
      target: 'English in India',
      accent: 'border-emerald-500/30 bg-emerald-500/5 text-emerald-500',
    },
    {
      code: 'en-us',
      url: '/us/',
      target: 'English in US',
      accent: 'border-sky-500/30 bg-sky-500/5 text-sky-500',
    },
    {
      code: 'en-gb',
      url: '/uk/',
      target: 'English in UK',
      accent: 'border-violet-500/30 bg-violet-500/5 text-violet-500',
    },
    {
      code: 'de-de',
      url: '/de/',
      target: 'German in Germany',
      accent: 'border-amber-500/30 bg-amber-500/5 text-amber-500',
    },
  ];

  return (
    <figure className="my-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
      <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
        Reciprocal Hreflang Cluster (Self + Bidirectional Alternates)
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {nodes.map((n) => (
          <div key={n.code} className={`p-4 rounded-xl border space-y-1.5 ${n.accent}`}>
            <div className="text-[11px] font-mono font-semibold">{n.code}</div>
            <div className="text-sm font-mono font-semibold text-[var(--text-primary)]">{n.url}</div>
            <p className="text-xs text-[var(--text-secondary)]">{n.target}</p>
          </div>
        ))}
      </div>
      <figcaption className="text-xs text-[var(--text-muted)]">
        Every page in the cluster must list itself and every other regional alternate, plus an optional x-default fallback.
      </figcaption>
    </figure>
  );
}

export function CrawlBudgetDiagram() {
  const pillars = [
    {
      title: 'Crawl Capacity Limit',
      desc: 'How much Googlebot can crawl without overwhelming server response times or triggering 5xx errors.',
      accent: 'border-sky-500/30 bg-sky-500/5 text-sky-500',
    },
    {
      title: 'Crawl Demand',
      desc: 'How much Google wants to crawl based on popularity, freshness, URL importance, and update frequency.',
      accent: 'border-emerald-500/30 bg-emerald-500/5 text-emerald-500',
    },
    {
      title: 'Waste Control',
      desc: 'Prune endless filter combinations, tracking parameters, redirect chains, and broken internal links.',
      accent: 'border-amber-500/30 bg-amber-500/5 text-amber-500',
    },
  ];

  return (
    <figure className="my-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
      <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
        How Google Determines Crawl Budget
      </div>
      <div className="grid sm:grid-cols-3 gap-3">
        {pillars.map((p) => (
          <div key={p.title} className={`p-4 rounded-xl border space-y-1.5 ${p.accent}`}>
            <div className="text-sm font-semibold text-[var(--text-primary)]">{p.title}</div>
            <p className="text-xs text-[var(--text-secondary)]">{p.desc}</p>
          </div>
        ))}
      </div>
      <figcaption className="text-xs text-[var(--text-muted)]">
        Crawl capacity and crawl demand work together to shape how frequently Googlebot explores large websites.
      </figcaption>
    </figure>
  );
}

export function PdfSeoAnatomyDiagram() {
  const layers = [
    {
      title: '1. Filename & Metadata',
      desc: 'Hyphenated URL slug plus clean Title, Author, Subject, and Keywords properties.',
      accent: 'border-emerald-500/30 bg-emerald-500/5 text-emerald-500',
    },
    {
      title: '2. Selectable Text & Tags',
      desc: 'Real text (or verified OCR), semantic heading styles, alt text, and working links.',
      accent: 'border-sky-500/30 bg-sky-500/5 text-sky-500',
    },
    {
      title: '3. HTML Hub & HTTP Headers',
      desc: 'Linked from a dedicated HTML resource page with HTTP Link rel="canonical" if needed.',
      accent: 'border-violet-500/30 bg-violet-500/5 text-violet-500',
    },
  ];

  return (
    <figure className="my-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
      <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
        Three Layers of Discoverable PDF SEO
      </div>
      <div className="grid sm:grid-cols-3 gap-3">
        {layers.map((l) => (
          <div key={l.title} className={`p-4 rounded-xl border space-y-1.5 ${l.accent}`}>
            <div className="text-sm font-semibold text-[var(--text-primary)]">{l.title}</div>
            <p className="text-xs text-[var(--text-secondary)]">{l.desc}</p>
          </div>
        ))}
      </div>
      <figcaption className="text-xs text-[var(--text-muted)]">
        Combining clean file metadata, searchable tagged text, and an HTML landing page gives PDFs the clearest path into search results.
      </figcaption>
    </figure>
  );
}

export function OrphanPageGraphDiagram() {
  const connected = ['Homepage', 'Services', 'About', 'Blog', 'Article A', 'Contact'];

  return (
    <figure className="my-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
      <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
        Connected Navigation vs. Orphan Page
      </div>
      <div className="grid lg:grid-cols-3 gap-4 items-stretch">
        <div className="lg:col-span-2 p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/5 space-y-2.5">
          <div className="text-xs font-semibold text-emerald-500">Connected Internal Links</div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
            {connected.map((node, idx) => (
              <React.Fragment key={node}>
                <span className="px-2.5 py-1 rounded-md border border-emerald-500/30 bg-[var(--bg-canvas)] text-[var(--text-primary)]">
                  {node}
                </span>
                {idx < connected.length - 1 && <span className="text-emerald-500">&rarr;</span>}
              </React.Fragment>
            ))}
          </div>
        </div>
        <div className="p-4 rounded-xl border border-amber-500/35 bg-amber-500/5 space-y-1.5 flex flex-col justify-center">
          <div className="text-xs font-semibold text-amber-500">Orphan Page</div>
          <div className="text-sm font-mono font-semibold text-[var(--text-primary)]">Article B</div>
          <p className="text-xs text-[var(--text-secondary)]">No incoming internal links from other pages on the site.</p>
        </div>
      </div>
      <figcaption className="text-xs text-[var(--text-muted)]">
        Article B can still load directly or appear in a sitemap, but without internal links visitors and crawlers lack an internal path to reach it.
      </figcaption>
    </figure>
  );
}

export function HttpStatusMatrixDiagram() {
  const groups = [
    {
      code: '200 OK',
      meaning: 'Successful response',
      guidance: 'Expected for indexable pages with full content (avoid soft 404s).',
      accent: 'border-emerald-500/30 bg-emerald-500/5 text-emerald-500',
    },
    {
      code: '301 / 302',
      meaning: 'Permanent / Temporary',
      guidance: 'Match permanence to reality; avoid redirect chains and loops.',
      accent: 'border-sky-500/30 bg-sky-500/5 text-sky-500',
    },
    {
      code: '404 / 410',
      meaning: 'Not Found / Gone',
      guidance: 'Appropriate when removed without a replacement; avoid blanket homepage 301s.',
      accent: 'border-amber-500/30 bg-amber-500/5 text-amber-500',
    },
    {
      code: '500 / 503',
      meaning: 'Server Error / Unavailable',
      guidance: 'Fix persistent 500s fast; use 503 with Retry-After for planned maintenance.',
      accent: 'border-rose-500/30 bg-rose-500/5 text-rose-500',
    },
  ];

  return (
    <figure className="my-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
      <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
        SEO Impact of Core HTTP Status Code Families
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {groups.map((g) => (
          <div key={g.code} className={`p-4 rounded-xl border space-y-1.5 ${g.accent}`}>
            <div className="text-sm font-mono font-bold">{g.code}</div>
            <div className="text-xs font-semibold text-[var(--text-primary)]">{g.meaning}</div>
            <p className="text-xs text-[var(--text-secondary)]">{g.guidance}</p>
          </div>
        ))}
      </div>
      <figcaption className="text-xs text-[var(--text-muted)]">
        Every URL should return the HTTP status code that accurately reflects its current state.
      </figcaption>
    </figure>
  );
}

export function UrlAnatomyDiagram() {
  const parts = [
    { label: 'Protocol + Domain', value: 'https://example.com', accent: 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-primary)]' },
    { label: 'Logical Folder', value: '/blog', accent: 'border-sky-500/30 bg-sky-500/5 text-sky-500' },
    { label: 'Hyphenated Slug', value: '/seo-friendly-url-structure', accent: 'border-emerald-500/30 bg-emerald-500/5 text-emerald-500' },
  ];

  return (
    <figure className="my-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
      <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
        Clean, Readable URL Breakdown
      </div>
      <div className="grid sm:grid-cols-3 gap-3">
        {parts.map((p) => (
          <div key={p.label} className={`p-4 rounded-xl border space-y-1 ${p.accent}`}>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">{p.label}</div>
            <div className="text-sm font-mono font-semibold break-all">{p.value}</div>
          </div>
        ))}
      </div>
      <figcaption className="text-xs text-[var(--text-muted)]">
        Lowercase, hyphen-separated words in a shallow folder structure keep URLs easy to read, share, and maintain.
      </figcaption>
    </figure>
  );
}

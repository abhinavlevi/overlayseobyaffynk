'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight, Check, ChevronRight, Globe, Lock, Menu, Minus, Plus,
  Search, Sparkles, X, Monitor, MessageSquare, Activity, FileText,
  Gauge, GitBranch, Layers, Code2, Eye
} from 'lucide-react';
import { AffynkLogo } from '@/components/AffynkLogo';
import { ThemeToggle } from '@/components/ThemeToggle';

// ─── Data ─────────────────────────────────────────────────────────────────────
const NAV_ITEMS = [
  { label: 'Product', href: '#product' },
  { label: 'Foundation', href: '#foundation' },
  { label: 'Engines', href: '#engines' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'Contact', href: '#demo' },
];

const DEMO_NODES = [
  {
    id: 'hero',
    selector: '#hero-h1',
    tag: '<h1>',
    label: 'Hero Headline',
    beforeScore: 51,
    afterScore: 94,
    trad: 94,
    aeo: 88,
    geo: 92,
    original: 'We build revolutionary and seamless cloud platforms for modern companies.',
    rewritten: 'Enterprise cloud infrastructure built to scale multi-region AWS & GCP deployments with zero downtime.',
    reason: 'Replaced vague adjectives with concrete infrastructure entities.',
  },
  {
    id: 'feature',
    selector: '#feature-p',
    tag: '<p>',
    label: 'Integration Copy',
    beforeScore: 36,
    afterScore: 89,
    trad: 91,
    aeo: 86,
    geo: 90,
    original: 'Our software easily integrates with almost everything in your toolkit.',
    rewritten: 'Bi-directional REST & GraphQL connectors for HubSpot, Jira, Snowflake, and Datadog.',
    reason: 'Added explicit entity names required by ChatGPT & Perplexity retrieval.',
  },
  {
    id: 'pricing',
    selector: '#pricing-p',
    tag: '<p>',
    label: 'Social Proof',
    beforeScore: 22,
    afterScore: 91,
    trad: 89,
    aeo: 90,
    geo: 94,
    original: 'Trusted by lots of people everywhere. Contact sales for a competitive quote.',
    rewritten: 'Running 14,000+ production Kubernetes clusters with 99.99% uptime SLA and SOC 2 Type II.',
    reason: 'Grounded claims with verifiable metrics that LLMs quote verbatim.',
  },
];

const FOUNDATION_STEPS = [
  {
    id: 'crawl',
    label: 'Crawl',
    icon: <Eye className="w-3.5 h-3.5 text-[#8a8f98]" />,
    detail: 'Headless DOM rendering across desktop & mobile viewports.',
  },
  {
    id: 'score',
    label: 'Score',
    icon: <Gauge className="w-3.5 h-3.5 text-[#8a8f98]" />,
    detail: 'Node-level grading across Google SERP, AEO & GEO.',
  },
  {
    id: 'rewrite',
    label: 'Rewrite',
    icon: <Sparkles className="w-3.5 h-3.5 text-[#8a8f98]" />,
    detail: 'Entity-dense copy variants calibrated to brand tone.',
  },
  {
    id: 'deploy',
    label: 'Deploy',
    icon: <GitBranch className="w-3.5 h-3.5 text-[#8a8f98]" />,
    detail: 'Live DOM patches & exportable diffs with 1-click rollback.',
  },
];

const PRICING_TIERS = [
  {
    name: 'Starter',
    monthly: 149,
    annual: 119,
    desc: 'For lean growth teams auditing core marketing pages.',
    cta: 'Get started',
    href: '/tool',
    featured: false,
    features: [
      'Up to 25 monitored URLs',
      'Traditional, AEO & GEO scoring',
      'Live Surf & Audit visual inspector',
      'SERP & AI citation emulator',
      'Markdown & JSON diff export',
    ],
  },
  {
    name: 'Growth',
    monthly: 490,
    annual: 390,
    desc: 'For scaling teams automating multi-engine visibility.',
    cta: 'Request a demo',
    href: '#demo',
    featured: true,
    features: [
      'Up to 500 monitored URLs',
      'Autonomous weekly crawl & drift alerts',
      'Tone-matched AI rewrite variants',
      'Live iframe DOM patching & rollback',
      'Multi-device viewport QA (Desktop/Mobile)',
    ],
  },
  {
    name: 'Enterprise',
    monthly: null,
    annual: null,
    desc: 'Custom guardrails, SLAs, and private cloud deployment.',
    cta: 'Contact sales',
    href: '#demo',
    featured: false,
    features: [
      'Unlimited domains & locales',
      'SOC 2 Type II & custom SSO/SAML',
      'Dedicated AEO/GEO strategist',
      'Custom LLM citation benchmarking',
      '99.99% uptime SLA & API access',
    ],
  },
];

const FAQS = [
  {
    q: 'How is Affynk different from Ahrefs or Semrush?',
    a: 'Legacy suites focus on backlink graphs and keyword spreadsheets for blue-link SERPs. Affynk inspects your live rendered DOM element-by-element and optimizes copy for both Google Search and AI answer engines like ChatGPT Search, Perplexity, and Google SGE.',
  },
  {
    q: 'Do we need engineering sprints to ship rewrites?',
    a: 'No. You can preview edits visually in OverlaySEO, export clean JSON/Markdown payloads for your CMS, or deploy approved DOM patches directly with full version history and one-click rollback.',
  },
  {
    q: 'Can I test any live website right now?',
    a: 'Yes. Open OverlaySEO Studio (/tool), enter any URL, and run a live Traditional, AEO, and GEO scan. You can switch between Surf Mode (normal browsing across pages and viewports) and Audit Mode (live element inspection and DOM patching).',
  },
  {
    q: 'How is our site data handled?',
    a: 'All scans run in isolated sandboxes. We never use proprietary customer copy to train external foundation models, and enterprise workspaces support SOC 2 Type II controls and SSO.',
  },
];

// ─── Linear-Style Product Showcase ────────────────────────────────────────────
function ProductShowcase() {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [applied, setApplied] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useState<'overview' | 'signals' | 'issues'>('overview');

  const node = DEMO_NODES[selectedIdx];
  const isApplied = !!applied[node.id];

  return (
    <div className="relative rounded-xl border border-white/[0.08] bg-[#0e0f11] overflow-hidden shadow-[0_30px_100px_-20px_rgba(0,0,0,0.9)]">
      <div className="grid lg:grid-cols-12 min-h-[440px]">
        {/* Left Workspace Rail (Linear-style) */}
        <div className="hidden lg:flex lg:col-span-3 border-r border-white/[0.07] bg-[#0b0c0e] p-3 flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between px-2 py-1">
              <div className="flex items-center gap-2">
                <AffynkLogo size={16} />
                <span className="text-xs font-medium text-[#f7f8f8]">Affynk</span>
              </div>
              <span className="text-[10px] font-mono text-[#5e646e]">v2.4</span>
            </div>

            <div className="space-y-0.5 text-xs">
              {[
                { label: 'Live Inspector', icon: <Monitor className="w-3.5 h-3.5" />, active: true },
                { label: 'Page Signals', icon: <Activity className="w-3.5 h-3.5" />, active: false },
                { label: 'Bot View', icon: <FileText className="w-3.5 h-3.5" />, active: false },
              ].map((item) => (
                <div
                  key={item.label}
                  className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-md ${
                    item.active ? 'bg-white/[0.06] text-[#f7f8f8]' : 'text-[#8a8f98]'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-white/[0.06] space-y-1">
              <div className="px-2.5 text-[10px] font-medium text-[#5e646e]">Inspectable Nodes</div>
              {DEMO_NODES.map((item, idx) => {
                const itemApplied = !!applied[item.id];
                const score = itemApplied ? item.afterScore : item.beforeScore;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedIdx(idx)}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs transition-colors cursor-pointer ${
                      idx === selectedIdx ? 'bg-white/[0.07] text-[#f7f8f8]' : 'text-[#8a8f98] hover:text-[#f7f8f8]'
                    }`}
                  >
                    <span className="truncate font-mono text-[11px]">{item.selector}</span>
                    <span className={`font-mono text-[10px] tabular-nums ${itemApplied ? 'text-emerald-400' : 'text-[#8a8f98]'}`}>
                      {score}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="px-2.5 py-2 rounded-md bg-white/[0.03] border border-white/[0.06] text-[11px] text-[#8a8f98] flex items-center justify-between">
            <span>Autopilot</span>
            <span className="text-emerald-400 font-mono text-[10px]">Active</span>
          </div>
        </div>

        {/* Main Workspace Canvas */}
        <div className="lg:col-span-9 flex flex-col bg-[#0e0f11]">
          {/* Top Breadcrumb + Chrome */}
          <div className="flex items-center justify-between gap-2 px-4 py-2.5 border-b border-white/[0.07]">
            <div className="flex items-center gap-2 text-xs text-[#8a8f98] min-w-0">
              <span className="text-[#5e646e]">Product</span>
              <ChevronRight className="w-3 h-3 text-[#5e646e] shrink-0" />
              <span className="text-[#f7f8f8] font-medium truncate">acme-cloud.io</span>
              <span className="hidden sm:inline-block font-mono text-[10px] text-[#5e646e] ml-1">
                {node.selector}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div className="hidden sm:flex items-center gap-1.5 px-2 py-0.5 rounded border border-white/[0.08] bg-white/[0.03] text-[11px] text-[#8a8f98]">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                Autopilot On
              </div>
              <Link
                href="/tool"
                className="px-2.5 py-1 rounded-md bg-[#f7f8f8] hover:bg-white text-[#08090a] text-[11px] font-semibold transition-colors whitespace-nowrap"
              >
                Open Studio →
              </Link>
            </div>
          </div>

          {/* Sub-tabs */}
          <div className="flex items-center gap-1 px-4 py-2 border-b border-white/[0.06] text-xs">
            {([
              { id: 'overview', label: 'Overview' },
              { id: 'signals', label: 'Signals' },
              { id: 'issues', label: 'Issues' },
            ] as const).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                  activeTab === t.id
                    ? 'bg-white/[0.08] text-[#f7f8f8] font-medium'
                    : 'text-[#8a8f98] hover:text-[#f7f8f8]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Content Area */}
          <div className="p-5 sm:p-7 flex-1 flex flex-col justify-between gap-6">
            {activeTab === 'overview' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-[11px] font-mono text-[#8a8f98]">{node.selector} · {node.tag}</div>
                    <h3 className="text-lg sm:text-xl font-medium text-[#f7f8f8] mt-1">{node.label}</h3>
                  </div>
                  <div className="flex items-center gap-4 tabular-nums">
                    <div>
                      <div className="text-[10px] text-[#5e646e] uppercase tracking-wider">Trad</div>
                      <div className="text-sm font-semibold text-[#f7f8f8]">{isApplied ? node.trad : Math.round(node.beforeScore * 1.1)}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-[#5e646e] uppercase tracking-wider">AEO</div>
                      <div className="text-sm font-semibold text-[#f7f8f8]">{isApplied ? node.aeo : Math.round(node.beforeScore * 0.7)}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-[#5e646e] uppercase tracking-wider">GEO</div>
                      <div className="text-sm font-semibold text-emerald-400">{isApplied ? node.geo : Math.round(node.beforeScore * 0.45)}</div>
                    </div>
                  </div>
                </div>

                {/* Node Selector Pills on Mobile/Tablet */}
                <div className="flex lg:hidden flex-wrap gap-1.5">
                  {DEMO_NODES.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedIdx(idx)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-mono border cursor-pointer ${
                        idx === selectedIdx
                          ? 'bg-white/[0.08] border-white/20 text-[#f7f8f8]'
                          : 'border-white/[0.06] text-[#8a8f98]'
                      }`}
                    >
                      {item.selector}
                    </button>
                  ))}
                </div>

                {/* Live Copy Block */}
                <div className="p-4 rounded-lg border border-white/[0.08] bg-[#08090a] space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-[#8a8f98]">{isApplied ? 'Live Patched Copy' : 'Original DOM Copy'}</span>
                    <span className={`font-mono tabular-nums ${isApplied ? 'text-emerald-400' : 'text-amber-400'}`}>
                      {isApplied ? `${node.afterScore}/100` : `${node.beforeScore}/100`}
                    </span>
                  </div>
                  <p className="text-sm text-[#f7f8f8] leading-relaxed">
                    {isApplied ? node.rewritten : node.original}
                  </p>
                </div>
              </div>
            )}

            {activeTab === 'signals' && (
              <div className="grid sm:grid-cols-3 gap-3 tabular-nums">
                {[
                  { label: 'Traditional SEO', val: isApplied ? node.trad : 54, note: 'Title, H1 & keyword placement' },
                  { label: 'Answer Engine (AEO)', val: isApplied ? node.aeo : 35, note: 'Entity & direct-answer density' },
                  { label: 'Generative (GEO)', val: isApplied ? node.geo : 18, note: 'Citation-ready proof points' },
                ].map((s) => (
                  <div key={s.label} className="p-4 rounded-lg border border-white/[0.08] bg-[#08090a] space-y-1.5">
                    <div className="text-xs text-[#8a8f98]">{s.label}</div>
                    <div className="text-2xl font-semibold text-[#f7f8f8]">{s.val}<span className="text-xs text-[#5e646e]">/100</span></div>
                    <div className="text-[11px] text-[#5e646e]">{s.note}</div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'issues' && (
              <div className="p-4 rounded-lg border border-white/[0.08] bg-[#08090a] space-y-2">
                <div className="text-xs font-medium text-[#f7f8f8]">Diagnostic Evaluation</div>
                <p className="text-xs text-[#8a8f98] leading-relaxed">{node.reason}</p>
              </div>
            )}

            {/* Floating Agent Patch Composer Card (Linear-style bottom-right panel) */}
            <div className="rounded-lg border border-white/[0.1] bg-[#131417] p-4 space-y-3">
              <div className="flex items-center justify-between text-[11px]">
                <div className="flex items-center gap-2 text-[#8a8f98]">
                  <Code2 className="w-3.5 h-3.5 text-[#f7f8f8]" />
                  <span className="text-[#f7f8f8] font-medium">AI Patch Suggestion</span>
                  <span className="text-[#5e646e] font-mono hidden sm:inline">+{node.afterScore - node.beforeScore} pts</span>
                </div>
                <span className="font-mono text-[10px] text-[#5e646e]">{node.selector}</span>
              </div>
              <p className="text-xs text-[#8a8f98] leading-relaxed">{node.rewritten}</p>
              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setApplied((prev) => ({ ...prev, [node.id]: !prev[node.id] }))}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                    isApplied
                      ? 'bg-white/[0.08] hover:bg-white/[0.12] text-[#f7f8f8]'
                      : 'bg-[#f7f8f8] hover:bg-white text-[#08090a]'
                  }`}
                >
                  {isApplied ? 'Revert patch' : 'Apply AI patch'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── ROI Calculator ───────────────────────────────────────────────────────────
function RoiCalculator() {
  const [traffic, setTraffic] = useState(50000);
  const [convRate, setConvRate] = useState(2.5);
  const [avgDeal, setAvgDeal] = useState(1200);

  const baseRevenue = traffic * (convRate / 100) * avgDeal;
  const withTrad = baseRevenue * 1.41;
  const withAffynk = baseRevenue * 2.84;
  const uplift = withAffynk - baseRevenue;

  const fmt = (n: number) =>
    n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(1)}M` : n >= 1_000 ? `$${(n / 1_000).toFixed(0)}K` : `$${n.toFixed(0)}`;

  return (
    <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 sm:p-8 space-y-6 transition-colors duration-300">
      <div>
        <h3 className="text-base font-medium text-[var(--text-primary)]">Revenue Impact Model</h3>
        <p className="text-xs text-[var(--text-secondary)] mt-1">Adjust your funnel baseline to model projected monthly and annual lift.</p>
      </div>

      <div className="space-y-5">
        {[
          { label: 'Monthly Organic Visitors', value: traffic, setter: setTraffic, min: 5000, max: 500000, step: 5000, display: `${(traffic / 1000).toFixed(0)}K` },
          { label: 'Conversion Rate', value: convRate, setter: setConvRate, min: 0.5, max: 10, step: 0.5, display: `${convRate}%` },
          { label: 'Average Deal Value', value: avgDeal, setter: setAvgDeal, min: 100, max: 50000, step: 100, display: `$${avgDeal.toLocaleString()}` },
        ].map((item) => (
          <div key={item.label} className="space-y-2">
            <div className="flex justify-between text-xs font-medium">
              <span className="text-[var(--text-secondary)]">{item.label}</span>
              <span className="text-[var(--text-primary)] font-mono tabular-nums">{item.display}</span>
            </div>
            <input
              type="range"
              min={item.min}
              max={item.max}
              step={item.step}
              value={item.value}
              onChange={(e) => item.setter(Number(e.target.value))}
              className="w-full h-1 appearance-none bg-zinc-500/25 rounded-full cursor-pointer accent-emerald-500"
            />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-3 pt-1 tabular-nums">
        <div className="p-3.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)]">
          <div className="text-[11px] text-[var(--text-muted)]">Baseline</div>
          <div className="text-base font-semibold text-[var(--text-secondary)] mt-1">{fmt(baseRevenue)}</div>
        </div>
        <div className="p-3.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)]">
          <div className="text-[11px] text-[var(--text-muted)]">Trad SEO</div>
          <div className="text-base font-semibold text-[var(--text-primary)] mt-1">{fmt(withTrad)}</div>
        </div>
        <div className="p-3.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10">
          <div className="text-[11px] text-emerald-500 font-medium">With Affynk</div>
          <div className="text-base font-semibold text-emerald-500 mt-1">{fmt(withAffynk)}</div>
        </div>
      </div>

      <div className="flex items-center justify-between p-4 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] tabular-nums">
        <div>
          <div className="text-[11px] text-[var(--text-secondary)]">Projected Monthly Uplift</div>
          <div className="text-2xl font-semibold text-[var(--text-primary)] mt-0.5">
            {fmt(uplift)}<span className="text-xs font-normal text-[var(--text-muted)]">/mo</span>
          </div>
        </div>
        <div className="text-right">
          <div className="text-[11px] text-[var(--text-secondary)]">Annualized</div>
          <div className="text-lg font-semibold text-emerald-500 mt-0.5">{fmt(uplift * 12)}</div>
        </div>
      </div>
    </div>
  );
}

// ─── Main Landing Page ────────────────────────────────────────────────────────
export default function LandingPage() {
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [annualBilling, setAnnualBilling] = useState(true);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [quickUrl, setQuickUrl] = useState('');
  const [demoEmail, setDemoEmail] = useState('');
  const [demoSubmitted, setDemoSubmitted] = useState(false);

  useEffect(() => {
    setDemoSubmitted(false);
  }, [demoEmail]);

  const handleQuickAudit = (e: React.FormEvent) => {
    e.preventDefault();
    const target = quickUrl.trim() || 'https://example.com';
    router.push(`/tool?url=${encodeURIComponent(target)}`);
  };

  const handleDemoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!demoEmail.trim()) return;
    setDemoSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)] font-sans antialiased transition-colors duration-300">
      {/* ── Top Announcement Strip ──────────────────────────────────────────── */}
      <div className="bg-[#f7f8f8] text-[#08090a] border-b border-black/10">
        <div className="max-w-6xl mx-auto px-5 h-9 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 truncate">
            <span className="font-semibold">Introducing OverlaySEO 2.0</span>
            <span className="text-[#5e646e] hidden sm:inline">Live Surf Mode, AEO/GEO scoring, and real-time DOM patching.</span>
          </div>
          <Link href="/tool" className="font-medium hover:underline shrink-0 flex items-center gap-1">
            Open Studio <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>

      {/* ── Navigation (Always Dark to frame Hero seamlessly) ───────────────── */}
      <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#08090a]/92 backdrop-blur-md text-[#f7f8f8]">
        <div className="max-w-6xl mx-auto px-5 h-14 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2.5">
              <AffynkLogo size={20} />
              <span className="font-semibold text-sm tracking-tight text-[#f7f8f8]">Affynk</span>
            </Link>

            <nav className="hidden md:flex items-center gap-1">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  className="px-3 py-1.5 text-[13px] text-[#8a8f98] hover:text-[#f7f8f8] transition-colors rounded-md"
                >
                  {item.label}
                </a>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle compact />
            <Link
              href="/tool"
              className="hidden sm:inline-flex text-[13px] text-[#8a8f98] hover:text-[#f7f8f8] transition-colors"
            >
              Open Studio
            </Link>
            <Link
              href="/tool"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#f7f8f8] hover:bg-white text-[#08090a] text-[13px] font-medium transition-colors"
            >
              Get started
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle menu"
              className="md:hidden p-1.5 text-[#8a8f98] hover:text-[#f7f8f8] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-white/[0.07] bg-[#08090a] px-5 py-4 space-y-2">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 text-sm text-[#8a8f98] hover:text-[#f7f8f8]"
              >
                {item.label}
              </a>
            ))}
            <Link href="/tool" className="block py-2 text-sm font-medium text-[#f7f8f8]">
              Open Live Studio →
            </Link>
          </div>
        )}
      </header>

      {/* ── Hero (ALWAYS DARK Section) ──────────────────────────────────────── */}
      <section data-theme="dark" className="bg-[#08090a] text-[#f7f8f8] pt-16 pb-20 sm:pt-24 sm:pb-24 px-5 border-b border-white/[0.06]">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="space-y-7">
            <h1 className="max-w-3xl text-4xl sm:text-5xl lg:text-[56px] font-medium tracking-[-0.035em] text-[#f7f8f8] leading-[1.06]">
              Where your team audits, optimizes, and ships AI-ready SEO
            </h1>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/tool"
                  className="px-4 py-2 rounded-lg bg-[#f7f8f8] hover:bg-white text-[#08090a] text-[13px] font-medium transition-colors"
                >
                  Get started
                </Link>
                <a
                  href="#demo"
                  className="px-4 py-2 rounded-lg bg-[#16171a] hover:bg-[#1e2024] border border-white/[0.08] text-[#f7f8f8] text-[13px] font-medium transition-colors"
                >
                  Request a demo
                </a>
              </div>

              <Link
                href="/tool"
                className="inline-flex items-center gap-2 self-start sm:self-auto px-3 py-1.5 rounded-lg border border-white/[0.08] bg-[#101113] hover:border-white/[0.15] text-xs text-[#8a8f98] hover:text-[#f7f8f8] transition-colors"
              >
                <span className="px-1.5 py-0.5 rounded bg-white/[0.08] text-[#f7f8f8] text-[10px] font-medium">New</span>
                <span>OverlaySEO Studio</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            {/* Quick Live URL Audit Bar */}
            <form onSubmit={handleQuickAudit} className="max-w-xl">
              <div className="flex items-center gap-2 p-1 rounded-lg border border-white/[0.08] bg-[#101113] focus-within:border-white/20 transition-colors">
                <Globe className="w-3.5 h-3.5 text-[#5e646e] ml-2.5 shrink-0" />
                <input
                  type="text"
                  value={quickUrl}
                  onChange={(e) => setQuickUrl(e.target.value)}
                  placeholder="Enter any live URL to inspect (e.g. stripe.com)"
                  className="w-full bg-transparent text-xs text-[#f7f8f8] placeholder:text-[#5e646e] outline-none py-1.5"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-md bg-white/[0.08] hover:bg-white/[0.14] text-[#f7f8f8] text-xs font-medium transition-colors shrink-0 cursor-pointer"
                >
                  Inspect →
                </button>
              </div>
            </form>
          </div>

          <div id="product">
            <ProductShowcase />
          </div>
        </div>
      </section>

      {/* ── Trust Logos (Adaptive Light/Dark) ───────────────────────────────── */}
      <section className="py-14 px-5 border-b border-[var(--border-hairline)] bg-[var(--bg-page)] transition-colors duration-300">
        <div className="max-w-6xl mx-auto space-y-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--text-muted)]">
            Powering modern growth teams
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6 items-center">
            {['OpenAI', 'Vercel', 'Linear', 'Stripe', 'Figma', 'Coinbase'].map((brand) => (
              <div key={brand} className="text-base font-semibold tracking-tight text-[var(--text-primary)] opacity-75 hover:opacity-100 transition-opacity">
                {brand}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Shared Foundation Diagram (Adaptive Light/Dark) ─────────────────── */}
      <section id="foundation" className="py-24 px-5 border-b border-[var(--border-hairline)] bg-[var(--bg-page)] transition-colors duration-300">
        <div className="max-w-6xl mx-auto space-y-14">
          <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-medium tracking-[-0.03em] leading-[1.12] max-w-3xl">
            <span className="text-[var(--text-primary)] block">Built on a shared foundation.</span>
            <span className="text-[var(--text-secondary)] block">Structured context for your search &amp; AI visibility.</span>
          </h2>

          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-center">
              {FOUNDATION_STEPS.map((step, i) => (
                <div key={step.id} className="relative flex items-center gap-3">
                  <div className="flex-1 p-4 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] hover:border-[var(--border-strong)] transition-colors space-y-2">
                    <div className="flex items-center gap-2 text-sm font-medium text-[var(--text-primary)]">
                      {step.icon}
                      <span>{step.label}</span>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{step.detail}</p>
                  </div>
                  {i < FOUNDATION_STEPS.length - 1 && (
                    <ArrowRight className="hidden lg:block w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                  )}
                </div>
              ))}
            </div>

            <div className="hidden lg:block h-8 border-b border-l border-[var(--border-hairline)] rounded-bl-xl mx-6 relative">
              <div className="grid grid-cols-4 h-full">
                {[0, 1, 2, 3].map((idx) => (
                  <div key={idx} className="border-l border-[var(--border-hairline)] first:border-l-0 h-full" />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Multi-Engine Matrix (Adaptive Light/Dark) ───────────────────────── */}
      <section id="engines" className="py-24 px-5 border-b border-[var(--border-hairline)] bg-[var(--bg-page)] transition-colors duration-300">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="max-w-2xl space-y-3">
            <h2 className="text-2xl sm:text-4xl font-medium tracking-[-0.03em] text-[var(--text-primary)]">
              One layer for search and answer engines.
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              Affynk scores every content node across Traditional SERPs, Answer Engines (AEO), and Generative Overviews (GEO) in real time.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {[
              {
                icon: <Monitor className="w-4 h-4 text-[var(--text-primary)]" />,
                title: 'Surf & Audit Dual Mode',
                body: 'Browse any site like a real device across Desktop, Tablet, and Mobile viewports—then switch to Audit Mode to inspect elements and patch live DOM copy.',
                meta: 'Live Proxy Bridge',
              },
              {
                icon: <MessageSquare className="w-4 h-4 text-[var(--text-primary)]" />,
                title: 'AEO — Answer Engine Optimization',
                body: 'Replaces generic marketing claims with explicit entity names and verifiable metrics so ChatGPT Search and Perplexity cite your pages verbatim.',
                meta: 'ChatGPT & Perplexity',
              },
              {
                icon: <Layers className="w-4 h-4 text-[var(--text-primary)]" />,
                title: 'GEO — Generative Overviews',
                body: 'Audits JSON-LD schema, semantic heading depth, and structured signals so Google SGE and Gemini surface your brand in AI summaries.',
                meta: 'SGE & Gemini',
              },
              {
                icon: <Search className="w-4 h-4 text-[var(--text-primary)]" />,
                title: 'Traditional Technical SEO',
                body: 'Full crawler telemetry: title & meta budgets, canonical tags, robots directives, image alt coverage, and internal/external link ratios.',
                meta: 'SERP & Bot View',
              },
            ].map((card) => (
              <div
                key={card.title}
                className="p-6 sm:p-7 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] hover:border-[var(--border-strong)] transition-colors space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="w-8 h-8 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-hairline)] flex items-center justify-center">
                    {card.icon}
                  </div>
                  <span className="text-[11px] font-mono text-[var(--text-muted)]">{card.meta}</span>
                </div>
                <h3 className="text-base font-medium text-[var(--text-primary)]">{card.title}</h3>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{card.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── ROI Calculator (Adaptive Light/Dark) ────────────────────────────── */}
      <section id="roi" className="py-24 px-5 border-b border-[var(--border-hairline)] bg-[var(--bg-page)] transition-colors duration-300">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 space-y-5">
            <h2 className="text-2xl sm:text-4xl font-medium tracking-[-0.03em] text-[var(--text-primary)]">
              Quantify the shift to AI discovery.
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              Traffic referred by AI answer engines arrives pre-qualified by a cited recommendation, converting at higher intent than generic search clicks.
            </p>
            <div className="space-y-2.5 pt-2">
              {[
                '3.2x higher conversion intent from AI-referred sessions',
                'Zero engineering sprint overhead for metadata & copy patches',
                'Exportable executive reports in Markdown and JSON',
              ].map((point) => (
                <div key={point} className="flex items-start gap-2.5 text-xs sm:text-sm text-[var(--text-secondary)]">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>{point}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="lg:col-span-7">
            <RoiCalculator />
          </div>
        </div>
      </section>

      {/* ── Pricing (Adaptive Light/Dark) ───────────────────────────────────── */}
      <section id="pricing" className="py-24 px-5 border-b border-[var(--border-hairline)] bg-[var(--bg-page)] transition-colors duration-300">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div className="space-y-2">
              <h2 className="text-2xl sm:text-4xl font-medium tracking-[-0.03em] text-[var(--text-primary)]">
                Pricing built for scale.
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">Start in the live studio immediately or deploy across your entire domain.</p>
            </div>

            <div className="inline-flex items-center p-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] self-start">
              <button
                type="button"
                onClick={() => setAnnualBilling(false)}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  !annualBilling ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setAnnualBilling(true)}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  annualBilling ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Annual <span className="text-emerald-500 ml-1">-20%</span>
              </button>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            {PRICING_TIERS.map((tier) => {
              const price = annualBilling ? tier.annual : tier.monthly;
              return (
                <div
                  key={tier.name}
                  className={`p-6 sm:p-7 rounded-xl border flex flex-col justify-between gap-6 transition-colors ${
                    tier.featured
                      ? 'border-[var(--border-strong)] bg-[var(--bg-elevated)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-page)]'
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-medium text-[var(--text-primary)]">{tier.name}</h3>
                      {tier.featured && (
                        <span className="text-[10px] font-medium text-emerald-500 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded">
                          Recommended
                        </span>
                      )}
                    </div>
                    <div className="tabular-nums">
                      {price !== null ? (
                        <div className="flex items-baseline gap-1">
                          <span className="text-3xl font-medium text-[var(--text-primary)]">${price}</span>
                          <span className="text-xs text-[var(--text-muted)]">/month</span>
                        </div>
                      ) : (
                        <div className="text-3xl font-medium text-[var(--text-primary)]">Custom</div>
                      )}
                      <p className="text-xs text-[var(--text-secondary)] mt-2">{tier.desc}</p>
                    </div>
                    <ul className="space-y-2.5 pt-3 border-t border-[var(--border-hairline)]">
                      {tier.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2 text-xs text-[var(--text-secondary)]">
                          <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    href={tier.href}
                    className={`w-full py-2 px-4 rounded-lg text-xs font-medium text-center transition-colors ${
                      tier.featured
                        ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] hover:opacity-90'
                        : 'bg-[var(--bg-subtle)] hover:opacity-90 border border-[var(--border-hairline)] text-[var(--text-primary)]'
                    }`}
                  >
                    {tier.cta}
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── FAQ (Adaptive Light/Dark) ───────────────────────────────────────── */}
      <section className="py-24 px-5 border-b border-[var(--border-hairline)] bg-[var(--bg-page)] transition-colors duration-300">
        <div className="max-w-3xl mx-auto space-y-8">
          <h2 className="text-2xl sm:text-3xl font-medium tracking-[-0.02em] text-[var(--text-primary)]">
            Frequently asked questions
          </h2>
          <div className="divide-y divide-[var(--border-hairline)] border border-[var(--border-hairline)] rounded-xl bg-[var(--bg-elevated)] overflow-hidden">
            {FAQS.map((faq, i) => (
              <div key={faq.q}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between gap-4 px-6 py-4 text-left hover:opacity-80 transition-opacity cursor-pointer"
                >
                  <span className="text-sm font-medium text-[var(--text-primary)]">{faq.q}</span>
                  {openFaq === i ? (
                    <Minus className="w-4 h-4 text-[var(--text-secondary)] shrink-0" />
                  ) : (
                    <Plus className="w-4 h-4 text-[var(--text-secondary)] shrink-0" />
                  )}
                </button>
                {openFaq === i && (
                  <div className="px-6 pb-5 text-sm text-[var(--text-secondary)] leading-relaxed">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Final CTA & Demo Request (ALWAYS DARK Section) ──────────────────── */}
      <section id="demo" data-theme="dark" className="py-24 px-5 bg-[#08090a] text-[#f7f8f8]">
        <div className="max-w-3xl mx-auto space-y-6">
          <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.03em] text-[#f7f8f8]">
            Built for the future of search. Ready today.
          </h2>
          <p className="text-sm sm:text-base text-[#8a8f98] max-w-xl leading-relaxed">
            Launch OverlaySEO Studio to inspect any live website, or request an enterprise walkthrough for your domain.
          </p>

          {demoSubmitted ? (
            <div className="max-w-md p-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-xs text-emerald-300 font-medium">
              Request received for <strong>{demoEmail}</strong>. Our team will reach out shortly.
            </div>
          ) : (
            <form onSubmit={handleDemoSubmit} className="max-w-md flex flex-col sm:flex-row gap-2">
              <input
                type="email"
                required
                value={demoEmail}
                onChange={(e) => setDemoEmail(e.target.value)}
                placeholder="you@company.com"
                className="flex-1 px-3.5 py-2 rounded-lg border border-white/[0.08] bg-[#101113] text-sm text-[#f7f8f8] placeholder:text-[#5e646e] outline-none focus:border-white/25"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#f7f8f8] hover:bg-white text-[#08090a] text-xs font-medium transition-colors cursor-pointer"
              >
                Request a demo
              </button>
            </form>
          )}
        </div>
      </section>

      {/* ── Footer ──────────────────────────────────────────────────────────── */}
      <footer className="border-t border-white/[0.06] py-12 px-5 bg-[#08090a]">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <AffynkLogo size={18} />
            <span className="text-xs font-medium text-[#f7f8f8]">Affynk</span>
            <span className="text-xs text-[#5e646e]">· © 2026 Affynk Inc.</span>
          </div>
          <div className="flex flex-wrap gap-6 text-xs text-[#8a8f98]">
            <Link href="/tool" className="hover:text-[#f7f8f8] transition-colors">Studio</Link>
            <a href="#foundation" className="hover:text-[#f7f8f8] transition-colors">Foundation</a>
            <a href="#engines" className="hover:text-[#f7f8f8] transition-colors">Engines</a>
            <a href="#pricing" className="hover:text-[#f7f8f8] transition-colors">Pricing</a>
            <a href="#demo" className="hover:text-[#f7f8f8] transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

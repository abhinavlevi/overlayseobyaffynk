'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight, Check, ChevronRight, Globe, Menu, Minus, Plus,
  Search, Sparkles, X, Monitor, Smartphone, Tablet, MessageSquare,
  Activity, FileText, Gauge, GitBranch, Layers, Code2, Eye, Terminal,
  Download, Undo2, Bot
} from 'lucide-react';
import { AffynkLogo } from '@/components/AffynkLogo';
import { ThemeToggle } from '@/components/ThemeToggle';
import { PublicFooter } from '@/components/layout/PublicFooter';
import {
  SearchEvolutionSection,
  EcosystemSection,
  UnderstandingProcessSection,
  MultiLayerInspectorSection,
  AgentShowcaseSection,
  BeforeAfterWorkflowSection,
  TransparencySection,
  KnowledgeAndMonitoringSection,
  UseCasesAndPhilosophySection,
} from '@/components/landing/HomepageSections';
import { createSupabaseBrowserClient, isSupabaseConfigured } from '@/lib/supabase/client';

// ─── Scroll Reveal Helper (Linear-style smooth entrance) ──────────────────────
function Reveal({
  children,
  delay = 0,
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(16px)',
        transition: `opacity 700ms cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms, transform 700ms cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

// ─── Data ─────────────────────────────────────────────────────────────────────
const NAV_ITEMS = [
  { label: 'Product', href: '#product' },
  { label: 'Foundation', href: '#foundation' },
  { label: 'Studio', href: '#studio' },
  { label: 'Guides', href: '/guides' },
  { label: 'Blog', href: '/blog' },
  { label: 'Pricing', href: '#pricing' },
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
    icon: <Eye className="w-3.5 h-3.5 text-emerald-400" />,
    detail: 'Headless DOM rendering across desktop & mobile viewports.',
  },
  {
    id: 'score',
    label: 'Score',
    icon: <Gauge className="w-3.5 h-3.5 text-emerald-400" />,
    detail: 'Node-level grading across Google SERP, AEO & GEO.',
  },
  {
    id: 'rewrite',
    label: 'Rewrite',
    icon: <Sparkles className="w-3.5 h-3.5 text-emerald-400" />,
    detail: 'Entity-dense copy variants calibrated to brand tone.',
  },
  {
    id: 'deploy',
    label: 'Deploy',
    icon: <GitBranch className="w-3.5 h-3.5 text-emerald-400" />,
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
    href: '/dashboard/tool',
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
      'Custom SSO/SAML & workspace roles',
      'Dedicated AEO/GEO onboarding',
      'Custom LLM citation benchmarking',
      '99.99% uptime SLA & API access',
    ],
  },
];

const FAQS = [
  {
    q: 'What is OverlaySEO?',
    a: 'OverlaySEO by affynk is a website intelligence, SEO, AEO, GEO, and agentic optimization platform that helps businesses audit, understand, and improve their websites across traditional search and AI-powered discovery.',
  },
  {
    q: 'What is the difference between SEO, AEO and GEO?',
    a: 'Traditional SEO focuses on crawling, metadata, headings, and rankings in search results. AEO (Answer Engine Optimization) structures direct answers and FAQ schema for answer engines. GEO (Generative Engine Optimization) strengthens entity clarity, evidence-backed copy, and AI crawler accessibility for generative search.',
  },
  {
    q: 'How does OverlaySEO analyze a website?',
    a: 'OverlaySEO discovers internal links and sitemap.xml URLs, crawls pages over HTTPS with SSRF protections, inspects titles, meta descriptions, headings, canonicals, structured data, and evaluates a 29-point discoverability checklist.',
  },
  {
    q: 'Does it scan the entire website?',
    a: 'During discovery, OverlaySEO maps internal links and sitemap.xml URLs across your root domain and deep-analyzes top pages immediately, with full-site audits and monitoring schedules configurable in your workspace.',
  },
  {
    q: 'Does it understand website content?',
    a: 'Yes. OverlaySEO classifies page sections (headers, hero positioning, feature blocks, FAQs, footers) and pairs them with your workspace business, audience, and brand-voice profile.',
  },
  {
    q: 'How does its AI agent work?',
    a: 'Specialist agents (SEO Strategy, Technical SEO, Content Intelligence, AEO, GEO, Growth) run controlled tools against your workspace, inspect live evidence, create hash-bound change proposals, and verify results.',
  },
  {
    q: 'Can OverlaySEO make changes to my website?',
    a: 'OverlaySEO generates before-and-after drafts and exportable patches in Visual Studio and Agent Approvals. Saving an OverlaySEO-managed draft is distinct from publishing live to an external CMS.',
  },
  {
    q: 'Do changes require approval?',
    a: 'Yes. Sensitive modifications—like metadata updates, redirects, canonicals, robots.txt, and content changes—require explicit approval bound to the exact SHA-256 proposal hash.',
  },
  {
    q: 'Can I revert changes?',
    a: 'Yes. Before-and-after snapshots are preserved on approved optimization drafts so you can revert back to the original snapshot in one click.',
  },
  {
    q: 'What data does OverlaySEO store?',
    a: 'OverlaySEO stores your workspace profile, connected website metadata, crawled page snapshots, audit scores, agent tasks, tool call logs, and approved drafts in isolated Supabase PostgreSQL tables.',
  },
  {
    q: 'Is my website data private?',
    a: 'Yes. Every workspace is isolated by Row Level Security (RLS), RBAC/ABAC policies, and single-domain boundaries. One customer’s website knowledge never influences another workspace.',
  },
  {
    q: 'Can I connect multiple unrelated domains?',
    a: 'Each workspace is strictly bound to one primary root domain and its subdomains (enforced via Public Suffix List validation). Separate root domains require separate workspaces.',
  },
  {
    q: 'Does OverlaySEO guarantee Google rankings?',
    a: 'No. Search rankings depend on search engine algorithms, competition, and authority. OverlaySEO improves technical health, content clarity, and structural readiness.',
  },
  {
    q: 'Does it guarantee AI search citations?',
    a: 'No. OverlaySEO measures structural AEO/GEO readiness and AI crawler access, and never fabricates live AI citations or rankings.',
  },
  {
    q: 'Which integrations are supported?',
    a: 'OverlaySEO supports Supabase Auth/Storage, OpenAI, Anthropic Claude, Google Gemini, optional PageSpeed Insights API, MCP server access, and Stripe checkout.',
  },
];

// ─── Linear-Style Product Showcase ────────────────────────────────────────────
function ProductShowcase() {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [applied, setApplied] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useState<'overview' | 'signals' | 'issues'>('overview');
  const [railMode, setRailMode] = useState<'inspector' | 'signals' | 'agent' | 'bot'>('inspector');
  const [autoTour, setAutoTour] = useState(true);

  useEffect(() => {
    if (!autoTour) return;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const timer = setInterval(() => {
      setSelectedIdx((prev) => (prev + 1) % DEMO_NODES.length);
    }, 4200);
    return () => clearInterval(timer);
  }, [autoTour]);

  const stopTour = () => setAutoTour(false);
  const node = DEMO_NODES[selectedIdx];
  const isApplied = !!applied[node.id];

  return (
    <div className="relative rounded-xl border border-white/[0.08] bg-[#0e0f11] overflow-hidden shadow-[0_30px_100px_-20px_rgba(0,0,0,0.9)]">
      <div className="grid lg:grid-cols-12 min-h-[460px]">
        {/* Left Workspace Rail */}
        <div className="hidden lg:flex lg:col-span-3 border-r border-white/[0.07] bg-[#0b0c0e] p-3.5 flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between px-2 py-1">
              <div className="flex items-center gap-2 min-w-0">
                <AffynkLogo size={16} variant="light" className="shrink-0" />
                <div className="flex items-baseline gap-1 truncate">
                  <span className="text-xs font-medium text-[#f7f8f8]">OverlaySEO</span>
                  <span className="text-[10px] text-[#5e646e]">by affynk</span>
                </div>
              </div>
              <span className="text-[10px] font-mono text-[#5e646e]">v1.2</span>
            </div>

            <div className="space-y-0.5 text-xs">
              {[
                { id: 'inspector' as const, label: 'Live Inspector', icon: <Monitor className="w-3.5 h-3.5" /> },
                { id: 'signals' as const, label: '29-Point Signals', icon: <Activity className="w-3.5 h-3.5" /> },
                { id: 'agent' as const, label: 'AI Agent', icon: <Sparkles className="w-3.5 h-3.5" /> },
                { id: 'bot' as const, label: 'Bot View', icon: <FileText className="w-3.5 h-3.5" /> },
              ].map((item) => {
                const isActive = railMode === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => { stopTour(); setRailMode(item.id); }}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md transition-colors cursor-pointer ${
                      isActive ? 'bg-white/[0.08] text-[#f7f8f8] font-medium' : 'text-[#8a8f98] hover:text-[#f7f8f8]'
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                );
              })}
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
                    onClick={() => { stopTour(); setRailMode('inspector'); setSelectedIdx(idx); }}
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
          <div className="flex items-center justify-between gap-2 px-4 py-2.5 border-b border-white/[0.07]">
            <div className="flex items-center gap-2 text-xs text-[#8a8f98] min-w-0">
              <span className="text-[#5e646e]">Studio</span>
              <ChevronRight className="w-3 h-3 text-[#5e646e] shrink-0" />
              <span className="text-[#f7f8f8] font-medium truncate">acme-cloud.io</span>
              <span className="hidden sm:inline-block font-mono text-[10px] text-[#5e646e] ml-1">
                {node.selector}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setAutoTour((v) => !v)}
                className="hidden sm:flex items-center gap-1.5 px-2 py-0.5 rounded border border-white/[0.08] bg-white/[0.03] hover:border-white/20 text-[11px] text-[#8a8f98] cursor-pointer"
              >
                <span className={`w-1.5 h-1.5 rounded-full ${autoTour ? 'bg-emerald-400 animate-pulse' : 'bg-[#5e646e]'}`} />
                {autoTour ? 'Live Preview' : 'Paused'}
              </button>
              <Link
                href="/dashboard/tool"
                className="px-2.5 py-1 rounded-md bg-[#f7f8f8] hover:bg-white text-[#08090a] text-[11px] font-semibold transition-colors whitespace-nowrap"
              >
                Open Studio →
              </Link>
            </div>
          </div>

          {/* Mobile Rail Switcher + Tab Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 border-b border-white/[0.06] text-xs">
            <div className="flex items-center gap-1">
              {railMode === 'inspector' ? (
                ([
                  { id: 'overview', label: 'Overview' },
                  { id: 'signals', label: 'Signals' },
                  { id: 'issues', label: 'Issues' },
                ] as const).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => { stopTour(); setActiveTab(t.id); }}
                    className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                      activeTab === t.id
                        ? 'bg-white/[0.08] text-[#f7f8f8] font-medium'
                        : 'text-[#8a8f98] hover:text-[#f7f8f8]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))
              ) : (
                <span className="text-[11px] font-mono text-[#8a8f98] px-1">
                  {railMode === 'signals'
                    ? '29-Point Page Signals (Example)'
                    : railMode === 'agent'
                    ? 'AI Agent Execution & Verification (Example)'
                    : 'Crawler & AI Bot View (Example)'}
                </span>
              )}
            </div>
            <div className="flex lg:hidden items-center gap-1">
              {([
                { id: 'inspector', label: 'Inspector' },
                { id: 'signals', label: '29 Checks' },
                { id: 'agent', label: 'Agent' },
                { id: 'bot', label: 'Bot' },
              ] as const).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => { stopTour(); setRailMode(m.id); }}
                  className={`px-2 py-1 rounded text-[10px] font-medium cursor-pointer ${
                    railMode === m.id ? 'bg-white/[0.1] text-[#f7f8f8]' : 'text-[#8a8f98]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="p-5 sm:p-7 flex-1 flex flex-col justify-between gap-6">
            {railMode === 'signals' ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-medium text-[#f7f8f8]">Example 29-Point Discoverability</div>
                    <div className="text-[11px] text-[#8a8f98]">Evaluated across SEO, AI Search, Infrastructure, Authority &amp; Social</div>
                  </div>
                  <span className="text-xs font-mono text-emerald-400">22/29 passed</span>
                </div>
                <div className="grid sm:grid-cols-3 gap-3 text-xs">
                  {[
                    { k: 'Traditional SEO', v: '92/100', sub: 'Title, H1, canonical & sitemap' },
                    { k: 'AEO Readiness', v: '84/100', sub: 'Direct answers & FAQ schema' },
                    { k: 'GEO Readiness', v: '88/100', sub: 'Entity clarity & AI bot access' },
                  ].map((s) => (
                    <div key={s.k} className="p-3.5 rounded-lg border border-white/[0.08] bg-[#08090a] space-y-1">
                      <div className="text-[11px] text-[#8a8f98]">{s.k}</div>
                      <div className="text-xl font-semibold text-[#f7f8f8] tabular-nums">{s.v}</div>
                      <div className="text-[10px] text-[#5e646e]">{s.sub}</div>
                    </div>
                  ))}
                </div>
                <div className="flex flex-wrap gap-1.5 text-[11px]">
                  {['Technical SEO ✓', 'On-page SEO ✓', 'XML Sitemap ✓', 'Schema Markup ✓', 'AEO ✓', 'GEO ✓', 'Open Graph ✓', 'Image Alt (Check)'].map((tag) => (
                    <span key={tag} className="px-2.5 py-1 rounded-md border border-white/[0.08] bg-[#08090a] text-[#d0d6e0]">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            ) : railMode === 'agent' ? (
              <div className="space-y-3 text-xs">
                <div className="rounded-lg border border-white/[0.08] bg-[#08090a] p-3.5 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[10px] font-mono uppercase text-[#5e646e]">Objective</div>
                    <div className="text-[#f7f8f8] font-medium mt-0.5">&ldquo;Improve SEO, AEO &amp; GEO on acme-cloud.io/pricing&rdquo;</div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-500/15 text-emerald-400">verified</span>
                </div>
                <div className="rounded-lg border border-white/[0.08] bg-[#08090a] p-3.5 font-mono text-[11px] space-y-1.5 text-[#d0d6e0]">
                  <div><span className="text-emerald-400">[tool:get_website_overview]</span> ok · workspace domain verified</div>
                  <div><span className="text-emerald-400">[tool:crawl_page_metadata]</span> ok · HTTP 200 · 1,240 words · 3 schemas</div>
                  <div><span className="text-emerald-400">[tool:analyze_aeo_geo_readiness]</span> ok · FAQPage + entity clarity checked</div>
                  <div><span className="text-amber-400">[approval]</span> proposal_hash bound · awaiting owner review</div>
                </div>
              </div>
            ) : railMode === 'bot' ? (
              <div className="rounded-lg border border-white/[0.08] bg-[#08090a] p-4 font-mono text-[11px] text-[#d0d6e0] space-y-2 leading-relaxed">
                <div className="text-[#5e646e]">// Raw Bot &amp; AI Crawler Extraction (Example)</div>
                <div><span className="text-emerald-400">TITLE:</span> Acme Cloud — Multi-Region Kubernetes Infrastructure</div>
                <div><span className="text-emerald-400">CANONICAL:</span> https://acme-cloud.io/</div>
                <div><span className="text-emerald-400">H1 (1):</span> {isApplied ? DEMO_NODES[0].rewritten : DEMO_NODES[0].original}</div>
                <div><span className="text-emerald-400">SCHEMA:</span> Organization, SoftwareApplication, FAQPage</div>
                <div><span className="text-emerald-400">AI BOTS:</span> GPTBot: Allow · ClaudeBot: Allow · PerplexityBot: Allow</div>
              </div>
            ) : activeTab === 'overview' && (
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

                {/* Live Mini Website Canvas + Active DOM Node */}
                <div className="grid md:grid-cols-12 gap-3">
                  <div className="md:col-span-5 rounded-lg border border-white/[0.08] bg-[#08090a] p-3 space-y-2">
                    <div className="flex items-center justify-between text-[10px] font-mono text-[#5e646e] pb-1.5 border-b border-white/[0.06]">
                      <span>acme-cloud.io</span>
                      <span className="text-emerald-400">Click section</span>
                    </div>
                    {DEMO_NODES.map((item, idx) => {
                      const active = idx === selectedIdx;
                      const patched = !!applied[item.id];
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => { stopTour(); setSelectedIdx(idx); }}
                          className={`w-full text-left p-2 rounded border transition-colors cursor-pointer ${
                            active
                              ? 'border-emerald-500/50 bg-emerald-500/10'
                              : 'border-white/[0.06] bg-white/[0.02] hover:border-white/15'
                          }`}
                        >
                          <div className="flex items-center justify-between text-[9px] font-mono text-[#8a8f98]">
                            <span>{item.selector}</span>
                            <span className={patched ? 'text-emerald-400' : 'text-amber-400'}>
                              {patched ? `${item.afterScore}` : `${item.beforeScore}`}
                            </span>
                          </div>
                          <div className="text-[11px] text-[#f7f8f8] line-clamp-1 mt-0.5">
                            {patched ? item.rewritten : item.original}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="md:col-span-7 p-4 rounded-lg border border-white/[0.08] bg-[#08090a] space-y-2 flex flex-col justify-between">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-[#8a8f98]">{isApplied ? 'Live Patched Copy' : 'Original DOM Copy'}</span>
                      <span className={`font-mono tabular-nums ${isApplied ? 'text-emerald-400' : 'text-amber-400'}`}>
                        {isApplied ? `${node.afterScore}/100` : `${node.beforeScore}/100`}
                      </span>
                    </div>
                    <p className="text-sm text-[#f7f8f8] leading-relaxed">
                      {isApplied ? node.rewritten : node.original}
                    </p>
                    <div className="text-[10px] font-mono text-[#5e646e] pt-1">
                      {node.reason}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {railMode === 'inspector' && activeTab === 'signals' && (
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

            {railMode === 'inspector' && activeTab === 'issues' && (
              <div className="p-4 rounded-lg border border-white/[0.08] bg-[#08090a] space-y-2">
                <div className="text-xs font-medium text-[#f7f8f8]">Diagnostic Evaluation</div>
                <p className="text-xs text-[#8a8f98] leading-relaxed">{node.reason}</p>
              </div>
            )}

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
                  onClick={() => { stopTour(); setApplied((prev) => ({ ...prev, [node.id]: !prev[node.id] })); }}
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

// ─── Interactive Studio Deep-Dive (Always Dark) ───────────────────────────────
function StudioDeepDive() {
  const [studioMode, setStudioMode] = useState<'surf' | 'audit'>('audit');
  const [device, setDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');

  return (
    <div className="grid lg:grid-cols-12 gap-10 items-center">
      <div className="lg:col-span-5 space-y-6">
        <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-emerald-400">
          01 · OverlaySEO Studio
        </div>
        <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.03em] text-[#f7f8f8] leading-[1.12]">
          Surf any live site like a real device. Switch to Audit in one click.
        </h2>
        <p className="text-sm sm:text-base text-[#8a8f98] leading-relaxed">
          Navigate multi-page sites, jump between sections, and test Desktop, Tablet, and Mobile layouts in <strong className="text-[#f7f8f8] font-medium">Surf Mode</strong>, then flip to <strong className="text-[#f7f8f8] font-medium">Audit Mode</strong> to highlight and rewrite any DOM element live.
        </p>

        <div className="space-y-3 pt-1">
          {[
            'Proxied live iframe browsing with Back / Forward history',
            'Automatic #section quick-jump pills extracted from page landmarks',
            'Instant live DOM text patching when applying or reverting rewrites',
          ].map((item) => (
            <div key={item} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#8a8f98]">
              <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>{item}</span>
            </div>
          ))}
        </div>

        <div className="pt-2">
          <Link
            href="/dashboard/tool"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#f7f8f8] hover:bg-white text-[#08090a] text-xs font-semibold transition-colors"
          >
            Launch Studio <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Interactive Mini-Studio Preview */}
      <div className="lg:col-span-7">
        <div className="rounded-xl border border-white/[0.09] bg-[#0e0f11] overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-white/[0.07] bg-[#0b0c0e]">
            <div className="flex items-center gap-1.5 bg-[#141518] border border-white/[0.08] rounded-lg p-0.5">
              {([
                { id: 'desktop', icon: <Monitor className="w-3.5 h-3.5" /> },
                { id: 'tablet', icon: <Tablet className="w-3.5 h-3.5" /> },
                { id: 'mobile', icon: <Smartphone className="w-3.5 h-3.5" /> },
              ] as const).map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setDevice(d.id)}
                  className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                    device === d.id ? 'bg-white/[0.12] text-[#f7f8f8]' : 'text-[#5e646e] hover:text-[#8a8f98]'
                  }`}
                >
                  {d.icon}
                </button>
              ))}
            </div>

            <div className="text-[11px] font-mono text-[#8a8f98] px-3 py-1 rounded bg-[#08090a] border border-white/[0.06]">
              https://stripe.com/payments
            </div>

            <div className="flex items-center bg-[#141518] border border-white/[0.08] rounded-lg p-0.5">
              <button
                type="button"
                onClick={() => setStudioMode('surf')}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                  studioMode === 'surf' ? 'bg-[#f7f8f8] text-[#08090a]' : 'text-[#8a8f98]'
                }`}
              >
                Surf
              </button>
              <button
                type="button"
                onClick={() => setStudioMode('audit')}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                  studioMode === 'audit' ? 'bg-[#f7f8f8] text-[#08090a]' : 'text-[#8a8f98]'
                }`}
              >
                Audit
              </button>
            </div>
          </div>

          <div className="p-6 bg-[#131417] flex justify-center min-h-[290px]">
            <div
              className={`bg-white text-zinc-900 rounded-lg p-5 transition-all duration-300 border border-white/10 ${
                device === 'desktop' ? 'w-full' : device === 'tablet' ? 'w-[75%]' : 'w-[300px]'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] text-zinc-400 pb-3 border-b border-zinc-100">
                <span className="font-semibold text-zinc-900">Stripe</span>
                <div className="flex gap-3">
                  <span>Products</span>
                  <span>Pricing</span>
                </div>
              </div>
              <div className="py-5 space-y-3">
                <div
                  className={`p-3 rounded-lg transition-all ${
                    studioMode === 'audit'
                      ? 'border-2 border-emerald-500 bg-emerald-50/60'
                      : 'border border-transparent'
                  }`}
                >
                  {studioMode === 'audit' && (
                    <div className="text-[10px] font-mono text-emerald-700 font-semibold mb-1">
                      h1.hero-title · 94/100
                    </div>
                  )}
                  <div className="text-base sm:text-lg font-bold tracking-tight text-zinc-900 leading-snug">
                    Financial infrastructure to grow your revenue.
                  </div>
                </div>
                <p className="text-xs text-zinc-500 px-3">
                  {studioMode === 'surf'
                    ? 'Surf Mode active: click any link, button, or section anchor just like a real browser.'
                    : 'Audit Mode active: hover any element to inspect selector, diagnostics, and AI rewrite variants.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Interactive Dashboard Telemetry Preview (Adaptive Light/Dark) ────────────
function DashboardDeepDive() {
  const [tab, setTab] = useState<'overview' | 'bot' | 'serp'>('overview');

  return (
    <div className="grid lg:grid-cols-12 gap-10 items-center">
      <div className="lg:col-span-7 order-2 lg:order-1">
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] overflow-hidden transition-colors duration-300">
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-[var(--border-hairline)]">
            <div className="flex gap-1">
              {([
                { id: 'overview', label: 'Overview' },
                { id: 'bot', label: 'Bot View' },
                { id: 'serp', label: 'SERP & AI Emulator' },
              ] as const).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                    tab === t.id
                      ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <span className="text-[10px] font-mono text-[var(--text-muted)]">Live Telemetry</span>
          </div>

          <div className="p-6 min-h-[280px]">
            {tab === 'overview' && (
              <div className="space-y-5 tabular-nums">
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { label: 'Traditional SEO', score: 88, delta: '+26' },
                    { label: 'AEO · Answers', score: 84, delta: '+43' },
                    { label: 'GEO · Overviews', score: 91, delta: '+63' },
                  ].map((item) => (
                    <div key={item.label} className="p-4 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)]">
                      <div className="text-[11px] text-[var(--text-secondary)]">{item.label}</div>
                      <div className="flex items-baseline gap-2 mt-1">
                        <span className="text-2xl font-semibold text-[var(--text-primary)]">{item.score}</span>
                        <span className="text-[11px] font-mono text-emerald-500">{item.delta}</span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { k: 'Word Count', v: '1,240' },
                    { k: 'Internal Links', v: '29' },
                    { k: 'Missing Alt', v: '0' },
                    { k: 'JSON-LD', v: '3 schemas' },
                  ].map((m) => (
                    <div key={m.k} className="p-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)]">
                      <div className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider">{m.k}</div>
                      <div className="text-sm font-semibold text-[var(--text-primary)] mt-0.5">{m.v}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === 'bot' && (
              <div className="p-4 rounded-lg border border-[var(--border-hairline)] bg-[#08090a] text-[#8a8f98] font-mono text-xs space-y-2">
                <div><span className="text-emerald-400">TITLE   </span>OverlaySEO by affynk: Visual SEO, AEO &amp; GEO</div>
                <div><span className="text-emerald-400">CANON   </span>https://affynk.com/</div>
                <div><span className="text-emerald-400">ROBOTS  </span>index, follow</div>
                <div><span className="text-emerald-400">H1      </span>1 unique H1 detected ✓</div>
                <div><span className="text-emerald-400">SCHEMA  </span>Organization, SoftwareApplication, FAQPage</div>
                <div><span className="text-emerald-400">AEO_FIT </span>Entity-grounded · Ready for ChatGPT &amp; Perplexity</div>
              </div>
            )}

            {tab === 'serp' && (
              <div className="space-y-3">
                <div className="p-4 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] space-y-1">
                  <div className="text-[11px] text-[var(--text-muted)]">Google SERP Preview</div>
                  <div className="text-sm font-medium text-blue-500">OverlaySEO by affynk: Visual SEO, AEO &amp; GEO Studio</div>
                  <div className="text-xs text-[var(--text-secondary)]">
                    Inspect any live website, score Traditional, AEO, and GEO signals, and deploy verified rewrites in one click.
                  </div>
                </div>
                <div className="p-4 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] space-y-1">
                  <div className="text-[11px] text-emerald-500 font-medium">Perplexity / ChatGPT Citation</div>
                  <div className="text-xs text-[var(--text-secondary)]">
                    &ldquo;OverlaySEO by affynk provides live visual DOM inspection and multi-engine AEO/GEO scoring.&rdquo; <span className="font-mono text-[10px] text-emerald-500">[1] affynk.com</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="lg:col-span-5 order-1 lg:order-2 space-y-5">
        <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-emerald-500">
          02 · Inspector Dashboard
        </div>
        <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.03em] text-[var(--text-primary)] leading-[1.12]">
          Every SEO, AEO, and bot signal in one inspector.
        </h2>
        <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
          Stop switching between five disconnected tabs and spreadsheets. View page-level health, heading structure, JSON-LD schema, raw crawler output, and live Google/ChatGPT/Perplexity SERP previews side-by-side.
        </p>
      </div>
    </div>
  );
}

// ─── Operations & Export Toolkit (Always Dark) ────────────────────────────────
function ToolkitDeepDive() {
  return (
    <div className="grid lg:grid-cols-12 gap-10 items-center">
      <div className="lg:col-span-5 space-y-5">
        <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-emerald-400">
          03 · Operations &amp; Export Tools
        </div>
        <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.03em] text-[#f7f8f8] leading-[1.12]">
          Full audit trail, multi-step undo, and clean exports.
        </h2>
        <p className="text-sm sm:text-base text-[#8a8f98] leading-relaxed">
          Every crawl, score calculation, and rewrite is logged to the live Agent Terminal. Revert any node with <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-[#f7f8f8] font-mono text-xs">U</kbd> or export executive Markdown &amp; JSON payloads for your team.
        </p>

        <div className="flex flex-wrap gap-3 pt-1">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-white/[0.08] bg-[#0e0f11] text-xs text-[#f7f8f8]">
            <Download className="w-3.5 h-3.5 text-emerald-400" /> Markdown &amp; JSON Export
          </div>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-white/[0.08] bg-[#0e0f11] text-xs text-[#f7f8f8]">
            <Undo2 className="w-3.5 h-3.5 text-emerald-400" /> Multi-step Snapshot Undo
          </div>
        </div>
      </div>

      <div className="lg:col-span-7">
        <div className="rounded-xl border border-white/[0.09] bg-[#0b0c0e] overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/[0.07] bg-[#0e0f11]">
            <div className="flex items-center gap-2 text-xs font-mono text-[#8a8f98]">
              <Terminal className="w-3.5 h-3.5 text-emerald-400" />
              <span>Agent Log</span>
            </div>
            <span className="text-[10px] font-mono text-[#5e646e]">overlayseo-payload.json</span>
          </div>
          <div className="p-5 font-mono text-[11px] space-y-2 text-[#8a8f98]">
            <div><span className="text-cyan-400">[CRAWLER]</span> Connecting → https://stripe.com</div>
            <div><span className="text-blue-400">[PARSER]</span> Extracted 1 H1, 6 H2s, 42 links, 3 JSON-LD schemas</div>
            <div><span className="text-violet-400">[SCORER]</span> Trad: 78 · AEO: 64 · GEO: 59</div>
            <div><span className="text-emerald-400">[OPTIMIZE]</span> Patched #hero-h1 → technical tone (+24 pts)</div>
            <div><span className="text-emerald-300">[EXPORT]</span> Generated overlayseo-report.md &amp; JSON schema</div>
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
          <div className="text-[11px] text-[var(--text-muted)]">Trad SEO Target</div>
          <div className="text-base font-semibold text-[var(--text-primary)] mt-1">{fmt(withTrad)}</div>
        </div>
        <div className="p-3.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10">
          <div className="text-[11px] text-emerald-500 font-medium">OverlaySEO Target</div>
          <div className="text-base font-semibold text-emerald-500 mt-1">{fmt(withAffynk)}</div>
        </div>
      </div>

      <div className="flex items-center justify-between p-4 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] tabular-nums">
        <div>
          <div className="text-[11px] text-[var(--text-secondary)]">Modeled Monthly Uplift</div>
          <div className="text-2xl font-semibold text-[var(--text-primary)] mt-0.5">
            {fmt(uplift)}<span className="text-xs font-normal text-[var(--text-muted)]">/mo</span>
          </div>
        </div>
        <div className="text-right">
          <div className="text-[11px] text-[var(--text-secondary)]">Annualized Target</div>
          <div className="text-lg font-semibold text-emerald-500 mt-0.5">{fmt(uplift * 12)}</div>
        </div>
      </div>

      <p className="text-[10px] text-[var(--text-muted)] leading-relaxed">
        * Illustrative target projection (+41% traditional lift / +284% AI discovery target). These figures represent the growth outcomes OverlaySEO is engineered to help teams pursue, not guaranteed or historical customer results.
      </p>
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
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    createSupabaseBrowserClient()
      .auth.getUser()
      .then(({ data }) => setIsAuthenticated(Boolean(data.user)))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setDemoSubmitted(false);
  }, [demoEmail]);

  const handleQuickAudit = (e: React.FormEvent) => {
    e.preventDefault();
    const target = quickUrl.trim() || 'https://example.com';
    router.push(`/dashboard/tool?url=${encodeURIComponent(target)}`);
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
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 h-9 flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 min-w-0 truncate">
            <span className="font-semibold truncate">OverlaySEO 2.0 by affynk</span>
            <span className="text-[#5e646e] hidden sm:inline">Live Surf Mode, AEO/GEO scoring, and real-time DOM patching.</span>
          </div>
          <Link href="/dashboard/tool" className="font-medium hover:underline shrink-0 flex items-center gap-1 whitespace-nowrap">
            Open Studio <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>

      {/* ── Navigation (Always Dark) ────────────────────────────────────────── */}
      <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#08090a]/95 backdrop-blur-md text-[#f7f8f8]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-8 min-w-0">
            <Link href="/" className="flex items-center gap-2.5 shrink-0">
              <AffynkLogo size={22} variant="light" className="shrink-0" />
              <div className="flex items-baseline gap-1.5 whitespace-nowrap">
                <span className="font-semibold text-sm tracking-tight text-[#f7f8f8]">OverlaySEO</span>
                <span className="text-[11px] text-[#8a8f98] font-normal">by affynk</span>
              </div>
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

          <div className="flex items-center gap-2.5 shrink-0">
            <ThemeToggle compact surface="dark" />
            {isAuthenticated ? (
              <>
                <Link
                  href="/dashboard"
                  className="hidden sm:inline-flex text-[13px] text-[#8a8f98] hover:text-[#f7f8f8] transition-colors whitespace-nowrap"
                >
                  Dashboard
                </Link>
                <Link
                  href="/dashboard/tool"
                  className="hidden sm:inline-flex text-[13px] text-[#8a8f98] hover:text-[#f7f8f8] transition-colors whitespace-nowrap"
                >
                  Open Studio
                </Link>
                <Link
                  href="/dashboard/account"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#f7f8f8] hover:bg-white text-[#08090a] text-[13px] font-medium transition-colors whitespace-nowrap"
                >
                  Account
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/dashboard/tool"
                  className="hidden md:inline-flex text-[13px] text-[#8a8f98] hover:text-[#f7f8f8] transition-colors whitespace-nowrap"
                >
                  Studio
                </Link>
                <Link
                  href="/login"
                  className="hidden sm:inline-flex text-[13px] text-[#8a8f98] hover:text-[#f7f8f8] transition-colors whitespace-nowrap"
                >
                  Log in
                </Link>
                <Link
                  href="/signup"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#f7f8f8] hover:bg-white text-[#08090a] text-[13px] font-medium transition-colors whitespace-nowrap"
                >
                  Get started
                </Link>
              </>
            )}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle menu"
              aria-expanded={mobileMenuOpen}
              className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-white/[0.1] bg-[#121316] text-[#f7f8f8] hover:bg-[#1a1b1f] transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <>
            <div
              className="md:hidden fixed inset-0 top-[93px] bg-black/60 backdrop-blur-xs z-30"
              onClick={() => setMobileMenuOpen(false)}
              aria-hidden="true"
            />
            <div className="md:hidden absolute inset-x-0 top-full z-40 border-b border-white/[0.1] bg-[#0b0c0e] px-4 pt-3 pb-5 shadow-2xl">
              <div className="divide-y divide-white/[0.06] rounded-xl border border-white/[0.08] bg-[#101114] overflow-hidden">
                {NAV_ITEMS.map((item, idx) => (
                  <a
                    key={item.label}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between px-4 py-3 text-sm font-medium text-[#f7f8f8] hover:bg-white/[0.04] transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-[10px] text-[#5e646e]">0{idx + 1}</span>
                      <span>{item.label}</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#5e646e]" />
                  </a>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-4">
                {isAuthenticated ? (
                  <>
                    <Link
                      href="/dashboard"
                      onClick={() => setMobileMenuOpen(false)}
                      className="py-2.5 px-4 rounded-lg border border-white/[0.1] bg-[#141518] text-center text-xs font-medium text-[#f7f8f8]"
                    >
                      Dashboard
                    </Link>
                    <Link
                      href="/dashboard/tool"
                      onClick={() => setMobileMenuOpen(false)}
                      className="py-2.5 px-4 rounded-lg bg-[#f7f8f8] text-center text-xs font-semibold text-[#08090a]"
                    >
                      Open Studio →
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className="py-2.5 px-4 rounded-lg border border-white/[0.1] bg-[#141518] text-center text-xs font-medium text-[#f7f8f8]"
                    >
                      Log in
                    </Link>
                    <Link
                      href="/signup"
                      onClick={() => setMobileMenuOpen(false)}
                      className="py-2.5 px-4 rounded-lg bg-[#f7f8f8] text-center text-xs font-semibold text-[#08090a]"
                    >
                      Get started
                    </Link>
                  </>
                )}
              </div>
            </div>
          </>
        )}
      </header>

      {/* ── Section 1: Hero + Product Showcase (ALWAYS DARK) ────────────────── */}
      <section data-theme="dark" className="bg-[#08090a] text-[#f7f8f8] pt-16 pb-20 sm:pt-24 sm:pb-28 px-5 sm:px-8 border-b border-white/[0.06]">
        <div className="max-w-[1280px] mx-auto space-y-14">
          <div className="space-y-6">
            <h1 className="max-w-3xl text-4xl sm:text-5xl lg:text-[60px] font-medium tracking-[-0.035em] text-[#f7f8f8] leading-[1.05]">
              Understand, audit, and optimize your website for Google and AI search.
            </h1>
            <p className="max-w-2xl text-sm sm:text-base text-[#8a8f98] leading-relaxed">
              OverlaySEO scans your live site, runs a 29-point SEO, AEO &amp; GEO check, and lets AI agents draft verified fixes you approve.
            </p>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/dashboard/tool"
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
                href="/dashboard/agents"
                className="inline-flex items-center gap-2 self-start sm:self-auto px-3 py-1.5 rounded-lg border border-white/[0.08] bg-[#101113] hover:border-white/[0.15] text-xs text-[#8a8f98] hover:text-[#f7f8f8] transition-colors"
              >
                <span className="px-1.5 py-0.5 rounded bg-white/[0.08] text-[#f7f8f8] text-[10px] font-medium">New</span>
                <span>AI Agents &amp; Visual Studio</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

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

      {/* ── Section 2: Search is changing (Adaptive Light/Dark) ── */}
      <SearchEvolutionSection />

      {/* ── Section 3: One platform. Complete website intelligence (ALWAYS DARK) ── */}
      <EcosystemSection />

      {/* ── Section 4: Show how OverlaySEO understands a website ── */}
      <UnderstandingProcessSection />

      {/* ── Section 5: Multi-layer interactive inspector (ALWAYS DARK) ── */}
      <MultiLayerInspectorSection />

      {/* ── Section 6: Meet your AI website intelligence agent ── */}
      <AgentShowcaseSection />

      {/* ── Section 7: Before & After Optimization Workflow (ALWAYS DARK) ── */}
      <BeforeAfterWorkflowSection />

      <section id="foundation" className="py-24 px-5 sm:px-8 border-b border-[var(--border-hairline)] bg-[var(--bg-page)] transition-colors duration-300">
        <div className="max-w-[1280px] mx-auto space-y-14">
          <Reveal>
            <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-medium tracking-[-0.03em] leading-[1.12] max-w-3xl">
              <span className="text-[var(--text-primary)] block">Built on a shared foundation.</span>
              <span className="text-[var(--text-secondary)] block">Structured context for your search &amp; AI visibility.</span>
            </h2>
          </Reveal>

          <Reveal delay={100}>
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-center">
                {FOUNDATION_STEPS.map((step, i) => (
                  <div key={step.id} className="relative flex items-center gap-3">
                    <div className="flex-1 p-5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] hover:border-[var(--border-strong)] transition-colors space-y-2">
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

              {/* Animated Signal Bus */}
              <div className="hidden lg:block h-8 border-b border-l border-[var(--border-hairline)] rounded-bl-xl mx-6 relative overflow-hidden">
                <div className="absolute bottom-0 left-0 w-1/4 h-[1.5px] bg-gradient-to-r from-transparent via-emerald-400 to-transparent animate-bus-pulse" />
                <div className="grid grid-cols-4 h-full">
                  {[0, 1, 2, 3].map((idx) => (
                    <div key={idx} className="border-l border-[var(--border-hairline)] first:border-l-0 h-full" />
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── Section 3: Studio Deep-Dive (ALWAYS DARK) ───────────────────────── */}
      <section id="studio" data-theme="dark" className="py-24 px-5 sm:px-8 border-b border-white/[0.06] bg-[#08090a] text-[#f7f8f8]">
        <div className="max-w-[1280px] mx-auto">
          <Reveal>
            <StudioDeepDive />
          </Reveal>
        </div>
      </section>

      {/* ── Section 4: Inspector Dashboard Deep-Dive (Adaptive Light/Dark) ──── */}
      <section id="dashboard" className="py-24 px-5 sm:px-8 border-b border-[var(--border-hairline)] bg-[var(--bg-page)] transition-colors duration-300">
        <div className="max-w-[1280px] mx-auto">
          <Reveal>
            <DashboardDeepDive />
          </Reveal>
        </div>
      </section>

      {/* ── Section 5: Operations & Export Toolkit (ALWAYS DARK) ────────────── */}
      <section data-theme="dark" className="py-24 px-5 sm:px-8 border-b border-white/[0.06] bg-[#08090a] text-[#f7f8f8]">
        <div className="max-w-[1280px] mx-auto">
          <Reveal>
            <ToolkitDeepDive />
          </Reveal>
        </div>
      </section>

      {/* ── Section 8: Complete transparency ── */}
      <TransparencySection />

      {/* ── Section 9 & 10: Workspace Knowledge & Continuous Monitoring ── */}
      <KnowledgeAndMonitoringSection />

      {/* ── Section 11 & 12: Audiences & Why OverlaySEO ── */}
      <UseCasesAndPhilosophySection />

      {/* ── Section 13: ROI Calculator & Pricing (Adaptive Light/Dark) ───────── */}
      <section id="roi" className="py-24 px-5 sm:px-8 border-b border-[var(--border-hairline)] bg-[var(--bg-page)] transition-colors duration-300">
        <div className="max-w-[1280px] mx-auto grid lg:grid-cols-12 gap-12 items-start">
          <Reveal className="lg:col-span-5 space-y-5">
            <h2 className="text-2xl sm:text-4xl font-medium tracking-[-0.03em] text-[var(--text-primary)]">
              Quantify the shift to AI discovery.
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              Traffic referred by AI answer engines arrives pre-qualified by a cited recommendation, converting at higher intent than generic search clicks.
            </p>
            <div className="space-y-2.5 pt-2">
              {[
                'Designed to capture high-intent AI-referred traffic',
                'Zero engineering sprint overhead for metadata & copy patches',
                'Exportable executive reports in Markdown and JSON',
              ].map((point) => (
                <div key={point} className="flex items-start gap-2.5 text-xs sm:text-sm text-[var(--text-secondary)]">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>{point}</span>
                </div>
              ))}
            </div>
            <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
              Figures shown in the model reflect target optimization benchmarks we are building OverlaySEO to achieve.
            </p>
          </Reveal>
          <Reveal delay={100} className="lg:col-span-7">
            <RoiCalculator />
          </Reveal>
        </div>
      </section>

      <section id="pricing" className="py-24 px-5 sm:px-8 border-b border-[var(--border-hairline)] bg-[var(--bg-page)] transition-colors duration-300">
        <div className="max-w-[1280px] mx-auto space-y-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div className="space-y-2">
              <h2 className="text-2xl sm:text-4xl font-medium tracking-[-0.03em] text-[var(--text-primary)]">
                Pricing built for scale.
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">Start in OverlaySEO Studio immediately or deploy across your entire domain.</p>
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

      {/* ── Section 7: FAQ (Adaptive Light/Dark) ────────────────────────────── */}
      <section className="py-24 px-5 sm:px-8 border-b border-[var(--border-hairline)] bg-[var(--bg-page)] transition-colors duration-300">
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

      {/* ── Section 14: Final CTA & Footer (ALWAYS DARK) ─────────────────────── */}
      <section id="demo" data-theme="dark" className="py-24 px-5 sm:px-8 bg-[#08090a] text-[#f7f8f8]">
        <div className="max-w-[1280px] mx-auto">
          <div className="max-w-3xl space-y-6">
            <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.03em] text-[#f7f8f8]">
              Your next growth opportunity might already be on your website.
            </h2>
            <p className="text-sm sm:text-base text-[#8a8f98] max-w-xl leading-relaxed">
              Understand what&apos;s working, uncover what&apos;s missing and find meaningful opportunities across traditional and AI-powered search.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/signup"
                className="px-4 py-2.5 rounded-lg bg-[#f7f8f8] hover:bg-white text-[#08090a] text-xs font-semibold transition-colors inline-flex items-center gap-1.5"
              >
                Start with OverlaySEO <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/guides"
                className="px-4 py-2.5 rounded-lg border border-white/[0.12] hover:border-white/25 text-[#f7f8f8] text-xs font-medium transition-colors"
              >
                Explore the platform
              </Link>
            </div>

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
        </div>
      </section>

      <PublicFooter showClosingCta={false} />
    </div>
  );
}

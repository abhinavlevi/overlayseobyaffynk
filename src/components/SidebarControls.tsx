'use client';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  BarChart2, Target, FileText, Sparkles, Bot, ChevronRight, Zap,
  RotateCcw, Undo2, TrendingUp, Globe, Image as ImageIcon, Link2,
  Type, Clock, Search, BrainCircuit, Eye, MousePointer2, Hash, Send, Loader2, Settings
} from 'lucide-react';
import { NodeData, ScrapedStats, ToneType, ScoreSet, SidebarTab } from '@/types/types';
import { ScoreRing, StatusBadge, ProgressiveIssueCard } from '@/components/ui/DesignSystem';
import { loadAIConfig } from '@/lib/ai/clientStorage';
import { buildDiscoverabilityChecklist } from '@/lib/seo/discoverabilityChecklist';

const ScoreBar: React.FC<{ label: string; helpText: string; value: number; delta?: number }> = ({
  label, helpText, value, delta,
}) => {
  const barColor = value >= 75 ? 'var(--status-success)' : value >= 50 ? 'var(--status-warning)' : 'var(--status-error)';
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between items-center gap-2">
        <div>
          <div className="text-xs font-medium text-[var(--text-primary)]">{label}</div>
          <div className="text-[11px] text-[var(--text-muted)]">{helpText}</div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0 tabular-nums">
          {delta !== undefined && delta !== 0 && (
            <span
              className="text-[11px] font-semibold px-1.5 py-0.5 rounded flex items-center gap-0.5"
              style={{
                color: delta > 0 ? 'var(--status-success)' : 'var(--status-error)',
                background: delta > 0 ? 'var(--status-success-bg)' : 'var(--status-error-bg)',
              }}
            >
              <TrendingUp className="w-3 h-3" />
              {delta > 0 ? `+${delta}` : delta}
            </span>
          )}
          <span className="text-xs font-bold font-mono text-[var(--text-primary)]">{value}/100</span>
        </div>
      </div>
      <div className="h-1.5 bg-[var(--bg-subtle)] rounded-full overflow-hidden border border-[var(--border-hairline)]">
        <div
          className="h-full rounded-full transition-all duration-700 ease-out"
          style={{ width: `${value}%`, background: barColor }}
        />
      </div>
    </div>
  );
};

const StatCell: React.FC<{ label: string; value: string | number; sub?: string; warn?: boolean; icon?: React.ReactNode }> = ({
  label, value, sub, warn, icon,
}) => (
  <div className="p-3 bg-[var(--bg-elevated)] border border-[var(--border-hairline)] rounded-xl">
    <div className="flex items-center gap-1.5 mb-1">
      {icon && <span className="text-[var(--text-muted)]">{icon}</span>}
      <div className="text-[11px] text-[var(--text-secondary)] font-medium">{label}</div>
    </div>
    <div
      className="text-base font-bold tabular-nums"
      style={{ color: warn ? 'var(--status-warning)' : 'var(--text-primary)' }}
    >
      {value}
    </div>
    {sub && <div className="text-[11px] text-[var(--text-muted)] mt-0.5">{sub}</div>}
  </div>
);

const TAB_CONFIG: { id: SidebarTab; label: string; icon: React.ReactNode }[] = [
  { id: 'overview', label: 'Overview', icon: <BarChart2 className="w-3.5 h-3.5" /> },
  { id: 'scores', label: 'Scores', icon: <Target className="w-3.5 h-3.5" /> },
  { id: 'pagedata', label: 'Page', icon: <FileText className="w-3.5 h-3.5" /> },
  { id: 'edit', label: 'Improve', icon: <Sparkles className="w-3.5 h-3.5" /> },
  { id: 'botview', label: 'Bot', icon: <Bot className="w-3.5 h-3.5" /> },
  { id: 'ai', label: 'Ask AI', icon: <BrainCircuit className="w-3.5 h-3.5" /> },
];

interface Props {
  hasScanned?: boolean;
  mode: 'surf' | 'audit';
  tab: SidebarTab;
  onTabChange: (tab: SidebarTab) => void;
  activeNode: NodeData | undefined;
  activeNodeId: number | null;
  activeNodes: NodeData[];
  currentStats: ScrapedStats;
  selectedTone: ToneType;
  isScanning: boolean;
  historyStackLength: number;
  currentScores: ScoreSet;
  originalScores: ScoreSet;
  deltaScores: ScoreSet;
  getNodeScore: (node?: NodeData) => number;
  onSelectTone: (tone: ToneType) => void;
  onOptimize: (nodeId: number) => void;
  onCustomEdit?: (nodeId: number, customText: string) => void;
  onRevert: (nodeId: number) => void;
  onUndo: () => void;
  onRevertAll: () => void;
  onSetActiveNode: (id: number | null) => void;
}

export const SidebarControls: React.FC<Props> = ({
  hasScanned = false, mode, tab, onTabChange, activeNode, activeNodeId, activeNodes, currentStats, selectedTone,
  isScanning, historyStackLength, currentScores, deltaScores,
  getNodeScore, onSelectTone, onOptimize, onCustomEdit, onRevert, onUndo, onRevertAll, onSetActiveNode,
}) => {
  const [editingCustom, setEditingCustom] = useState(false);
  const [customDraft, setCustomDraft] = useState('');
  const [rejectedIds, setRejectedIds] = useState<Record<number, boolean>>({});
  const [aiQuestion, setAiQuestion] = useState('');
  const [aiAnswer, setAiAnswer] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  const askAI = async (questionText: string) => {
    const q = questionText.trim();
    if (!q || aiLoading) return;
    setAiLoading(true);
    setAiError(null);
    const cfg = loadAIConfig();
    try {
      const res = await fetch('/api/ai/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'ask',
          provider: cfg.provider,
          model: cfg.model,
          apiKey: cfg.apiKey,
          question: q,
          siteContext: {
            title: currentStats.title,
            metaDescription: currentStats.metaDescription,
            canonicalUrl: currentStats.canonicalUrl,
            robotsMeta: currentStats.robotsMeta,
            scores: currentStats.scores,
            wordCount: currentStats.textWordCount,
            h1Count: currentStats.h1Count,
            h2Count: currentStats.h2Count,
            imagesCount: currentStats.imagesCount,
            missingAltCount: currentStats.missingAltCount,
            schemaTypes: currentStats.schemaTypes,
            nodes: activeNodes.map(n => ({ name: n.name, selector: n.selector, current: n.current })),
          },
        }),
      });
      const data = await res.json();
      if (data.ok) {
        setAiAnswer(data.answer);
      } else {
        setAiError(data.error || 'AI request failed.');
      }
    } catch (err: any) {
      setAiError(err?.message || 'Network error calling AI analyst.');
    } finally {
      setAiLoading(false);
    }
  };

  useEffect(() => {
    setEditingCustom(false);
    setCustomDraft(activeNode?.current || '');
  }, [activeNode?.id, activeNode?.current]);
  const s = currentStats;
  const readingTime = Math.max(1, Math.round((s.textWordCount || 0) / 200));
  const optimizedCount = activeNodes.filter(n => n.optimized).length;

  const tradScore = s.scores?.trad ?? 0;
  const aeoScore = s.scores?.aeo ?? 0;
  const geoScore = s.scores?.geo ?? 0;
  const globalScore = Math.round((tradScore + aeoScore + geoScore) / 3);

  const healthVerdict =
    globalScore >= 75
      ? 'Healthy: search engines and AI assistants can read your page clearly.'
      : globalScore >= 50
      ? 'Needs attention: some key signals are missing or unclear.'
      : 'Critical gaps: search engines and AI tools may skip or misread this page.';

  // Plain-English issues with progressive disclosure (Level 1 -> Level 2 -> Level 3)
  const plainIssues = [
    {
      key: 'title',
      severity: (s.title && s.title.length >= 30 && s.title.length <= 65) ? 'pass' as const : s.title ? 'warn' as const : 'fail' as const,
      headline: s.title ? (s.title.length < 30 ? 'Your page title is too short' : s.title.length > 65 ? 'Your page title may get cut off in Google' : 'Page title looks great') : 'Your page is missing a title',
      whyItMatters: 'The page title is the main clickable headline people see in Google search results and browser tabs.',
      recommendedFix: 'Write a clear 30–65 character title explaining what this page offers.',
      technicalDetails: s.title ? `<title>${s.title}</title> (${s.title.length} characters)` : 'No <title> element found in <head>.',
    },
    {
      key: 'meta',
      severity: (s.metaDescription && s.metaDescription.length >= 110 && s.metaDescription.length <= 160) ? 'pass' as const : s.metaDescription ? 'warn' as const : 'fail' as const,
      headline: s.metaDescription ? (s.metaDescription.length < 110 ? 'Your search summary is a bit short' : s.metaDescription.length > 160 ? 'Your search summary is too long' : 'Search summary length is ideal') : 'Your page is missing a search summary',
      whyItMatters: 'Without a summary (meta description), search engines guess what to show, which often looks messy or incomplete.',
      recommendedFix: 'Add a 110–160 character description summarizing why someone should visit this page.',
      technicalDetails: s.metaDescription ? `<meta name="description" content="${s.metaDescription}"> (${s.metaDescription.length} chars)` : 'Missing <meta name="description"> tag.',
      nodeId: 4,
    },
    {
      key: 'h1',
      severity: s.h1Count === 1 ? 'pass' as const : s.h1Count === 0 ? 'fail' as const : 'warn' as const,
      headline: s.h1Count === 1 ? 'Main page heading is clear' : s.h1Count === 0 ? 'No main headline (H1) found' : 'Multiple main headlines found',
      whyItMatters: 'Search engines and AI assistants look at the main headline first to understand what your page is about.',
      recommendedFix: 'Use one clear main headline (<h1>) near the top of your page.',
      technicalDetails: `Detected ${s.h1Count} <h1> tag(s), ${s.h2Count} <h2> tag(s), ${s.h3Count || 0} <h3> tag(s).`,
      nodeId: 1,
    },
    {
      key: 'alt',
      severity: s.missingAltCount === 0 ? 'pass' as const : 'warn' as const,
      headline: s.missingAltCount === 0 ? 'All images have descriptions' : `${s.missingAltCount} image(s) have no description`,
      whyItMatters: 'Image descriptions (alt text) help screen readers for visually impaired visitors and help Google understand your visuals.',
      recommendedFix: 'Add short, descriptive alt text to each image explaining what it shows.',
      technicalDetails: `${s.imagesCount} <img> elements total; ${s.missingAltCount} missing non-empty alt attributes.`,
    },
    {
      key: 'canonical',
      severity: s.canonicalUrl ? 'pass' as const : 'warn' as const,
      headline: s.canonicalUrl ? 'Main page address is clearly marked' : 'Main page address is not marked',
      whyItMatters: 'Search engines may get confused if the same page is reachable via multiple URLs.',
      recommendedFix: 'Add a canonical link tag pointing to the preferred URL of this page.',
      technicalDetails: s.canonicalUrl ? `<link rel="canonical" href="${s.canonicalUrl}">` : 'Missing <link rel="canonical"> tag.',
    },
    {
      key: 'schema',
      severity: s.schemaTypes?.length > 0 ? 'pass' as const : 'warn' as const,
      headline: s.schemaTypes?.length > 0 ? 'Structured business info detected' : 'Missing structured machine-readable info',
      whyItMatters: 'Structured data (JSON-LD) helps AI search engines like ChatGPT, Perplexity, and Google SGE verify facts about your business.',
      recommendedFix: 'Add appropriate JSON-LD structured data matching the content on this page.',
      technicalDetails: s.schemaTypes?.length > 0 ? `Detected @type: ${s.schemaTypes.join(', ')}` : 'No <script type="application/ld+json"> found.',
    },
  ];

  if (mode === 'surf') {
    return (
      <div className="flex flex-col h-full bg-[var(--bg-page)] transition-colors">
        <div className="flex-1 flex flex-col items-center justify-center gap-5 p-6 text-center">
          <div className="w-12 h-12 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)] flex items-center justify-center">
            <Globe className="w-5 h-5 text-[var(--text-primary)]" />
          </div>
          <div className="space-y-2 max-w-[240px]">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">You are in Surf Mode</h3>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Use the website normally, click links, scroll sections, or test how it looks on Desktop, Tablet, and Mobile.
            </p>
          </div>
          <div className="p-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-xs text-[var(--text-secondary)] leading-relaxed max-w-[250px]">
            When you are ready to inspect text or fix SEO issues, switch the top toggle to <strong className="text-[var(--text-primary)]">Audit</strong>.
          </div>
          {activeNodes.length > 0 && (
            <div className="w-full pt-2 space-y-2">
              <div className="text-[11px] font-medium text-[var(--text-muted)]">Current Page Scores</div>
              <div className="grid grid-cols-3 gap-2 tabular-nums">
                {[
                  { label: 'Google', v: tradScore },
                  { label: 'Answers', v: aeoScore },
                  { label: 'AI Overview', v: geoScore },
                ].map(item => (
                  <div key={item.label} className="p-2.5 bg-[var(--bg-elevated)] border border-[var(--border-hairline)] rounded-lg">
                    <div className="text-[11px] text-[var(--text-muted)]">{item.label}</div>
                    <div className="text-sm font-bold text-[var(--text-primary)] mt-0.5">{item.v}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full overflow-hidden bg-[var(--bg-page)] transition-colors">
      {/* Tab Bar */}
      <div className="flex items-center gap-1 px-2 py-2 border-b border-[var(--border-hairline)] bg-[var(--bg-page)] shrink-0">
        {TAB_CONFIG.map(t => (
          <button
            key={t.id}
            type="button"
            onClick={() => onTabChange(t.id)}
            className={`flex-1 flex flex-col items-center gap-1 py-1.5 rounded-lg text-center transition-colors cursor-pointer ${
              tab === t.id
                ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]'
            }`}
          >
            {t.icon}
            <span className="text-[10px] font-medium leading-none">{t.label}</span>
          </button>
        ))}
      </div>

      {/* Content */}
      {!hasScanned ? (
        <div className="flex-1 flex items-center justify-center p-6 text-center">
          <div className="space-y-3 max-w-[240px]">
            <div className="w-10 h-10 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] flex items-center justify-center mx-auto text-[var(--text-muted)]">
              <Globe className="w-5 h-5" />
            </div>
            <div className="text-xs font-semibold text-[var(--text-primary)]">
              No website scanned yet
            </div>
            <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
              Enter any website URL in the bar on the right and click <strong>Scan website</strong> to inspect real SEO, AEO, GEO, and bot-readable data.
            </p>
          </div>
        </div>
      ) : (
      <div className="flex-1 overflow-y-auto">
        {tab === 'overview' && (
          <div className="p-4 space-y-4">
            {/* Plain-English Health Summary */}
            <div className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="text-xs font-medium text-[var(--text-secondary)]">Overall Page Health</div>
                  <div className="text-2xl font-bold text-[var(--text-primary)] tabular-nums">
                    {globalScore}<span className="text-xs font-normal text-[var(--text-muted)]">/100</span>
                  </div>
                </div>
                <ScoreRing score={globalScore} size={56} stroke={5} />
              </div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{healthVerdict}</p>
              <div className="grid grid-cols-3 gap-2 pt-1 tabular-nums">
                {[
                  { label: 'Google', v: tradScore },
                  { label: 'AEO', v: aeoScore },
                  { label: 'GEO', v: geoScore },
                ].map(item => (
                  <div key={item.label} className="p-2 rounded-lg bg-[var(--bg-page)] border border-[var(--border-hairline)] text-center">
                    <div className="text-[11px] text-[var(--text-muted)]">{item.label}</div>
                    <div className="text-sm font-bold text-[var(--text-primary)]">{item.v}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Counts */}
            <div className="grid grid-cols-2 gap-2.5">
              <StatCell icon={<Type className="w-3.5 h-3.5" />} label="Words" value={s.textWordCount || 0} sub={`~${readingTime} min read`} />
              <StatCell icon={<Link2 className="w-3.5 h-3.5" />} label="Links" value={s.linksCount || 0} sub={`${s.internalLinks || 0} inside · ${s.externalLinks || 0} out`} />
              <StatCell icon={<ImageIcon className="w-3.5 h-3.5" />} label="Images" value={s.imagesCount || 0}
                sub={s.missingAltCount > 0 ? `${s.missingAltCount} need description` : 'All described'} warn={s.missingAltCount > 0} />
              <StatCell icon={<Hash className="w-3.5 h-3.5" />} label="Headings" value={`${s.h1Count} H1 · ${s.h2Count} H2`}
                sub={s.h1Count === 1 ? 'Clear structure' : 'Check main heading'} warn={s.h1Count !== 1} />
            </div>

            {/* Priority Issues (Progressive Disclosure) */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[var(--text-primary)]">What to fix first</span>
                <span className="text-[11px] text-[var(--text-muted)]">
                  {plainIssues.filter(i => i.severity !== 'pass').length} items
                </span>
              </div>
              {plainIssues.filter(i => i.severity !== 'pass').slice(0, 4).map(issue => (
                <ProgressiveIssueCard
                  key={issue.key}
                  severity={issue.severity}
                  headline={issue.headline}
                  whyItMatters={issue.whyItMatters}
                  recommendedFix={issue.recommendedFix}
                  technicalDetails={issue.technicalDetails}
                  actionLabel={issue.nodeId ? 'Improve this' : undefined}
                  onAction={issue.nodeId ? () => {
                    onSetActiveNode(issue.nodeId!);
                    onTabChange('edit');
                  } : undefined}
                />
              ))}
              {plainIssues.filter(i => i.severity !== 'pass').length === 0 && (
                <ProgressiveIssueCard
                  severity="pass"
                  headline="No critical issues found"
                  whyItMatters="All core metadata, headings, and image descriptions look solid on this page."
                  recommendedFix="Explore the Improve tab to test stronger headlines and descriptions."
                />
              )}
            </div>
          </div>
        )}

        {tab === 'scores' && (
          <div className="p-4 space-y-4">
            <div className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] space-y-4">
              <div>
                <h3 className="text-xs font-semibold text-[var(--text-primary)]">How search engines &amp; AI rate this page</h3>
                <p className="text-[11px] text-[var(--text-muted)] mt-0.5">Each score reflects technical and content readiness.</p>
              </div>
              <div className="flex justify-around py-1">
                <ScoreRing score={tradScore} size={60} stroke={5} label="Google SEO" />
                <ScoreRing score={aeoScore} size={60} stroke={5} label="AI Answers" />
                <ScoreRing score={geoScore} size={60} stroke={5} label="AI Overviews" />
              </div>
            </div>

            {activeNode && (
              <div className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] space-y-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[var(--text-primary)]">Selected: {activeNode.name}</span>
                  <code className="text-[11px] font-mono text-[var(--text-muted)]">{activeNode.selector}</code>
                </div>
                <ScoreBar
                  label="Google Search (Traditional)"
                  helpText="Keywords, clarity & metadata"
                  value={currentScores.trad}
                  delta={activeNode.optimized ? deltaScores.trad : undefined}
                />
                <ScoreBar
                  label="AI Answers (AEO)"
                  helpText="Direct answers for ChatGPT & Perplexity"
                  value={currentScores.aeo}
                  delta={activeNode.optimized ? deltaScores.aeo : undefined}
                />
                <ScoreBar
                  label="AI Overviews (GEO)"
                  helpText="Verifiable facts for Google SGE & Gemini"
                  value={currentScores.geo}
                  delta={activeNode.optimized ? deltaScores.geo : undefined}
                />
              </div>
            )}

            <div className="space-y-2">
              <div className="text-xs font-semibold text-[var(--text-primary)]">Page sections you can improve</div>
              {activeNodes.map(node => {
                const ns = getNodeScore(node);
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => { onSetActiveNode(node.id); onTabChange('edit'); }}
                    className={`w-full flex items-center justify-between p-3 rounded-xl border transition-colors cursor-pointer text-left ${
                      node.id === activeNodeId
                        ? 'bg-[var(--bg-subtle)] border-[var(--border-strong)]'
                        : 'bg-[var(--bg-elevated)] border-[var(--border-hairline)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <div className="min-w-0 pr-2">
                      <div className="text-xs font-medium text-[var(--text-primary)] truncate">{node.name}</div>
                      <div className="text-[11px] text-[var(--text-muted)] font-mono truncate">{node.selector}</div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 tabular-nums">
                      {node.optimized && <StatusBadge severity="pass" label="Improved" />}
                      <span className="text-xs font-bold text-[var(--text-primary)]">{ns}/100</span>
                      <ChevronRight className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                    </div>
                  </button>
                );
              })}
            </div>

            {(() => {
              const liveChecklist = buildDiscoverabilityChecklist({
                website: { name: currentStats.title, site_title: currentStats.title },
                latestAudit: {
                  scores: {
                    trad: currentScores?.trad ?? tradScore,
                    aeo: currentScores?.aeo ?? aeoScore,
                    geo: currentScores?.geo ?? geoScore,
                  },
                  summary: { hasSitemap: Boolean(currentStats.canonicalUrl) },
                },
                pages: [
                  {
                    url: currentStats.canonicalUrl || '/',
                    title: currentStats.title,
                    meta_description: currentStats.metaDescription,
                    word_count: currentStats.textWordCount,
                    h1_count: currentStats.h1Count,
                    schema_types: currentStats.schemaTypes || [],
                    canonical_url: currentStats.canonicalUrl || '',
                  },
                ],
              });
              return (
                <div className="p-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[var(--text-primary)]">
                      29-Point Discoverability
                    </span>
                    <span className="text-[11px] font-mono font-semibold text-emerald-500">
                      {liveChecklist.completed}/{liveChecklist.total} ({liveChecklist.percentage}%)
                    </span>
                  </div>
                  <div className="space-y-2.5">
                    {liveChecklist.categories.map((cat) => (
                      <div key={cat.name} className="space-y-1">
                        <div className="flex items-center justify-between text-[11px] font-medium text-[var(--text-secondary)]">
                          <span>{cat.name}</span>
                          <span className="font-mono">{cat.completed}/{cat.total}</span>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {cat.items.map((item) => (
                            <span
                              key={item.id}
                              title={item.detail}
                              className={`text-[10px] px-1.5 py-0.5 rounded border ${
                                item.status === 'passed'
                                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                                  : item.status === 'not_connected'
                                    ? 'border-[var(--border-hairline)] bg-[var(--bg-page)] text-[var(--text-muted)]'
                                    : 'border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400'
                              }`}
                            >
                              {item.label}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {tab === 'pagedata' && (
          <div className="p-4 space-y-4">
            <div className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] space-y-3">
              <div>
                <div className="text-[11px] font-medium text-[var(--text-muted)]">Page Title</div>
                <p className="text-xs font-medium text-[var(--text-primary)] mt-1 leading-snug">
                  {s.title || 'No page title detected'}
                </p>
              </div>
              <div className="border-t border-[var(--border-hairline)] pt-3">
                <div className="text-[11px] font-medium text-[var(--text-muted)]">Search Summary (Meta Description)</div>
                <p className="text-xs text-[var(--text-secondary)] mt-1 leading-snug">
                  {s.metaDescription || 'Missing: search engines will auto-generate a snippet.'}
                </p>
              </div>
              {s.canonicalUrl && (
                <div className="border-t border-[var(--border-hairline)] pt-3">
                  <div className="text-[11px] font-medium text-[var(--text-muted)]">Main Page Address (Canonical)</div>
                  <p className="text-xs text-[var(--text-secondary)] font-mono break-all mt-1">{s.canonicalUrl}</p>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <StatCell icon={<Clock className="w-3.5 h-3.5" />} label="Server Response" value={s.loadTime > 0 ? `${s.loadTime} ms` : 'N/A'} sub={s.loadTime < 1000 ? 'Fast response' : 'Could be faster'} warn={s.loadTime > 2000} />
              <StatCell icon={<Search className="w-3.5 h-3.5" />} label="Search Indexing" value={s.robotsMeta?.includes('noindex') ? 'Blocked' : 'Allowed'} sub={s.robotsMeta || 'index, follow'} warn={s.robotsMeta?.includes('noindex')} />
            </div>

            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-[var(--text-primary)]">All Checks</div>
              {plainIssues.map(issue => (
                <ProgressiveIssueCard
                  key={issue.key}
                  severity={issue.severity}
                  headline={issue.headline}
                  whyItMatters={issue.whyItMatters}
                  recommendedFix={issue.recommendedFix}
                  technicalDetails={issue.technicalDetails}
                />
              ))}
            </div>
          </div>
        )}

        {tab === 'edit' && (
          <div className="p-4 space-y-4">
            {activeNode ? (
              <>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-mono text-[var(--text-muted)]">
                      {activeNode.context?.sectionLabel || 'Page Content'}
                    </div>
                    <h2 className="text-sm font-semibold text-[var(--text-primary)] mt-0.5">{activeNode.name}</h2>
                    <code className="text-[11px] font-mono text-[var(--text-muted)]">{activeNode.selector}</code>
                  </div>
                  <StatusBadge
                    severity={activeNode.optimized ? 'pass' : activeNode.context?.shouldKeep ? 'pass' : 'info'}
                    label={activeNode.optimized ? 'Improved' : activeNode.context?.shouldKeep ? 'Keep as-is' : 'Original'}
                  />
                </div>

                <div className="p-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                    <span className="font-medium">Current content</span>
                    {activeNode.context && (
                      <span className="font-mono">
                        {activeNode.context.wordCount}w · target {activeNode.context.recommendedRange}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[var(--text-primary)] leading-relaxed select-all">{activeNode.current}</p>
                </div>

                {activeNode.context?.shouldKeep ? (
                  <div className="p-3.5 rounded-xl border border-[var(--status-success-border)] bg-[var(--status-success-bg)] space-y-1.5">
                    <div className="text-xs font-semibold text-[var(--status-success)]">
                      Suggested: Keep as &ldquo;{activeNode.current}&rdquo;
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                      {activeNode.context.reason}
                    </p>
                  </div>
                ) : (
                  <ProgressiveIssueCard
                    severity={activeNode.optimized ? 'pass' : 'warn'}
                    headline={activeNode.optimized ? 'Improvement applied in preview' : 'Why this can be clearer'}
                    whyItMatters={activeNode.diagnostics.original}
                    recommendedFix={activeNode.diagnostics.optimized}
                  />
                )}

                {!activeNode.context?.shouldKeep && !rejectedIds[activeNode.id] && (
                  <>
                    <div className="space-y-2">
                      <label className="text-xs font-medium text-[var(--text-secondary)] block">Writing style</label>
                      <div className="flex bg-[var(--bg-subtle)] p-1 rounded-xl border border-[var(--border-hairline)] gap-1">
                        {(['technical', 'professional', 'conversational'] as const).map(tone => (
                          <button
                            key={tone}
                            type="button"
                            onClick={() => onSelectTone(tone)}
                            className={`flex-1 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                              selectedTone === tone
                                ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)]'
                                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                            }`}
                          >
                            {tone === 'conversational' ? 'Casual' : tone.charAt(0).toUpperCase() + tone.slice(1)}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                          <BrainCircuit className="w-3.5 h-3.5" /> Suggested content
                        </span>
                        <span className="text-[11px] font-mono text-[var(--text-muted)] tabular-nums">
                          Est. {Math.round(((activeNode.variantScores?.[selectedTone]?.trad ?? 0) + (activeNode.variantScores?.[selectedTone]?.aeo ?? 0) + (activeNode.variantScores?.[selectedTone]?.geo ?? 0)) / 3)}/100
                        </span>
                      </div>
                      <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{activeNode.variants[selectedTone]}</p>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => onOptimize(activeNode.id)}
                        disabled={isScanning}
                        className="flex-1 py-2.5 px-3 bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] hover:opacity-90 disabled:opacity-40 rounded-xl text-xs font-semibold transition-opacity cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <Zap className="w-3.5 h-3.5" /> Accept (preview)
                      </button>
                      <button
                        type="button"
                        onClick={() => setRejectedIds(prev => ({ ...prev, [activeNode.id]: true }))}
                        className="px-3 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                      >
                        Reject
                      </button>
                    </div>
                  </>
                )}

                {/* Custom Inline Edit */}
                <div className="space-y-2 pt-1">
                  {editingCustom ? (
                    <div className="space-y-2 p-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)]">
                      <label className="text-[11px] font-medium text-[var(--text-secondary)] block">Edit text manually (preview only)</label>
                      <textarea
                        rows={3}
                        value={customDraft}
                        onChange={e => setCustomDraft(e.target.value)}
                        className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] p-2 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--border-strong)]"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingCustom(false)}
                          className="px-2.5 py-1 rounded-md text-xs text-[var(--text-secondary)] cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onCustomEdit?.(activeNode.id, customDraft);
                            setEditingCustom(false);
                          }}
                          className="px-3 py-1 rounded-md bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs font-semibold cursor-pointer"
                        >
                          Preview edit
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => { setCustomDraft(activeNode.current); setEditingCustom(true); }}
                      className="w-full py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] hover:border-[var(--border-strong)] text-xs font-medium text-[var(--text-primary)] transition-colors cursor-pointer"
                    >
                      Edit text manually
                    </button>
                  )}
                </div>

                <div className="flex items-center justify-center gap-4 text-xs text-[var(--text-secondary)] pt-1">
                  <button
                    type="button"
                    onClick={onUndo}
                    disabled={historyStackLength === 0}
                    className="inline-flex items-center gap-1 hover:text-[var(--text-primary)] disabled:opacity-35 cursor-pointer"
                  >
                    <Undo2 className="w-3.5 h-3.5" /> Undo
                  </button>
                  <button
                    type="button"
                    onClick={() => onRevert(activeNode.id)}
                    className="inline-flex items-center gap-1 hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Reset item
                  </button>
                  <button
                    type="button"
                    onClick={onRevertAll}
                    className="inline-flex items-center gap-1 hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Reset all ({optimizedCount})
                  </button>
                </div>
              </>
            ) : (
              <div className="text-center py-8 space-y-4">
                <div className="w-11 h-11 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)] flex items-center justify-center mx-auto">
                  <MousePointer2 className="w-5 h-5 text-[var(--text-muted)]" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-[var(--text-primary)]">Pick something to improve</p>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    Click any element on the website preview, or choose a section below:
                  </p>
                </div>
                <div className="space-y-2 text-left">
                  {activeNodes.map(node => (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => onSetActiveNode(node.id)}
                      className="w-full flex items-center justify-between p-3 bg-[var(--bg-elevated)] hover:bg-[var(--bg-subtle)] border border-[var(--border-hairline)] rounded-xl transition-colors cursor-pointer"
                    >
                      <span className="text-xs font-medium text-[var(--text-primary)] truncate">{node.name}</span>
                      <code className="font-mono text-[11px] text-[var(--text-muted)] shrink-0">{node.selector}</code>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {tab === 'botview' && (
          <div className="p-4 space-y-4">
            <div className="p-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
                <Eye className="w-3.5 h-3.5" /> How Google &amp; AI bots read this page
              </div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                Search crawlers ignore colors and animations, they read only your text, headings, links, and structured tags.
              </p>
            </div>

            <div className="p-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] font-mono text-xs space-y-2 text-[var(--text-secondary)]">
              <div><strong className="text-[var(--text-primary)]">TITLE:</strong> {s.title || 'Missing'}</div>
              <div><strong className="text-[var(--text-primary)]">SUMMARY:</strong> {s.metaDescription || 'Missing'}</div>
              <div><strong className="text-[var(--text-primary)]">CANONICAL:</strong> {s.canonicalUrl || 'Not set'}</div>
              <div><strong className="text-[var(--text-primary)]">ROBOTS:</strong> {s.robotsMeta || 'index, follow'}</div>
              <div><strong className="text-[var(--text-primary)]">H1 COUNT:</strong> {s.h1Count}</div>
              <div><strong className="text-[var(--text-primary)]">SCHEMA:</strong> {s.schemaTypes?.length > 0 ? s.schemaTypes.join(', ') : 'None'}</div>
              <div><strong className="text-[var(--text-primary)]">WORDS:</strong> {s.textWordCount}</div>
            </div>
          </div>
        )}

        {tab === 'ai' && (
          <div className="p-4 space-y-4">
            <div className="p-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                  <BrainCircuit className="w-3.5 h-3.5" /> AI Website Analyst
                </span>
                <Link href="/dashboard/settings" className="text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)] inline-flex items-center gap-1">
                  <Settings className="w-3 h-3" /> Settings
                </Link>
              </div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                Ask questions about your scanned website. Answers use your real page audit data and connected AI provider.
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[
                'What should I fix first?',
                'What is wrong with my metadata?',
                'How can I improve for AI search?',
              ].map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => { setAiQuestion(q); askAI(q); }}
                  className="text-[11px] px-2.5 py-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] hover:border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer text-left"
                >
                  {q}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                askAI(aiQuestion);
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={aiQuestion}
                onChange={(e) => setAiQuestion(e.target.value)}
                placeholder="Ask about this website..."
                className="flex-1 px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--border-strong)]"
              />
              <button
                type="submit"
                disabled={aiLoading || !aiQuestion.trim()}
                aria-label="Send question"
                className="px-3 py-2 rounded-lg bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] disabled:opacity-40 cursor-pointer"
              >
                {aiLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
              </button>
            </form>

            {aiError && (
              <div className="p-3.5 rounded-xl border border-[var(--status-error-border)] bg-[var(--status-error-bg)] space-y-2 text-xs">
                <div style={{ color: 'var(--status-error)' }} className="font-medium">{aiError}</div>
                <Link
                  href="/dashboard/settings"
                  className="inline-flex items-center gap-1 font-semibold text-[var(--text-primary)] underline underline-offset-2"
                >
                  Configure Claude, OpenAI, or Gemini in Settings →
                </Link>
              </div>
            )}

            {aiAnswer && (
              <div className="p-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] space-y-2">
                <div className="text-[11px] font-semibold text-[var(--text-muted)]">Analyst Response</div>
                <div className="text-xs text-[var(--text-primary)] leading-relaxed whitespace-pre-wrap">{aiAnswer}</div>
              </div>
            )}
          </div>
        )}
      </div>
      )}
    </div>
  );
};

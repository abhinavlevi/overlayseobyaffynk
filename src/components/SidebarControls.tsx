'use client';
import React from 'react';
import {
  BarChart2, Target, FileText, PenLine, Bot, CheckCircle2,
  AlertTriangle, XCircle, ChevronRight, Zap, Sparkles, RotateCcw,
  Undo2, TrendingUp, TrendingDown, Globe, Image as ImageIcon,
  Link2, Type, Clock, Tag, ShieldCheck, Search, BrainCircuit,
  Eye, MousePointer2, ArrowUpRight, Info, Hash
} from 'lucide-react';
import { NodeData, ScrapedStats, ToneType, ScoreSet, SidebarTab } from '@/types/types';

const ScoreRing: React.FC<{ score: number; size?: number; stroke?: number; color?: string; label?: string }> = ({
  score, size = 58, stroke = 5, color = '#10b981', label,
}) => {
  const r = (size - stroke * 2) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: 'rotate(-90deg)', position: 'absolute', inset: 0 }}>
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#18181b" strokeWidth={stroke} />
          <circle
            cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke}
            strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 0.8s cubic-bezier(0.4, 0, 0.2, 1)' }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-sm font-bold tabular-nums" style={{ color }}>{score}</span>
        </div>
      </div>
      {label && <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-widest">{label}</span>}
    </div>
  );
};

const ScoreBar: React.FC<{ label: string; value: number; delta?: number; color?: string; icon?: React.ReactNode }> = ({
  label, value, delta, color = '#10b981', icon,
}) => (
  <div className="space-y-1.5">
    <div className="flex justify-between items-center">
      <span className="text-[11px] font-semibold text-zinc-400 flex items-center gap-1.5">
        {icon && <span className="text-zinc-500">{icon}</span>}
        {label}
      </span>
      <div className="flex items-center gap-1.5">
        {delta !== undefined && delta !== 0 && (
          <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md flex items-center gap-0.5 ${
            delta > 0 ? 'text-emerald-400 bg-emerald-500/10' : 'text-rose-400 bg-rose-500/10'
          }`}>
            {delta > 0 ? <TrendingUp className="w-2.5 h-2.5" /> : <TrendingDown className="w-2.5 h-2.5" />}
            {delta > 0 ? `+${delta}` : delta}
          </span>
        )}
        <span className="text-[11px] font-black font-mono" style={{ color }}>{value}</span>
      </div>
    </div>
    <div className="h-1.5 bg-zinc-900 rounded-full overflow-hidden border border-zinc-800/60">
      <div className="h-full rounded-full transition-all duration-700 ease-out"
        style={{ width: `${value}%`, background: `linear-gradient(90deg, ${color}aa, ${color})` }} />
    </div>
  </div>
);

const IssueItem: React.FC<{ type: 'pass' | 'warn' | 'fail' | 'info'; label: string; detail?: string }> = ({ type, label, detail }) => {
  const cfg = {
    pass: { icon: <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />, color: 'text-emerald-400', bg: 'bg-emerald-500/5 border-emerald-500/15' },
    warn: { icon: <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />, color: 'text-amber-400', bg: 'bg-amber-500/5 border-amber-500/15' },
    fail: { icon: <XCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />, color: 'text-rose-400', bg: 'bg-rose-500/5 border-rose-500/15' },
    info: { icon: <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />, color: 'text-zinc-500', bg: 'bg-zinc-900/40 border-zinc-800/60' },
  }[type];
  return (
    <div className={`flex items-start gap-2 p-2.5 rounded-xl border ${cfg.bg}`}>
      <span className={cfg.color}>{cfg.icon}</span>
      <div>
        <span className="text-[11px] font-semibold text-zinc-300">{label}</span>
        {detail && <p className="text-[10px] text-zinc-500 mt-0.5 leading-snug">{detail}</p>}
      </div>
    </div>
  );
};

const StatCell: React.FC<{ label: string; value: string | number; sub?: string; warn?: boolean; icon?: React.ReactNode }> = ({
  label, value, sub, warn, icon,
}) => (
  <div className="p-2.5 bg-zinc-900/50 border border-zinc-800/50 rounded-xl hover:border-zinc-700/50 transition-colors">
    <div className="flex items-center gap-1.5 mb-1.5">
      {icon && <span className="text-zinc-600">{icon}</span>}
      <div className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold">{label}</div>
    </div>
    <div className={`text-sm font-bold tabular-nums ${warn ? 'text-amber-400' : 'text-zinc-100'}`}>{value}</div>
    {sub && <div className="text-[9px] text-zinc-500 mt-0.5 font-medium">{sub}</div>}
  </div>
);

const TAB_CONFIG: { id: SidebarTab; label: string; icon: React.ReactNode }[] = [
  { id: 'overview', label: 'Overview', icon: <BarChart2 className="w-3.5 h-3.5" /> },
  { id: 'scores', label: 'Scores', icon: <Target className="w-3.5 h-3.5" /> },
  { id: 'pagedata', label: 'Page', icon: <FileText className="w-3.5 h-3.5" /> },
  { id: 'edit', label: 'Edit', icon: <PenLine className="w-3.5 h-3.5" /> },
  { id: 'botview', label: 'Bot', icon: <Bot className="w-3.5 h-3.5" /> },
];

interface Props {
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
  onRevert: (nodeId: number) => void;
  onUndo: () => void;
  onRevertAll: () => void;
  onSetActiveNode: (id: number | null) => void;
}

export const SidebarControls: React.FC<Props> = ({
  mode, tab, onTabChange, activeNode, activeNodeId, activeNodes, currentStats, selectedTone,
  isScanning, historyStackLength, currentScores, deltaScores,
  getNodeScore, onSelectTone, onOptimize, onRevert, onUndo, onRevertAll, onSetActiveNode,
}) => {
  const s = currentStats;
  const readingTime = Math.max(1, Math.round((s.textWordCount || 0) / 200));
  const optimizedCount = activeNodes.filter(n => n.optimized).length;
  const scoreColor = (v: number) => v >= 75 ? '#10b981' : v >= 50 ? '#f59e0b' : '#ef4444';

  const tradScore = s.scores?.trad ?? 0;
  const aeoScore = s.scores?.aeo ?? 0;
  const geoScore = s.scores?.geo ?? 0;
  const globalScore = Math.round((tradScore + aeoScore + geoScore) / 3);

  const seoChecks = [
    { key: 'title', type: (s.title && s.title.length >= 30 && s.title.length <= 65) ? 'pass' as const : s.title ? 'warn' as const : 'fail' as const, label: 'Title Tag', detail: s.title ? `"${s.title.substring(0, 40)}${s.title.length > 40 ? '…' : ''}" · ${s.title.length} chars` : 'No <title> tag found' },
    { key: 'meta', type: (s.metaDescription && s.metaDescription.length >= 110 && s.metaDescription.length <= 160) ? 'pass' as const : s.metaDescription ? 'warn' as const : 'fail' as const, label: 'Meta Description', detail: s.metaDescription ? `${s.metaDescription.length} chars` : 'Missing — Google auto-generates' },
    { key: 'h1', type: s.h1Count === 1 ? 'pass' as const : s.h1Count === 0 ? 'fail' as const : 'warn' as const, label: 'H1 Tag', detail: s.h1Count === 0 ? 'No H1 found — critical issue' : s.h1Count > 1 ? `${s.h1Count} H1 tags — use exactly one` : 'Single H1 ✓' },
    { key: 'canonical', type: s.canonicalUrl ? 'pass' as const : 'warn' as const, label: 'Canonical URL', detail: s.canonicalUrl ? s.canonicalUrl.substring(0, 45) + (s.canonicalUrl.length > 45 ? '…' : '') : 'No canonical tag' },
    { key: 'viewport', type: s.hasViewport ? 'pass' as const : 'fail' as const, label: 'Viewport Meta', detail: s.hasViewport ? 'Mobile-friendly ✓' : 'Missing — mobile penalty' },
    { key: 'alt', type: s.missingAltCount === 0 ? 'pass' as const : 'warn' as const, label: 'Image Alt Text', detail: s.missingAltCount === 0 ? `All ${s.imagesCount} images have alt ✓` : `${s.missingAltCount}/${s.imagesCount} missing alt text` },
    { key: 'schema', type: s.schemaTypes?.length > 0 ? 'pass' as const : 'warn' as const, label: 'Structured Data', detail: s.schemaTypes?.length > 0 ? s.schemaTypes.join(', ') : 'No JSON-LD schema' },
    { key: 'og', type: s.openGraph?.title ? 'pass' as const : 'warn' as const, label: 'Open Graph', detail: s.openGraph?.title ? 'og:title · og:description detected' : 'No OG tags' },
  ];

  if (mode === 'surf') {
    return (
      <div className="flex flex-col h-full">
        <div className="flex items-center gap-0.5 px-2 py-2 border-b border-zinc-900 bg-zinc-950/80 shrink-0">
          {TAB_CONFIG.map(t => (
            <button key={t.id} type="button" onClick={() => onTabChange(t.id)}
              className={`flex-1 flex flex-col items-center gap-0.5 py-1.5 rounded-lg text-center transition-all cursor-pointer ${
                tab === t.id ? 'bg-zinc-800 text-zinc-100' : 'text-zinc-600 hover:text-zinc-400 hover:bg-zinc-900/50'
              }`}>
              {t.icon}
              <span className="text-[8px] font-bold uppercase tracking-wider leading-none">{t.label}</span>
            </button>
          ))}
        </div>
        <div className="flex-1 flex flex-col items-center justify-center gap-5 p-5">
          <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
            <Globe className="w-7 h-7 text-indigo-400" />
          </div>
          <div className="text-center space-y-2">
            <h3 className="text-sm font-bold text-zinc-200">Surf Mode Active</h3>
            <p className="text-[11px] text-zinc-500 leading-relaxed max-w-[210px]">
              Browse the website like a real device — click links, switch pages, scroll sections, and test Desktop/Tablet/Mobile viewports.
            </p>
            <p className="text-[10px] text-zinc-500 mt-3 px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl">
              Switch to <span className="text-emerald-400 font-bold">Audit</span> mode to inspect & rewrite SEO elements.
            </p>
          </div>
          {activeNodes.length > 0 && (
            <div className="w-full space-y-1.5 mt-2">
              <p className="text-[9px] text-zinc-600 uppercase tracking-widest font-bold text-center">Current Page Scores</p>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: 'Trad', v: tradScore, c: scoreColor(tradScore) },
                  { label: 'AEO', v: aeoScore, c: scoreColor(aeoScore) },
                  { label: 'GEO', v: geoScore, c: scoreColor(geoScore) },
                ].map(item => (
                  <div key={item.label} className="text-center p-2 bg-zinc-900/60 border border-zinc-800 rounded-xl">
                    <div className="text-[9px] text-zinc-500 uppercase font-bold">{item.label}</div>
                    <div className="text-sm font-black" style={{ color: item.c }}>{item.v}</div>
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
    <div className="flex flex-col h-full overflow-hidden bg-[#08090a]">
      <div className="flex items-center gap-0.5 px-2 py-2 border-b border-white/[0.08] bg-[#08090a] shrink-0">
        {TAB_CONFIG.map(t => (
          <button key={t.id} type="button" onClick={() => onTabChange(t.id)}
            className={`flex-1 flex flex-col items-center gap-0.5 py-1.5 rounded-lg text-center transition-colors cursor-pointer ${
              tab === t.id ? 'bg-[#18191c] text-[#f7f8f8]' : 'text-[#8a8f98] hover:text-[#f7f8f8] hover:bg-white/[0.04]'
            }`}>
            {t.icon}
            <span className="text-[9px] font-medium tracking-wide leading-none">{t.label}</span>
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto">
        {tab === 'overview' && (
          <div className="p-4 space-y-4">
            <div className="bg-gradient-to-br from-zinc-900 via-zinc-900/80 to-zinc-950 border border-zinc-800/80 rounded-2xl p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <div className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold mb-1">SEO Health</div>
                  <div className="text-3xl font-black text-zinc-100">
                    {globalScore}<span className="text-base text-zinc-600">/100</span>
                  </div>
                  <div className={`text-[10px] font-bold mt-0.5 ${globalScore >= 75 ? 'text-emerald-400' : globalScore >= 50 ? 'text-amber-400' : 'text-rose-400'}`}>
                    {globalScore >= 75 ? '✓ Good standing' : globalScore >= 50 ? '⚠ Needs attention' : '✕ Critical issues'}
                  </div>
                </div>
                <ScoreRing score={globalScore} size={64} stroke={6} color={scoreColor(globalScore)} />
              </div>
              <div className="grid grid-cols-3 gap-px bg-zinc-800 rounded-xl overflow-hidden">
                {[
                  { label: 'Traditional', v: tradScore },
                  { label: 'AEO', v: aeoScore },
                  { label: 'GEO', v: geoScore },
                ].map(item => (
                  <div key={item.label} className="bg-zinc-900 px-3 py-2 text-center">
                    <div className="text-[8px] text-zinc-500 uppercase tracking-widest font-bold">{item.label}</div>
                    <div className="text-sm font-black" style={{ color: scoreColor(item.v) }}>{item.v}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <StatCell icon={<Type className="w-3 h-3" />} label="Words" value={s.textWordCount || 0} sub={`~${readingTime} min read`} />
              <StatCell icon={<Link2 className="w-3 h-3" />} label="Links" value={s.linksCount || 0} sub={`${s.internalLinks || 0}↳ · ${s.externalLinks || 0}↗`} />
              <StatCell icon={<ImageIcon className="w-3 h-3" />} label="Images" value={s.imagesCount || 0}
                sub={s.missingAltCount > 0 ? `${s.missingAltCount} missing alt!` : 'All have alt ✓'} warn={s.missingAltCount > 0} />
              <StatCell icon={<Hash className="w-3 h-3" />} label="Headings" value={`${s.h1Count}·${s.h2Count}·${s.h3Count || 0}`}
                sub="H1 · H2 · H3" warn={s.h1Count !== 1} />
            </div>

            {activeNodes.length > 0 && (
              <div className="p-3 bg-zinc-900/50 border border-zinc-800/60 rounded-xl space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Content Nodes</span>
                  <span className="text-[10px] font-bold text-emerald-400">{optimizedCount}/{activeNodes.length} optimized</span>
                </div>
                <div className="h-1.5 bg-zinc-900 rounded-full overflow-hidden border border-zinc-800">
                  <div className="h-full bg-emerald-500 rounded-full transition-all duration-700 ease-out"
                    style={{ width: `${(optimizedCount / activeNodes.length) * 100}%` }} />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <span className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold block">Issues Found</span>
              {seoChecks.filter(c => c.type !== 'pass').slice(0, 5).map(c => (
                <IssueItem key={c.key} type={c.type} label={c.label} detail={c.detail} />
              ))}
              {seoChecks.filter(c => c.type !== 'pass').length === 0 && (
                <IssueItem type="pass" label="All checks passed!" detail="No critical SEO issues found." />
              )}
            </div>
          </div>
        )}

        {tab === 'scores' && (
          <div className="p-4 space-y-4">
            <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-4">
              <div className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold mb-4">Page-Level Engine Scores</div>
              <div className="flex items-end justify-around">
                <ScoreRing score={tradScore} size={66} stroke={6} color={scoreColor(tradScore)} label="Traditional" />
                <ScoreRing score={aeoScore} size={66} stroke={6} color={scoreColor(aeoScore)} label="AEO" />
                <ScoreRing score={geoScore} size={66} stroke={6} color={scoreColor(geoScore)} label="GEO" />
              </div>
            </div>

            {activeNode ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold">Selected Element</span>
                  <span className="font-mono text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-lg border border-emerald-500/20 truncate max-w-[140px]">
                    {activeNode.selector}
                  </span>
                </div>
                <div className="p-3 bg-zinc-900/60 border border-zinc-800 rounded-xl space-y-3">
                  <ScoreBar label="Traditional SEO" value={currentScores.trad}
                    delta={activeNode.optimized ? deltaScores.trad : undefined}
                    color="#10b981" icon={<Search className="w-3 h-3" />} />
                  <ScoreBar label="AEO · Answer Engines" value={currentScores.aeo}
                    delta={activeNode.optimized ? deltaScores.aeo : undefined}
                    color="#6366f1" icon={<BrainCircuit className="w-3 h-3" />} />
                  <ScoreBar label="GEO · Generative AI" value={currentScores.geo}
                    delta={activeNode.optimized ? deltaScores.geo : undefined}
                    color="#8b5cf6" icon={<Sparkles className="w-3 h-3" />} />
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2 py-6 text-center">
                <MousePointer2 className="w-6 h-6 text-zinc-700" />
                <p className="text-[11px] text-zinc-600">Click any element in Audit mode to inspect its scores</p>
              </div>
            )}

            <div className="space-y-1.5">
              <span className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold block">All Nodes</span>
              {activeNodes.map(node => {
                const ns = getNodeScore(node);
                const sc = scoreColor(ns);
                return (
                  <button key={node.id} type="button" onClick={() => { onSetActiveNode(node.id); onTabChange('edit'); }}
                    className={`w-full flex items-center justify-between p-2.5 rounded-xl border transition-all cursor-pointer text-left group ${
                      node.id === activeNodeId ? 'bg-zinc-800 border-zinc-700' : 'bg-zinc-900/40 border-zinc-800/60 hover:bg-zinc-900 hover:border-zinc-700'
                    }`}>
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ background: sc }} />
                      <span className="text-[11px] font-semibold text-zinc-300 truncate">{node.name}</span>
                      {node.optimized && <Zap className="w-3 h-3 text-emerald-400 shrink-0" />}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[10px] font-black font-mono w-6 text-right" style={{ color: sc }}>{ns}</span>
                      <ChevronRight className="w-3 h-3 text-zinc-700 group-hover:text-zinc-400 transition-colors" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'pagedata' && (
          <div className="p-4 space-y-4">
            <div className="space-y-1.5">
              <span className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold block">Page Identity</span>
              <div className="p-3 bg-zinc-900/60 border border-zinc-800 rounded-xl space-y-3">
                <div>
                  <div className="flex items-center gap-1.5 mb-1">
                    <Tag className="w-3 h-3 text-zinc-600" />
                    <span className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold">Title</span>
                    {s.title && <span className="text-[9px] text-zinc-500 ml-auto">{s.title.length}ch</span>}
                  </div>
                  <p className="text-[11px] text-zinc-200 leading-snug font-medium">
                    {s.title || <span className="text-rose-400 italic">Missing title tag</span>}
                  </p>
                </div>
                <div className="border-t border-zinc-800 pt-2.5">
                  <div className="flex items-center gap-1.5 mb-1">
                    <FileText className="w-3 h-3 text-zinc-600" />
                    <span className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold">Meta Description</span>
                    {s.metaDescription && <span className="text-[9px] text-zinc-500 ml-auto">{s.metaDescription.length}ch</span>}
                  </div>
                  <p className="text-[10px] text-zinc-400 leading-snug">
                    {s.metaDescription || <span className="text-rose-400 italic">Missing — Google auto-generates</span>}
                  </p>
                </div>
                {s.canonicalUrl && (
                  <div className="border-t border-zinc-800 pt-2.5">
                    <div className="flex items-center gap-1.5 mb-1">
                      <Link2 className="w-3 h-3 text-zinc-600" />
                      <span className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold">Canonical</span>
                    </div>
                    <p className="text-[10px] text-indigo-400 font-mono break-all leading-snug">{s.canonicalUrl}</p>
                  </div>
                )}
                <div className="border-t border-zinc-800 pt-2.5 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck className="w-3 h-3 text-zinc-600" />
                    <span className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold">Robots</span>
                  </div>
                  <span className="text-[10px] font-mono text-zinc-300 bg-zinc-800 px-2 py-0.5 rounded">{s.robotsMeta || 'index, follow'}</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <StatCell icon={<Link2 className="w-3 h-3" />} label="Internal" value={s.internalLinks || 0} sub="Same domain" />
              <StatCell icon={<ArrowUpRight className="w-3 h-3" />} label="External" value={s.externalLinks || 0} sub="Outbound" />
              <StatCell icon={<ImageIcon className="w-3 h-3" />} label="Images" value={s.imagesCount || 0}
                warn={s.missingAltCount > 0} sub={s.missingAltCount > 0 ? `${s.missingAltCount} no alt!` : 'All have alt ✓'} />
              <StatCell icon={<Clock className="w-3 h-3" />} label="Load Time"
                value={s.loadTime > 0 ? `${s.loadTime}ms` : 'N/A'} warn={s.loadTime > 3000}
                sub={s.loadTime < 1000 ? 'Fast ✓' : s.loadTime < 3000 ? 'Moderate' : 'Slow ⚠'} />
            </div>

            <div className="space-y-1.5">
              <span className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold block">Technical & Social</span>
              <IssueItem type={s.hasViewport ? 'pass' : 'fail'} label="Mobile Viewport" detail={s.hasViewport ? 'Viewport meta present ✓' : 'Missing'} />
              <IssueItem type={s.schemaTypes?.length > 0 ? 'pass' : 'warn'} label="JSON-LD Schema"
                detail={s.schemaTypes?.length > 0 ? s.schemaTypes.join(', ') : 'No structured data found'} />
              <IssueItem type={s.openGraph?.title ? 'pass' : 'warn'} label="Open Graph"
                detail={s.openGraph?.title ? 'og:title · og:description present' : 'No OG tags detected'} />
            </div>
          </div>
        )}

        {tab === 'edit' && (
          <div className="p-4 space-y-4">
            {activeNode ? (
              <>
                <div className="flex items-center justify-between">
                  <button type="button" onClick={() => onSetActiveNode(null)}
                    className="font-mono text-[10px] text-zinc-500 hover:text-zinc-200 flex items-center gap-1 transition-colors cursor-pointer">
                    <Eye className="w-3 h-3" /> {activeNode.selector}
                  </button>
                  <span className={`text-[9px] font-black px-2 py-0.5 rounded-full border ${
                    activeNode.optimized
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                      : 'bg-zinc-900 text-zinc-500 border-zinc-800'
                  }`}>
                    {activeNode.optimized ? '✦ Optimized' : 'Original'}
                  </span>
                </div>
                <h2 className="text-sm font-bold text-zinc-100">{activeNode.name}</h2>

                <div className="p-3 bg-zinc-900/70 border border-zinc-800 rounded-xl">
                  <div className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold mb-1.5">Current Text</div>
                  <p className="text-[11px] text-zinc-300 leading-relaxed select-all">{activeNode.current}</p>
                </div>

                <div className="space-y-2">
                  <div className="p-3 bg-rose-500/5 border border-rose-500/15 rounded-xl">
                    <div className="flex items-center gap-1.5 mb-1">
                      <XCircle className="w-3 h-3 text-rose-400" />
                      <span className="text-[9px] font-bold text-rose-400 uppercase tracking-wider">Crawler Diagnostic</span>
                    </div>
                    <p className="text-[10px] text-zinc-400 leading-relaxed">{activeNode.diagnostics.original}</p>
                  </div>
                  <div className="p-3 bg-emerald-500/5 border border-emerald-500/15 rounded-xl">
                    <div className="flex items-center gap-1.5 mb-1">
                      <Sparkles className="w-3 h-3 text-emerald-400" />
                      <span className="text-[9px] font-bold text-emerald-400 uppercase tracking-wider">AI Recommendation</span>
                    </div>
                    <p className="text-[10px] text-zinc-300 leading-relaxed">{activeNode.diagnostics.optimized}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold block">Rewrite Tone</span>
                  <div className="flex bg-zinc-900 p-1 rounded-xl border border-zinc-800 gap-1">
                    {(['technical', 'professional', 'conversational'] as const).map(tone => (
                      <button key={tone} type="button" onClick={() => onSelectTone(tone)}
                        className={`flex-1 py-1.5 text-[10px] font-bold rounded-lg capitalize transition-all cursor-pointer ${
                          selectedTone === tone ? 'bg-emerald-500 text-zinc-950 shadow-sm' : 'text-zinc-500 hover:text-zinc-200'
                        }`}>
                        {tone === 'conversational' ? 'Casual' : tone.charAt(0).toUpperCase() + tone.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-3 bg-zinc-900/60 border border-zinc-700/60 rounded-xl">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-1.5">
                      <BrainCircuit className="w-3.5 h-3.5 text-indigo-400" />
                      <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-wider">AI Rewrite Preview</span>
                    </div>
                    <div className="flex gap-2">
                      {(['trad', 'aeo', 'geo'] as const).map(k => {
                        const v = activeNode.variantScores?.[selectedTone]?.[k] ?? 0;
                        return <span key={k} className="text-[9px] font-bold font-mono" style={{ color: scoreColor(v) }}>{k.toUpperCase()}:{v}</span>;
                      })}
                    </div>
                  </div>
                  <p className="text-[11px] text-zinc-200 leading-relaxed">{activeNode.variants[selectedTone]}</p>
                </div>

                <button
                  type="button"
                  onClick={() => onOptimize(activeNode.id)}
                  disabled={isScanning}
                  className="w-full py-2.5 bg-[#f7f8f8] hover:bg-white disabled:bg-zinc-800 disabled:text-zinc-500 text-[#08090a] rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center justify-center gap-2"
                >
                  <Zap className="w-3.5 h-3.5" /> Apply AI Rewrite
                  <kbd className="text-[9px] bg-black/10 px-1.5 py-0.5 rounded font-mono">O</kbd>
                </button>

                <div className="flex items-center justify-center gap-3 text-[11px] text-zinc-500">
                  <button type="button" onClick={onUndo} disabled={historyStackLength === 0}
                    className="flex items-center gap-1 hover:text-zinc-200 transition-colors disabled:opacity-30 disabled:pointer-events-none cursor-pointer">
                    <Undo2 className="w-3 h-3" /> Undo
                  </button>
                  <span className="w-1 h-1 rounded-full bg-zinc-800" />
                  <button type="button" onClick={() => onRevert(activeNode.id)}
                    className="flex items-center gap-1 hover:text-zinc-200 transition-colors cursor-pointer">
                    <RotateCcw className="w-3 h-3" /> Reset
                  </button>
                  <span className="w-1 h-1 rounded-full bg-zinc-800" />
                  <button type="button" onClick={onRevertAll}
                    className="flex items-center gap-1 hover:text-rose-400 transition-colors cursor-pointer">
                    <RotateCcw className="w-3 h-3" /> Revert All
                  </button>
                </div>
              </>
            ) : (
              <div className="text-center py-8 space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center mx-auto">
                  <MousePointer2 className="w-5 h-5 text-zinc-600" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-bold text-zinc-300">No element selected</p>
                  <p className="text-[11px] text-zinc-500 leading-relaxed">Click any element in Audit mode or pick a node below</p>
                </div>
                <div className="space-y-1.5 text-left">
                  {activeNodes.map(node => (
                    <button key={node.id} type="button" onClick={() => onSetActiveNode(node.id)}
                      className="w-full flex items-center justify-between p-2.5 bg-zinc-900/50 hover:bg-zinc-900 border border-zinc-800 hover:border-zinc-700 rounded-xl transition-all cursor-pointer">
                      <div className="flex items-center gap-2 min-w-0">
                        {node.optimized && <Zap className="w-3 h-3 text-emerald-400 shrink-0" />}
                        <span className="text-[11px] text-zinc-300 font-medium truncate">{node.name}</span>
                      </div>
                      <span className="font-mono text-[9px] text-zinc-500 shrink-0">{node.selector}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {tab === 'botview' && (
          <div className="p-4 space-y-4">
            <div className="p-3 bg-zinc-900/60 border border-zinc-800 rounded-xl">
              <div className="flex items-center gap-2 mb-1.5">
                <Eye className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold">Crawler & LLM View</span>
              </div>
              <p className="text-[10px] text-zinc-500 leading-relaxed">
                Semantic structure extracted for Googlebot, ChatGPT Search, Perplexity, and Gemini SGE.
              </p>
            </div>

            <div className="p-3 bg-[#0d1117] border border-zinc-800 rounded-xl font-mono text-[10px] space-y-1.5 text-zinc-400">
              <div><span className="text-emerald-400">TITLE  </span>{s.title || <span className="text-rose-400">MISSING</span>}</div>
              <div><span className="text-emerald-400">META   </span>{s.metaDescription ? s.metaDescription.substring(0, 70) + '…' : <span className="text-rose-400">MISSING</span>}</div>
              <div><span className="text-emerald-400">CANON  </span>{s.canonicalUrl || <span className="text-amber-400">NOT SET</span>}</div>
              <div><span className="text-emerald-400">ROBOTS </span>{s.robotsMeta || 'index, follow'}</div>
              <div><span className="text-emerald-400">H1     </span>{s.h1Count === 1 ? <span className="text-emerald-400">1 found ✓</span> : <span className="text-rose-400">{s.h1Count} found ✗</span>}</div>
              <div><span className="text-emerald-400">SCHEMA </span>{s.schemaTypes?.length > 0 ? s.schemaTypes.join(', ') : <span className="text-amber-400">NONE</span>}</div>
              <div><span className="text-emerald-400">WORDS  </span>{s.textWordCount} tokens</div>
            </div>

            <div className="p-3 bg-indigo-950/25 border border-indigo-900/40 rounded-xl space-y-2 text-[10px]">
              <div className="flex items-center justify-between">
                <span className="text-indigo-400 font-bold uppercase tracking-wider">AEO Readiness</span>
                <span className="font-black" style={{ color: scoreColor(aeoScore) }}>{aeoScore}/100</span>
              </div>
              <p className="text-zinc-400">
                {s.h2Count >= 3 ? '✓ Structured H2 hierarchy detected' : `⚠ Only ${s.h2Count} H2 headings — add 3+ for AEO`}
              </p>
              <p className="text-zinc-400">
                {s.schemaTypes?.length > 0 ? `✓ JSON-LD: ${s.schemaTypes.join(', ')}` : '⚠ No JSON-LD entity schema detected'}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import type { WorkspaceGateContext } from '@/lib/security/studioGate';
import { StudioLockedView } from '@/components/studio/StudioLockedView';
import { DashboardSkeleton } from '@/components/ui/Skeletons';

const SerpModal = dynamic(() => import('@/components/SerpModal'), { ssr: false });
const ExportModal = dynamic(() => import('@/components/ExportModal'), { ssr: false });
import { NodeData, ScrapedStats, ToastInfo, ToneType, PageKeyType, ViewModeType, SidebarTab } from '@/types/types';
import { TopNavbar } from '@/components/TopNavbar';
import { SidebarControls } from '@/components/SidebarControls';
import { TargetCanvas } from '@/components/TargetCanvas';
import { TerminalLog } from '@/components/TerminalLog';
import { ToastFeed } from '@/components/ToastFeed';
import { buildContextRecommendation, SectionKind } from '@/lib/seo/contextEngine';

const EMPTY_STATS: ScrapedStats = {
  linksCount: 0,
  imagesCount: 0,
  missingAltCount: 0,
  h1Count: 0,
  h2Count: 0,
  h3Count: 0,
  textWordCount: 0,
  title: '',
  metaDescription: '',
  canonicalUrl: '',
  robotsMeta: '',
  schemaTypes: [],
  openGraph: { title: '', description: '', image: '' },
  twitterCard: '',
  hasViewport: false,
  hasCharset: false,
  internalLinks: 0,
  externalLinks: 0,
  loadTime: 0,
  pageSize: 0,
  scores: { trad: 0, aeo: 0, geo: 0 },
};

export default function ToolPage() {
  const router = useRouter();
  const [gate, setGate] = useState<WorkspaceGateContext | null>(null);
  const [gateLoading, setGateLoading] = useState(true);
  const [mode, setMode] = useState<ViewModeType>('audit');
  const [sidebarTab, setSidebarTab] = useState<SidebarTab>('overview');
  const [currentPage, setCurrentPage] = useState<PageKeyType>('external');
  const [urlInput, setUrlInput] = useState<string>('');
  const [externalUrl, setExternalUrl] = useState<string>('');
  const [hasScanned, setHasScanned] = useState<boolean>(false);

  const [pageStates, setPageStates] = useState<Record<string, NodeData[]>>({
    external: [],
  });

  const [pageStats, setPageStats] = useState<Record<string, ScrapedStats>>({
    external: EMPTY_STATS,
  });
  const [activeNodeId, setActiveNodeId] = useState<number | null>(null);
  const [selectedTone, setSelectedTone] = useState<ToneType>('professional');
  const [historyStack, setHistoryStack] = useState<{ states: Record<string, NodeData[]>; page: string }[]>([]);

  const [isScanning, setIsScanning] = useState(false);
  const [scanStep, setScanStep] = useState(0);
  const [activeModal, setActiveModal] = useState<'serp' | 'export' | null>(null);

  const [activityLogs, setActivityLogs] = useState<string[]>(['[Init] OverlaySEO ready: enter any URL and click Analyze.']);
  const [toasts, setToasts] = useState<ToastInfo[]>([]);
  const [hoveredNodeId, setHoveredNodeId] = useState<number | null>(null);
  const [mobilePanel, setMobilePanel] = useState<'canvas' | 'inspector'>('canvas');

  const terminalEndRef = useRef<HTMLDivElement>(null);
  const initialQueryTriggered = useRef(false);

  const addLog = useCallback((msg: string) => {
    const t = new Date().toLocaleTimeString('en-US', { hour12: false });
    setActivityLogs(prev => [...prev.slice(-150), `[${t}] ${msg}`]);
  }, []);

  const triggerToast = useCallback((message: string, type: ToastInfo['type'] = 'info') => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4200);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const activeNodes = pageStates[currentPage] ?? [];
  const activeNode = activeNodes.find(n => n.id === activeNodeId);
  const currentStats = pageStats[currentPage] ?? EMPTY_STATS;

  const getNodeScore = useCallback((node?: NodeData): number => {
    if (!node) return 0;
    const scores = node.optimized ? node.variantScores?.[selectedTone] : node.originalScores;
    if (!scores) return 0;
    return Math.round(((scores.trad || 0) + (scores.aeo || 0) + (scores.geo || 0)) / 3);
  }, [selectedTone]);

  const globalScore = activeNodes.length > 0
    ? Math.round(activeNodes.reduce((a, n) => a + getNodeScore(n), 0) / activeNodes.length)
    : 0;

  const currentScores = activeNode
    ? (activeNode.optimized
        ? (activeNode.variantScores?.[selectedTone] ?? { trad: 0, aeo: 0, geo: 0 })
        : (activeNode.originalScores ?? { trad: 0, aeo: 0, geo: 0 }))
    : { trad: 0, aeo: 0, geo: 0 };

  const originalScores = activeNode?.originalScores ?? { trad: 0, aeo: 0, geo: 0 };
  const deltaScores = {
    trad: currentScores.trad - originalScores.trad,
    aeo: currentScores.aeo - originalScores.aeo,
    geo: currentScores.geo - originalScores.geo,
  };

  const handleOptimize = useCallback((nodeId: number, tone = selectedTone) => {
    const nodes = pageStates[currentPage];
    const target = nodes?.find(n => n.id === nodeId);
    if (!target) return;
    if (target.optimized && target.current === target.variants[tone]) {
      triggerToast('Already using this variant.', 'info');
      return;
    }
    setHistoryStack(prev => [...prev, { states: JSON.parse(JSON.stringify(pageStates)), page: currentPage }]);
    setPageStates(prev => ({
      ...prev,
      [currentPage]: prev[currentPage].map(n =>
        n.id === nodeId ? { ...n, current: n.variants[tone], optimized: true } : n
      ),
    }));
    addLog(`[OPTIMIZE] "${target.name}" → ${tone} tone`);
    triggerToast(`"${target.name}" rewritten in ${tone} tone`, 'success');
  }, [pageStates, currentPage, selectedTone, addLog, triggerToast]);

  const handleUndo = useCallback(() => {
    if (historyStack.length === 0) { triggerToast('Nothing to undo.', 'warning'); return; }
    const last = historyStack[historyStack.length - 1];
    setHistoryStack(prev => prev.slice(0, -1));
    setPageStates(last.states);
    addLog('[UNDO] Reverted last change');
    triggerToast('Last change undone.', 'undo');
  }, [historyStack, addLog, triggerToast]);

  const handleRevert = useCallback((nodeId: number) => {
    setHistoryStack(prev => [...prev, { states: JSON.parse(JSON.stringify(pageStates)), page: currentPage }]);
    setPageStates(prev => ({
      ...prev,
      [currentPage]: prev[currentPage].map(n =>
        n.id === nodeId ? { ...n, current: n.original, optimized: false } : n
      ),
    }));
    addLog(`[REVERT] Node ${nodeId} reset to original`);
    triggerToast('Node reverted to original.', 'info');
  }, [pageStates, currentPage, addLog, triggerToast]);

  const handleRevertAll = useCallback(() => {
    if (!activeNodes.some(n => n.optimized)) { triggerToast('All nodes are already original.', 'warning'); return; }
    setHistoryStack(prev => [...prev, { states: JSON.parse(JSON.stringify(pageStates)), page: currentPage }]);
    setPageStates(prev => ({
      ...prev,
      [currentPage]: prev[currentPage].map(n => ({ ...n, current: n.original, optimized: false })),
    }));
    addLog('[REVERT ALL] All page nodes reset to original');
    triggerToast('All nodes reverted.', 'info');
  }, [activeNodes, pageStates, currentPage, addLog, triggerToast]);

  const handleRunScan = useCallback(async (overrideUrl?: string | unknown) => {
    if (isScanning) return;
    const raw = (typeof overrideUrl === 'string' ? overrideUrl : urlInput).trim();
    if (!raw) { triggerToast('Enter a URL first.', 'warning'); return; }

    let url = raw;
    if (!/^https?:\/\//i.test(url)) url = `https://${url}`;

    setIsScanning(true);
    setActiveNodeId(null);
    const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

    try {
      setScanStep(1);
      addLog(`[CRAWLER] Connecting → ${url}`);
      await sleep(250);

      const res = await fetch(`/api/scrape?url=${encodeURIComponent(url)}`);
      setScanStep(2);
      addLog('[PARSER] Extracting DOM & metadata…');
      await sleep(300);

      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error || `HTTP ${res.status}`);

      setScanStep(3);
      addLog('[SCORER] Evaluating Traditional, AEO & GEO signals…');
      await sleep(250);

      setScanStep(4);

      if (data.success) {
        const nodes = data.nodes.map((n: any) => ({ ...n, current: n.original, optimized: false }));
        setPageStates(prev => ({ ...prev, external: nodes }));
        setPageStats(prev => ({ ...prev, external: data.stats }));
        setCurrentPage('external');
        setExternalUrl(url);
        setUrlInput(url);
        setHasScanned(true);
        setActiveNodeId(nodes[0]?.id ?? null);

        addLog(`[DONE] ${data.domain}: ${data.stats.textWordCount} words · ${data.stats.linksCount} links · ${data.stats.imagesCount} images`);
        addLog(`[SCORES] Trad: ${data.stats.scores?.trad ?? 0} · AEO: ${data.stats.scores?.aeo ?? 0} · GEO: ${data.stats.scores?.geo ?? 0}`);
        triggerToast(`${data.domain} analyzed`, 'success');

        fetch('/api/audits', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            url,
            mode: 'quick',
            scores: data.stats.scores,
            stats: data.stats,
            h1Text: nodes[0]?.original || '',
          }),
        })
          .then(r => { if (r.ok) addLog('[CLOUD] Audit run saved to Supabase workspace.'); })
          .catch(() => {});
      } else {
        throw new Error(data.error || 'Scrape returned no data');
      }
    } catch (err: any) {
      addLog(`[ERROR] ${err.message}`);
      triggerToast('Could not scan this website right now. Check the address or try another URL.', 'warning');
    } finally {
      setScanStep(0);
      setIsScanning(false);
    }
  }, [isScanning, urlInput, addLog, triggerToast]);

  const handleNavigate = useCallback((path: PageKeyType, customUrl = '') => {
    setActiveNodeId(null);
    if (path === 'external') {
      setCurrentPage('external');
      setExternalUrl(customUrl);
      setUrlInput(customUrl);
    } else {
      setCurrentPage(path);
      const urlMap: Record<string, string> = {
        home: 'https://www.affynk.com/',
        product: 'https://www.affynk.com/product',
        pricing: 'https://www.affynk.com/pricing',
        docs: 'https://www.affynk.com/docs',
      };
      setUrlInput(urlMap[path] || '');
    }
    addLog(`[NAV] → ${customUrl || path}`);
  }, [addLog]);

  const handleIframeNodeSelected = useCallback((payload: {
    selector: string;
    text: string;
    tagName: string;
    section?: SectionKind;
    inHeader?: boolean;
    inFooter?: boolean;
    inNav?: boolean;
    inForm?: boolean;
    isButton?: boolean;
    isLink?: boolean;
  }) => {
    if (mode !== 'audit') return;
    const text = payload.text?.trim();
    if (!text || text.length < 1) return;

    const rec = buildContextRecommendation(payload);
    const dynId = 999;
    const dynNode: NodeData = {
      id: dynId,
      selector: payload.selector,
      name: rec.elementLabel,
      original: text,
      current: text,
      optimized: false,
      context: {
        elementLabel: rec.elementLabel,
        sectionLabel: rec.sectionLabel,
        wordCount: rec.wordCount,
        charCount: rec.charCount,
        recommendedRange: rec.recommendedRange,
        shouldKeep: rec.shouldKeep,
        reason: rec.reason,
      },
      originalScores: rec.shouldKeep ? { trad: 88, aeo: 84, geo: 84 } : { trad: 46, aeo: 34, geo: 24 },
      variants: rec.variants,
      variantScores: rec.variantScores,
      diagnostics: {
        original: rec.reason,
        optimized: rec.shouldKeep
          ? `Keep as "${text}". Recommended length for ${rec.elementLabel.toLowerCase()} is ${rec.recommendedRange}.`
          : `Recommended length for ${rec.elementLabel.toLowerCase()} (${rec.sectionLabel}): ${rec.recommendedRange}.`,
      },
    };

    setPageStates(prev => ({
      ...prev,
      [currentPage]: [dynNode, ...(prev[currentPage] || []).filter(n => n.id !== dynId)],
    }));
    setActiveNodeId(dynId);
    setSidebarTab('edit');
    addLog(`[INSPECT] ${rec.sectionLabel} · ${rec.elementLabel} ("${text.substring(0, 35)}")`);
    triggerToast(
      rec.shouldKeep ? `"${text.slice(0, 24)}" already looks good` : `${rec.elementLabel} captured: see Improve tab`,
      rec.shouldKeep ? 'info' : 'success'
    );
  }, [mode, currentPage, addLog, triggerToast]);

  const handleCustomEdit = useCallback((nodeId: number, customText: string) => {
    const clean = customText.trim();
    if (!clean) return;
    const nodes = pageStates[currentPage];
    const target = nodes?.find(n => n.id === nodeId);
    if (!target) return;
    setHistoryStack(prev => [...prev, { states: JSON.parse(JSON.stringify(pageStates)), page: currentPage }]);
    setPageStates(prev => ({
      ...prev,
      [currentPage]: prev[currentPage].map(n =>
        n.id === nodeId ? { ...n, current: clean, optimized: clean !== n.original } : n
      ),
    }));
    addLog(`[EDIT] Updated "${target.name}" custom copy`);
    triggerToast('Custom preview applied', 'success');
  }, [pageStates, currentPage, addLog, triggerToast]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const tag = (document.activeElement as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key >= '1' && e.key <= '5' && !isScanning && mode === 'audit') {
        const id = parseInt(e.key);
        const node = activeNodes.find(n => n.id === id);
        if (node) {
          setActiveNodeId(id);
          setSidebarTab('edit');
          addLog(`[HOTKEY] Focused node ${id}`);
        }
      }
      if (e.key.toLowerCase() === 'o' && activeNodeId !== null && !isScanning && mode === 'audit') {
        e.preventDefault();
        handleOptimize(activeNodeId);
      }
      if (e.key.toLowerCase() === 'u' && !isScanning) {
        e.preventDefault();
        handleUndo();
      }
      if (e.key === 'Escape') setActiveNodeId(null);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [activeNodes, activeNodeId, isScanning, mode, handleOptimize, handleUndo, addLog]);

  // Load backend Studio access gate before exposing Visual Studio
  useEffect(() => {
    fetch('/api/onboarding')
      .then((r) => r.json())
      .then((d) => {
        if (d?.gate) {
          setGate(d.gate);
          if (d.gate.authenticated && !d.gate.basicOnboardingCompleted) {
            router.replace('/onboarding');
          }
        }
      })
      .catch(() => {})
      .finally(() => setGateLoading(false));
  }, [router]);

  // Auto-run scan if ?url= query param is provided AND Studio is unlocked or in Read-Only Preview Mode
  const isPreviewMode = Boolean(
    gate && !gate.studioUnlocked && gate.basicOnboardingCompleted && gate.websiteUrl
  );
  const canOpenStudio = Boolean(gate?.studioUnlocked || isPreviewMode);

  useEffect(() => {
    if (!canOpenStudio || initialQueryTriggered.current) return;
    const params = new URLSearchParams(window.location.search);
    const qUrl = params.get('url') || gate?.websiteUrl;
    if (qUrl) {
      initialQueryTriggered.current = true;
      const clean = /^https?:\/\//i.test(qUrl) ? qUrl : `https://${qUrl}`;
      setUrlInput(clean);
      handleRunScan(clean);
    }
  }, [gate, canOpenStudio, handleRunScan]);

  let domain: string | undefined;
  try {
    if (urlInput) domain = new URL(urlInput.includes('://') ? urlInput : `https://${urlInput}`).hostname;
  } catch {}

  if (gateLoading) {
    return (
      <main className="min-h-screen bg-[var(--bg-page)] p-6">
        <DashboardSkeleton />
      </main>
    );
  }

  if (gate && !canOpenStudio) {
    return <StudioLockedView gate={gate} />;
  }

  return (
    <main className="h-screen bg-[var(--bg-page)] text-[var(--text-primary)] flex flex-col font-sans antialiased overflow-hidden transition-colors duration-300">
      <TopNavbar
        isScanning={isScanning}
        onOpenModal={(m) => {
          if (isPreviewMode && m === 'export') {
            triggerToast('Preview Mode: verify domain ownership in Website Settings to unlock Export & Save.', 'warning');
            return;
          }
          setActiveModal(m);
        }}
        domain={domain}
        globalScore={hasScanned && activeNodes.length > 0 ? globalScore : undefined}
      />

      {isPreviewMode && (
        <div className="px-4 py-1.5 border-b border-amber-500/30 bg-amber-500/10 text-[11px] flex flex-wrap items-center justify-between gap-2 shrink-0">
          <span className="text-[var(--text-primary)]">
            <strong className="font-semibold">Read-Only Preview Mode:</strong> Surf, inspect &amp; audit freely. Verify domain ownership to unlock Export &amp; Live Patching.
          </span>
          <a
            href="/dashboard/website#verify-domain"
            className="font-semibold underline underline-offset-2 text-[var(--text-primary)]"
          >
            Verify Domain →
          </a>
        </div>
      )}

      {/* Mobile View Switcher */}
      <div className="lg:hidden flex border-b border-[var(--border-hairline)] bg-[var(--bg-page)] px-3 py-1.5 gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => setMobilePanel('canvas')}
          className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
            mobilePanel === 'canvas' ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)]' : 'text-[var(--text-secondary)]'
          }`}
        >
          Browser Canvas
        </button>
        <button
          type="button"
          onClick={() => setMobilePanel('inspector')}
          className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
            mobilePanel === 'inspector' ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)]' : 'text-[var(--text-secondary)]'
          }`}
        >
          SEO Inspector ({globalScore}/100)
        </button>
      </div>

      <div className="flex-1 flex min-h-0 overflow-hidden">
        <aside className={`${mobilePanel === 'inspector' ? 'flex w-full' : 'hidden'} lg:flex lg:w-[340px] shrink-0 border-r border-[var(--border-hairline)] flex-col overflow-hidden bg-[var(--bg-page)] text-[var(--text-primary)]`}>
          <SidebarControls
            hasScanned={hasScanned}
            mode={mode}
            tab={sidebarTab}
            onTabChange={setSidebarTab}
            activeNode={activeNode}
            activeNodeId={activeNodeId}
            activeNodes={activeNodes}
            currentStats={currentStats}
            selectedTone={selectedTone}
            isScanning={isScanning}
            historyStackLength={historyStack.length}
            currentScores={currentScores}
            originalScores={originalScores}
            deltaScores={deltaScores}
            getNodeScore={getNodeScore}
            onSelectTone={setSelectedTone}
            onOptimize={handleOptimize}
            onCustomEdit={handleCustomEdit}
            onRevert={handleRevert}
            onUndo={handleUndo}
            onRevertAll={handleRevertAll}
            onSetActiveNode={setActiveNodeId}
          />
        </aside>

        <div className={`${mobilePanel === 'canvas' ? 'flex' : 'hidden'} lg:flex flex-1 flex-col overflow-hidden bg-[var(--bg-elevated)] p-3 gap-3 transition-colors duration-300`}>
          <div className="flex-1 min-h-0">
            <TargetCanvas
              mode={mode}
              currentPage={currentPage}
              externalUrl={externalUrl}
              urlInput={urlInput}
              isScanning={isScanning}
              scanStep={scanStep}
              activeNodeId={activeNodeId}
              hoveredNodeId={hoveredNodeId}
              activeNodes={activeNodes}
              onUrlChange={setUrlInput}
              onUrlSubmit={e => { e.preventDefault(); handleRunScan(); }}
              onToggleMode={newMode => {
                setMode(newMode);
                addLog(`[MODE] Switched to ${newMode} mode`);
              }}
              onRunScan={handleRunScan}
              onNavigate={handleNavigate}
              onSetActiveNode={setActiveNodeId}
              onSetHoveredNode={setHoveredNodeId}
              getNodeScore={getNodeScore}
              triggerToast={triggerToast}
              onIframeNodeSelected={handleIframeNodeSelected}
            />
          </div>

          <div className="h-32 shrink-0">
            <TerminalLog
              activityLogs={activityLogs}
              terminalEndRef={terminalEndRef}
              onClearLogs={() => setActivityLogs(['[Init] Log cleared.'])}
            />
          </div>
        </div>
      </div>

      <ToastFeed toasts={toasts} onDismiss={dismissToast} />

      <SerpModal
        isOpen={activeModal === 'serp'}
        onClose={() => setActiveModal(null)}
        domain={domain || 'affynk.com'}
        metaDescription={activeNodes.find(n => n.id === 4)?.current || currentStats.metaDescription || ''}
        heroHeadline={activeNodes.find(n => n.id === 1)?.current || currentStats.title || ''}
        featureDescription={activeNodes.find(n => n.id === 2)?.current || ''}
        pricingSubtext={activeNodes.find(n => n.id === 3)?.current || ''}
      />
      <ExportModal
        isOpen={activeModal === 'export'}
        onClose={() => setActiveModal(null)}
        nodeData={activeNodes}
        onAddLog={addLog}
      />
    </main>
  );
}

'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import SerpModal from '@/components/SerpModal';
import ExportModal from '@/components/ExportModal';
import { NodeData, ScrapedStats, ToastInfo, ToneType, PageKeyType, ViewModeType, SidebarTab } from '@/types/types';
import { INITIAL_STATS, INITIAL_PAGES_DATA, getExternalNodes } from '../constants';
import { TopNavbar } from '@/components/TopNavbar';
import { SidebarControls } from '@/components/SidebarControls';
import { TargetCanvas } from '@/components/TargetCanvas';
import { TerminalLog } from '@/components/TerminalLog';
import { ToastFeed } from '@/components/ToastFeed';

export default function ToolPage() {
  const [mode, setMode] = useState<ViewModeType>('audit');
  const [sidebarTab, setSidebarTab] = useState<SidebarTab>('overview');
  const [currentPage, setCurrentPage] = useState<PageKeyType>('home');
  const [urlInput, setUrlInput] = useState<string>('');
  const [externalUrl, setExternalUrl] = useState<string>('');

  const [pageStates, setPageStates] = useState<Record<string, NodeData[]>>({
    home: INITIAL_PAGES_DATA.home,
    product: INITIAL_PAGES_DATA.product,
    pricing: INITIAL_PAGES_DATA.pricing,
    docs: INITIAL_PAGES_DATA.docs,
    external: getExternalNodes('https://example.com'),
  });

  const [pageStats, setPageStats] = useState<Record<string, ScrapedStats>>(INITIAL_STATS);
  const [activeNodeId, setActiveNodeId] = useState<number | null>(1);
  const [selectedTone, setSelectedTone] = useState<ToneType>('professional');
  const [historyStack, setHistoryStack] = useState<{ states: Record<string, NodeData[]>; page: string }[]>([]);

  const [isScanning, setIsScanning] = useState(false);
  const [scanStep, setScanStep] = useState(0);
  const [activeModal, setActiveModal] = useState<'serp' | 'export' | null>(null);

  const [activityLogs, setActivityLogs] = useState<string[]>(['[Init] OverlaySEO ready — enter any URL and click Analyze.']);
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

  const activeNodes = pageStates[currentPage] ?? pageStates.home ?? [];
  const activeNode = activeNodes.find(n => n.id === activeNodeId);
  const currentStats = pageStats[currentPage] ?? INITIAL_STATS.home;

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
        setActiveNodeId(nodes[0]?.id ?? null);

        addLog(`[DONE] ${data.domain} — ${data.stats.textWordCount} words · ${data.stats.linksCount} links · ${data.stats.imagesCount} images`);
        addLog(`[SCORES] Trad: ${data.stats.scores?.trad ?? 0} · AEO: ${data.stats.scores?.aeo ?? 0} · GEO: ${data.stats.scores?.geo ?? 0}`);
        triggerToast(`${data.domain} analyzed`, 'success');
      } else {
        throw new Error(data.error || 'Scrape returned no data');
      }
    } catch (err: any) {
      addLog(`[ERROR] ${err.message}`);
      triggerToast('Could not reach site — check URL.', 'warning');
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

  const handleIframeNodeSelected = useCallback((payload: { selector: string; text: string; tagName: string }) => {
    if (mode !== 'audit') return;
    const text = payload.text?.trim();
    if (!text || text.length < 2) return;

    const dynId = 999;
    const dynNode: NodeData = {
      id: dynId,
      selector: payload.selector,
      name: `<${payload.tagName.toLowerCase()}> Live Element`,
      original: text,
      current: text,
      optimized: false,
      originalScores: { trad: 42, aeo: 30, geo: 18 },
      variants: {
        technical: `${text.substring(0, 35)} — engineered for sub-200ms query resolution with structured semantic markup.`,
        professional: `${text.substring(0, 35)} — built to drive measurable enterprise outcomes with precision targeting.`,
        conversational: `${text.substring(0, 35)} — made clear and direct so visitors immediately see the value.`,
      },
      variantScores: {
        technical: { trad: 85, aeo: 91, geo: 93 },
        professional: { trad: 90, aeo: 84, geo: 87 },
        conversational: { trad: 80, aeo: 79, geo: 82 },
      },
      diagnostics: {
        original: `Live element captured: "${text.substring(0, 60)}". Generic phrasing reduces AI citation probability.`,
        optimized: 'Entity-dense, fact-rich rewrites increase Perplexity/ChatGPT citation and Google SGE inclusion.',
      },
    };

    setPageStates(prev => ({
      ...prev,
      [currentPage]: [dynNode, ...(prev[currentPage] || []).filter(n => n.id !== dynId)],
    }));
    setActiveNodeId(dynId);
    setSidebarTab('edit');
    addLog(`[INSPECT] <${payload.tagName.toLowerCase()}> captured: "${text.substring(0, 40)}…"`);
    triggerToast('Element captured — opened in Edit tab', 'success');
  }, [mode, currentPage, addLog, triggerToast]);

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

  // Auto-run scan if ?url= query param is provided (e.g. from landing page)
  useEffect(() => {
    if (initialQueryTriggered.current) return;
    const params = new URLSearchParams(window.location.search);
    const qUrl = params.get('url');
    if (qUrl) {
      initialQueryTriggered.current = true;
      const clean = /^https?:\/\//i.test(qUrl) ? qUrl : `https://${qUrl}`;
      setUrlInput(clean);
      handleRunScan(clean);
    }
  }, [handleRunScan]);

  let domain: string | undefined;
  try {
    if (urlInput) domain = new URL(urlInput.includes('://') ? urlInput : `https://${urlInput}`).hostname;
  } catch {}

  return (
    <main className="h-screen bg-[var(--bg-page)] text-[var(--text-primary)] flex flex-col font-sans antialiased overflow-hidden transition-colors duration-300">
      <TopNavbar
        isScanning={isScanning}
        onOpenModal={m => setActiveModal(m)}
        domain={domain}
        globalScore={activeNodes.length > 0 ? globalScore : undefined}
      />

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
        <aside data-theme="dark" className={`${mobilePanel === 'inspector' ? 'flex w-full' : 'hidden'} lg:flex lg:w-[320px] shrink-0 border-r border-[var(--border-hairline)] flex-col overflow-hidden bg-[#08090a] text-[#f7f8f8]`}>
          <SidebarControls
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
            onRevert={handleRevert}
            onUndo={handleUndo}
            onRevertAll={handleRevertAll}
            onSetActiveNode={setActiveNodeId}
          />
        </aside>

        <div className={`${mobilePanel === 'canvas' ? 'flex' : 'hidden'} lg:flex flex-1 flex-col overflow-hidden bg-[var(--bg-elevated)] p-3 gap-3 transition-colors duration-300`}>
          <div data-theme="dark" className="flex-1 min-h-0">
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

'use client';
import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  ArrowLeft, ArrowRight, RotateCw, X, Zap, Globe,
  Eye, Loader2, AlertTriangle, Lock, Monitor, Tablet, Smartphone, Hash
} from 'lucide-react';
import { PageKeyType, ViewModeType, NodeData, DeviceViewport } from '@/types/types';

interface SectionLink {
  selector: string;
  label: string;
}

interface TargetCanvasProps {
  mode: ViewModeType;
  currentPage: PageKeyType;
  externalUrl: string;
  urlInput: string;
  isScanning: boolean;
  scanStep?: number;
  activeNodeId: number | null;
  hoveredNodeId: number | null;
  activeNodes: NodeData[];
  onUrlChange: (url: string) => void;
  onUrlSubmit: (e: React.FormEvent) => void;
  onToggleMode: (mode: ViewModeType) => void;
  onRunScan: (overrideUrl?: string) => void;
  onNavigate: (path: PageKeyType, customUrl?: string) => void;
  onSetActiveNode: (id: number | null) => void;
  onSetHoveredNode: (id: number | null) => void;
  getNodeScore: (node?: NodeData) => number;
  triggerToast: (msg: string, type?: 'success' | 'info' | 'warning' | 'undo') => void;
  onIframeNodeSelected?: (payload: { selector: string; text: string; tagName: string }) => void;
}

const SCAN_STEPS = ['', 'Connecting…', 'Fetching HTML…', 'Parsing DOM…', 'Scoring engines…'];

const VIEWPORT_WIDTHS: Record<DeviceViewport, string> = {
  desktop: 'w-full h-full',
  tablet: 'w-[768px] max-w-full h-full rounded-2xl border border-zinc-800 shadow-2xl',
  mobile: 'w-[390px] max-w-full h-full rounded-[2rem] border-4 border-zinc-800 shadow-2xl',
};

export const TargetCanvas: React.FC<TargetCanvasProps> = ({
  mode, urlInput, isScanning, scanStep = 0, activeNodes,
  onUrlChange, onToggleMode, onRunScan, onNavigate,
  onIframeNodeSelected,
}) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [iframeStatus, setIframeStatus] = useState<'idle' | 'loading' | 'loaded' | 'error'>('idle');
  const [iframeTitle, setIframeTitle] = useState('');
  const [iframeSrc, setIframeSrc] = useState('');
  const [urlDraft, setUrlDraft] = useState(urlInput);
  const [viewport, setViewport] = useState<DeviceViewport>('desktop');
  const [sections, setSections] = useState<SectionLink[]>([]);

  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  useEffect(() => {
    setUrlDraft(urlInput);
  }, [urlInput]);

  const buildProxy = useCallback((url: string) => (
    url ? `/api/proxy?url=${encodeURIComponent(url)}` : ''
  ), []);

  // Load iframe when urlInput changes externally (e.g. after Analyze)
  useEffect(() => {
    if (!urlInput) return;
    const src = buildProxy(urlInput);
    if (src !== iframeSrc) {
      setIframeSrc(src);
      setIframeStatus('loading');
      setSections([]);
      setHistory(prev => {
        const next = prev.slice(0, historyIndex + 1);
        next.push(urlInput);
        return next;
      });
      setHistoryIndex(prev => prev + 1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlInput]);

  const navigateTo = useCallback((url: string, addToHistory = true) => {
    let cleanUrl = url.trim();
    if (!/^https?:\/\//i.test(cleanUrl)) cleanUrl = `https://${cleanUrl}`;

    const src = buildProxy(cleanUrl);
    setIframeSrc(src);
    setIframeStatus('loading');
    setSections([]);
    setUrlDraft(cleanUrl);
    onUrlChange(cleanUrl);

    if (addToHistory) {
      setHistory(prev => {
        const next = prev.slice(0, historyIndex + 1);
        next.push(cleanUrl);
        return next;
      });
      setHistoryIndex(prev => prev + 1);
    }
  }, [buildProxy, historyIndex, onUrlChange]);

  const goBack = () => {
    const idx = historyIndex - 1;
    if (idx < 0) return;
    const url = history[idx];
    setHistoryIndex(idx);
    setIframeSrc(buildProxy(url));
    setIframeStatus('loading');
    setUrlDraft(url);
    onUrlChange(url);
  };

  const goForward = () => {
    const idx = historyIndex + 1;
    if (idx >= history.length) return;
    const url = history[idx];
    setHistoryIndex(idx);
    setIframeSrc(buildProxy(url));
    setIframeStatus('loading');
    setUrlDraft(url);
    onUrlChange(url);
  };

  const reload = () => {
    if (!iframeSrc) return;
    const current = iframeSrc;
    setIframeStatus('loading');
    setIframeSrc('');
    setTimeout(() => setIframeSrc(current), 40);
  };

  const scrollToSection = (selector: string) => {
    iframeRef.current?.contentWindow?.postMessage({ type: 'SCROLL_TO', selector }, '*');
  };

  // Sync mode to iframe
  useEffect(() => {
    if (iframeStatus === 'loaded') {
      iframeRef.current?.contentWindow?.postMessage({ type: 'SET_MODE', mode }, '*');
    }
  }, [mode, iframeStatus]);

  // Sync optimized / reverted node text to live iframe DOM
  useEffect(() => {
    if (iframeStatus !== 'loaded' || !iframeRef.current?.contentWindow) return;
    activeNodes.forEach((node) => {
      iframeRef.current?.contentWindow?.postMessage(
        { type: 'PATCH_NODE', selector: node.selector, text: node.current },
        '*'
      );
    });
  }, [activeNodes, iframeStatus]);

  // Listen for iframe bridge messages
  useEffect(() => {
    const handler = (event: MessageEvent) => {
      const { type, payload } = event.data || {};
      if (type === 'SURF_NAVIGATE' && payload?.url) {
        navigateTo(payload.url);
        onNavigate('external', payload.url);
      }
      if (type === 'PROXY_NODE_INTERCEPTED' && payload && onIframeNodeSelected) {
        onIframeNodeSelected(payload);
      }
      if (type === 'IFRAME_LOADED' && payload) {
        setIframeTitle(payload.title || '');
        if (Array.isArray(payload.sections)) {
          setSections(payload.sections);
        }
      }
    };
    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, [navigateTo, onNavigate, onIframeNodeSelected]);

  const handleIframeLoad = () => {
    setIframeStatus('loaded');
    setTimeout(() => {
      iframeRef.current?.contentWindow?.postMessage({ type: 'SET_MODE', mode }, '*');
    }, 80);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlDraft.trim()) return;
    if (mode === 'audit') {
      onRunScan(urlDraft);
    } else {
      navigateTo(urlDraft);
    }
  };

  const isEmpty = !iframeSrc;
  const isLoading = iframeStatus === 'loading';
  const canBack = historyIndex > 0;
  const canForward = historyIndex < history.length - 1;
  const isSecure = urlDraft.startsWith('https://');

  return (
    <div className="flex flex-col h-full bg-zinc-950 rounded-xl border border-zinc-800/80 overflow-hidden">
      {/* ── Browser Chrome ────────────────────────────────────────────────── */}
      <div className="flex flex-col bg-zinc-950 border-b border-zinc-800/80 shrink-0">
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 px-3 py-2">
          {/* Back / Forward / Reload */}
          <div className="flex items-center gap-0.5 shrink-0">
            <button onClick={goBack} disabled={!canBack} aria-label="Back"
              className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800/80 disabled:opacity-25 disabled:pointer-events-none transition-colors cursor-pointer">
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
            <button onClick={goForward} disabled={!canForward} aria-label="Forward"
              className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800/80 disabled:opacity-25 disabled:pointer-events-none transition-colors cursor-pointer">
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button onClick={reload} disabled={isEmpty} aria-label="Reload"
              className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800/80 disabled:opacity-25 transition-colors cursor-pointer">
              <RotateCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-emerald-400' : ''}`} />
            </button>
          </div>

          {/* Address Bar */}
          <form onSubmit={handleFormSubmit} className="flex-1 min-w-[170px]">
            <div className={`flex items-center bg-zinc-900/90 border rounded-xl px-3 py-1.5 gap-2 transition-colors ${
              iframeStatus === 'error' ? 'border-rose-500/40' : 'border-zinc-800 focus-within:border-emerald-500/40'
            }`}>
              {isLoading || isScanning ? (
                <Loader2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 animate-spin" />
              ) : iframeStatus === 'error' ? (
                <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
              ) : isSecure && iframeStatus === 'loaded' ? (
                <Lock className="w-3 h-3 text-emerald-500 shrink-0" />
              ) : (
                <Globe className="w-3.5 h-3.5 text-zinc-600 shrink-0" />
              )}
              <input
                type="text"
                value={urlDraft}
                onChange={e => setUrlDraft(e.target.value)}
                className="bg-transparent text-zinc-200 text-xs w-full outline-none font-medium placeholder:text-zinc-600 min-w-0"
                placeholder="Enter any URL (e.g. https://stripe.com)"
              />
              {iframeStatus === 'loaded' && (
                <span className="hidden md:inline-block text-[9px] font-bold text-emerald-400 shrink-0 font-mono px-1.5 py-0.5 bg-emerald-500/10 rounded border border-emerald-500/20">
                  200 OK
                </span>
              )}
              {urlDraft && (
                <button type="button" onClick={() => { setUrlDraft(''); onUrlChange(''); }}
                  className="p-0.5 text-zinc-600 hover:text-zinc-300 transition-colors shrink-0 cursor-pointer">
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          </form>

          {/* Device Viewport Switcher */}
          <div className="hidden md:flex items-center bg-zinc-900 border border-zinc-800 rounded-lg p-0.5 shrink-0">
            {([
              { id: 'desktop', icon: <Monitor className="w-3.5 h-3.5" />, label: 'Desktop' },
              { id: 'tablet', icon: <Tablet className="w-3.5 h-3.5" />, label: 'Tablet' },
              { id: 'mobile', icon: <Smartphone className="w-3.5 h-3.5" />, label: 'Mobile' },
            ] as const).map(d => (
              <button
                key={d.id}
                type="button"
                title={d.label}
                onClick={() => setViewport(d.id)}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  viewport === d.id ? 'bg-zinc-800 text-zinc-100' : 'text-zinc-600 hover:text-zinc-300'
                }`}
              >
                {d.icon}
              </button>
            ))}
          </div>

          {/* Surf / Audit Toggle */}
          <div className="flex items-center bg-[#101113] border border-white/[0.08] rounded-lg p-0.5 shrink-0">
            <button
              type="button"
              onClick={() => onToggleMode('surf')}
              className={`flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
                mode === 'surf' ? 'bg-[#f7f8f8] text-[#08090a]' : 'text-[#8a8f98] hover:text-[#f7f8f8]'
              }`}
            >
              <Globe className="w-3 h-3" /> Surf
            </button>
            <button
              type="button"
              onClick={() => onToggleMode('audit')}
              className={`flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
                mode === 'audit' ? 'bg-[#f7f8f8] text-[#08090a]' : 'text-[#8a8f98] hover:text-[#f7f8f8]'
              }`}
            >
              <Eye className="w-3 h-3" /> Audit
            </button>
          </div>

          {/* Analyze CTA */}
          <button
            type="button"
            onClick={() => onRunScan(urlDraft)}
            disabled={isScanning}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[#f7f8f8] hover:bg-white disabled:bg-zinc-800 disabled:text-zinc-500 text-[#08090a] rounded-lg text-[11px] font-semibold transition-colors shrink-0 cursor-pointer"
          >
            {isScanning ? (
              <><Loader2 className="w-3.5 h-3.5 animate-spin" />{SCAN_STEPS[scanStep] || 'Scanning…'}</>
            ) : (
              <><Zap className="w-3.5 h-3.5" /> Analyze</>
            )}
          </button>
        </div>

        {/* Mode + Section Quick-Jump Bar */}
        <div className={`flex items-center justify-between gap-3 px-4 py-1.5 text-[10px] font-medium border-t border-zinc-900 ${
          mode === 'audit' ? 'bg-emerald-950/25' : 'bg-indigo-950/20'
        }`}>
          <div className="flex items-center gap-2 shrink-0">
            <span className={`w-1.5 h-1.5 rounded-full ${mode === 'audit' ? 'bg-emerald-400 animate-pulse' : 'bg-indigo-400'}`} />
            <span className={mode === 'audit' ? 'text-emerald-400' : 'text-indigo-400'}>
              {mode === 'audit'
                ? 'Audit Mode — hover & click any element to inspect SEO/AEO/GEO'
                : 'Surf Mode — interact like a real device, click links & switch sections'}
            </span>
          </div>

          {/* Section pills */}
          {sections.length > 0 && (
            <div className="hidden md:flex items-center gap-1 overflow-x-auto max-w-[45%]">
              <Hash className="w-3 h-3 text-zinc-600 shrink-0" />
              {sections.slice(0, 6).map(sec => (
                <button
                  key={sec.selector}
                  type="button"
                  onClick={() => scrollToSection(sec.selector)}
                  className="px-2 py-0.5 rounded-md bg-zinc-900/80 hover:bg-zinc-800 border border-zinc-800 text-[9px] text-zinc-400 hover:text-zinc-200 whitespace-nowrap transition-colors cursor-pointer"
                >
                  {sec.label}
                </button>
              ))}
            </div>
          )}

          {iframeTitle && (
            <span className="text-zinc-500 truncate max-w-[180px] shrink-0">{iframeTitle}</span>
          )}
        </div>
      </div>

      {/* ── Viewport ──────────────────────────────────────────────────────── */}
      <div className="flex-1 relative min-h-0 bg-zinc-900/50 flex items-center justify-center overflow-hidden p-0">
        {isEmpty && !isScanning && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-950 gap-6 z-10 p-6">
            <div className="relative">
              <div className="w-20 h-20 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center">
                <Globe className="w-9 h-9 text-zinc-600" />
              </div>
              <div className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
                <Zap className="w-3.5 h-3.5 text-emerald-400" />
              </div>
            </div>
            <div className="text-center space-y-1.5 max-w-sm">
              <p className="text-sm font-bold text-zinc-200">Inspect & Surf Any Live Website</p>
              <p className="text-xs text-zinc-500 leading-relaxed">
                Enter any URL above and click <strong className="text-emerald-400">Analyze</strong> to run a full Traditional, AEO & GEO audit, or switch to <strong className="text-indigo-400">Surf</strong> to browse like a real device.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-2 max-w-md">
              {['https://stripe.com', 'https://linear.app', 'https://vercel.com', 'https://example.com'].map(url => (
                <button
                  key={url}
                  type="button"
                  onClick={() => {
                    setUrlDraft(url);
                    onUrlChange(url);
                    onRunScan(url);
                  }}
                  className="text-[11px] font-mono text-zinc-400 hover:text-emerald-400 border border-zinc-800 hover:border-emerald-500/30 px-3 py-1.5 rounded-xl transition-all cursor-pointer bg-zinc-900/60 hover:bg-emerald-500/5"
                >
                  {url.replace('https://', '')}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Scanline sweep overlay */}
        {isScanning && (
          <div className="absolute inset-0 z-20 pointer-events-none overflow-hidden bg-emerald-950/10">
            <div className="w-full h-24 bg-gradient-to-b from-transparent via-emerald-400/20 to-transparent animate-scanline" />
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-3 bg-zinc-950/95 border border-emerald-500/35 rounded-full px-5 py-2.5 shadow-2xl backdrop-blur-md">
              <Loader2 className="w-4 h-4 text-emerald-400 animate-spin" />
              <span className="text-xs font-bold text-emerald-400">{SCAN_STEPS[scanStep] || 'Analyzing…'}</span>
              <span className="text-[10px] text-zinc-500 font-mono">Step {scanStep}/4</span>
            </div>
          </div>
        )}

        {/* Device frame container */}
        {!isEmpty && (
          <div className={`bg-white overflow-hidden transition-all duration-300 ${VIEWPORT_WIDTHS[viewport]} ${viewport !== 'desktop' ? 'my-3' : ''}`}>
            <iframe
              ref={iframeRef}
              src={iframeSrc}
              className="w-full h-full border-0 transition-opacity duration-300"
              title="Website Preview"
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
              onLoad={handleIframeLoad}
              onError={() => setIframeStatus('error')}
              style={{ opacity: isLoading ? 0.35 : 1 }}
            />
          </div>
        )}
      </div>
    </div>
  );
};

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

const SCAN_STEPS = ['', 'Connecting…', 'Reading page…', 'Checking signals…', 'Calculating scores…'];

const VIEWPORT_WIDTHS: Record<DeviceViewport, string> = {
  desktop: 'w-full h-full',
  tablet: 'w-[768px] max-w-full h-full rounded-xl border border-[var(--border-strong)] shadow-xl',
  mobile: 'w-[390px] max-w-full h-full rounded-2xl border-4 border-[var(--border-strong)] shadow-xl',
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
  const [staticDom, setStaticDom] = useState(true);

  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  useEffect(() => {
    setUrlDraft(urlInput);
  }, [urlInput]);

  const buildProxy = useCallback((url: string, useStatic = staticDom) => (
    url ? `/api/proxy?url=${encodeURIComponent(url)}${useStatic ? '&static=1' : ''}` : ''
  ), [staticDom]);

  useEffect(() => {
    if (!urlInput) return;
    const src = buildProxy(urlInput, staticDom);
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
  }, [urlInput, staticDom]);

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

  useEffect(() => {
    if (iframeStatus === 'loaded') {
      iframeRef.current?.contentWindow?.postMessage({ type: 'SET_MODE', mode }, '*');
    }
  }, [mode, iframeStatus]);

  const patchedIdsRef = useRef<Set<number>>(new Set());
  useEffect(() => {
    if (iframeStatus !== 'loaded' || !iframeRef.current?.contentWindow) return;
    activeNodes.forEach((node) => {
      if (node.optimized || patchedIdsRef.current.has(node.id)) {
        if (node.optimized) patchedIdsRef.current.add(node.id);
        else patchedIdsRef.current.delete(node.id);
        iframeRef.current?.contentWindow?.postMessage(
          { type: 'PATCH_NODE', nodeId: node.id, selector: node.selector, text: node.current },
          '*'
        );
      }
    });
  }, [activeNodes, iframeStatus]);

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
    <div className="flex flex-col h-full bg-[var(--bg-page)] rounded-xl border border-[var(--border-hairline)] overflow-hidden transition-colors">
      {/* Browser Chrome */}
      <div className="flex flex-col bg-[var(--bg-page)] border-b border-[var(--border-hairline)] shrink-0">
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 px-3 py-2">
          {/* Back / Forward / Reload */}
          <div className="flex items-center gap-0.5 shrink-0">
            <button type="button" onClick={goBack} disabled={!canBack} aria-label="Back"
              className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] disabled:opacity-25 disabled:pointer-events-none transition-colors cursor-pointer">
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
            <button type="button" onClick={goForward} disabled={!canForward} aria-label="Forward"
              className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] disabled:opacity-25 disabled:pointer-events-none transition-colors cursor-pointer">
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button type="button" onClick={reload} disabled={isEmpty} aria-label="Reload"
              className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] disabled:opacity-25 transition-colors cursor-pointer">
              <RotateCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>

          {/* Address Bar */}
          <form onSubmit={handleFormSubmit} className="w-full sm:flex-1 min-w-0">
            <div className="flex items-center bg-[var(--bg-elevated)] border border-[var(--border-hairline)] focus-within:border-[var(--border-strong)] rounded-lg px-3 py-1.5 gap-2 transition-colors">
              {isLoading || isScanning ? (
                <Loader2 className="w-3.5 h-3.5 text-[var(--text-primary)] shrink-0 animate-spin" />
              ) : iframeStatus === 'error' ? (
                <AlertTriangle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
              ) : isSecure && iframeStatus === 'loaded' ? (
                <Lock className="w-3 h-3 text-emerald-500 shrink-0" />
              ) : (
                <Globe className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
              )}
              <input
                type="text"
                value={urlDraft}
                onChange={e => setUrlDraft(e.target.value)}
                className="bg-transparent text-[var(--text-primary)] text-xs w-full outline-none font-medium placeholder:text-[var(--text-muted)] min-w-0"
                placeholder="Enter any website URL (e.g. stripe.com)"
              />
              {urlDraft && (
                <button type="button" onClick={() => { setUrlDraft(''); onUrlChange(''); }}
                  aria-label="Clear URL"
                  className="p-0.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors shrink-0 cursor-pointer">
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          </form>

          {/* Device Viewport Switcher */}
          <div className="hidden md:flex items-center bg-[var(--bg-subtle)] border border-[var(--border-hairline)] rounded-lg p-0.5 shrink-0">
            {([
              { id: 'desktop', icon: <Monitor className="w-3.5 h-3.5" />, label: 'Desktop view' },
              { id: 'tablet', icon: <Tablet className="w-3.5 h-3.5" />, label: 'Tablet view' },
              { id: 'mobile', icon: <Smartphone className="w-3.5 h-3.5" />, label: 'Mobile view' },
            ] as const).map(d => (
              <button
                key={d.id}
                type="button"
                title={d.label}
                aria-label={d.label}
                onClick={() => setViewport(d.id)}
                className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                  viewport === d.id
                    ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {d.icon}
              </button>
            ))}
          </div>

          {/* Surf / Audit Toggle */}
          <div className="flex items-center bg-[var(--bg-subtle)] border border-[var(--border-hairline)] rounded-lg p-0.5 shrink-0">
            <button
              type="button"
              onClick={() => onToggleMode('surf')}
              className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                mode === 'surf' ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Globe className="w-3 h-3" /> Surf
            </button>
            <button
              type="button"
              onClick={() => onToggleMode('audit')}
              className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                mode === 'audit' ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Eye className="w-3 h-3" /> Audit
            </button>
          </div>

          {/* Static DOM / Live JS Toggle */}
          <button
            type="button"
            onClick={() => setStaticDom((v) => !v)}
            title="Static DOM prevents site anti-clone scripts from blocking Studio; switch to Live JS for interactive apps."
            className={`px-2.5 py-1 text-xs font-medium rounded-lg border transition-colors cursor-pointer shrink-0 ${
              staticDom
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                : 'border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
            }`}
          >
            {staticDom ? 'Static DOM' : 'Live JS'}
          </button>

          {/* Scan CTA */}
          <button
            type="button"
            onClick={() => onRunScan(urlDraft)}
            disabled={isScanning}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] hover:opacity-90 disabled:opacity-40 rounded-lg text-xs font-semibold transition-opacity shrink-0 cursor-pointer"
          >
            {isScanning ? (
              <><Loader2 className="w-3.5 h-3.5 animate-spin" />{SCAN_STEPS[scanStep] || 'Scanning…'}</>
            ) : (
              <><Zap className="w-3.5 h-3.5" /> Scan website</>
            )}
          </button>
        </div>

        {/* Helper Banner */}
        <div className="flex items-center justify-between gap-3 px-4 py-1.5 text-[11px] border-t border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]">
          <div className="flex items-center gap-2 truncate">
            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${mode === 'audit' ? 'bg-emerald-500' : 'bg-[var(--text-primary)]'}`} />
            <span className="truncate">
              {mode === 'audit'
                ? 'Audit Mode: Click any headline, paragraph, or button on the page to inspect and improve it.'
                : 'Surf Mode: Browse normally, click links, scroll sections, or switch device sizes.'}
            </span>
          </div>

          {sections.length > 0 && (
            <div className="hidden md:flex items-center gap-1 overflow-x-auto max-w-[40%] shrink-0">
              <Hash className="w-3 h-3 text-[var(--text-muted)] shrink-0" />
              {sections.slice(0, 5).map(sec => (
                <button
                  key={sec.selector}
                  type="button"
                  onClick={() => scrollToSection(sec.selector)}
                  className="px-2 py-0.5 rounded bg-[var(--bg-page)] border border-[var(--border-hairline)] text-[10px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] whitespace-nowrap cursor-pointer"
                >
                  {sec.label}
                </button>
              ))}
            </div>
          )}

          {iframeTitle && (
            <span className="text-[var(--text-muted)] truncate max-w-[160px] shrink-0 hidden sm:inline">{iframeTitle}</span>
          )}
        </div>
      </div>

      {/* Viewport */}
      <div className="flex-1 relative min-h-0 bg-[var(--bg-subtle)] flex items-center justify-center overflow-hidden">
        {isEmpty && !isScanning && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[var(--bg-page)] gap-5 z-10 p-6 text-center">
            <div className="w-14 h-14 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)] flex items-center justify-center">
              <Globe className="w-6 h-6 text-[var(--text-secondary)]" />
            </div>
            <div className="space-y-1.5 max-w-md">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">Your website overview will appear here</h2>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                Enter any website address above and click <strong>Scan website</strong> to inspect its health, see what is holding it back, and preview improvements.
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
                  className="text-xs font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-hairline)] hover:border-[var(--border-strong)] px-3 py-1.5 rounded-lg transition-colors cursor-pointer bg-[var(--bg-elevated)]"
                >
                  Try {url.replace('https://', '')}
                </button>
              ))}
            </div>
          </div>
        )}

        {isScanning && (
          <div className="absolute inset-0 z-20 pointer-events-none overflow-hidden bg-black/5">
            <div className="w-full h-20 bg-gradient-to-b from-transparent via-emerald-500/15 to-transparent animate-scanline" />
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-3 bg-[var(--bg-page)] border border-[var(--border-strong)] rounded-full px-5 py-2.5 shadow-xl">
              <Loader2 className="w-4 h-4 text-emerald-500 animate-spin" />
              <span className="text-xs font-medium text-[var(--text-primary)]">
                Checking your website… {SCAN_STEPS[scanStep] || ''}
              </span>
              <span className="text-[11px] text-[var(--text-muted)] font-mono">Step {scanStep}/4</span>
            </div>
          </div>
        )}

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

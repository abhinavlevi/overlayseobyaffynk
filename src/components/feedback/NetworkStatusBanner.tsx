'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, RefreshCw, WifiOff, X } from 'lucide-react';

export function NetworkStatusBanner() {
  const [status, setStatus] = useState<'online' | 'offline' | 'restored'>('online');
  const [checking, setChecking] = useState(false);

  const verifyServerReachable = useCallback(async () => {
    setChecking(true);
    try {
      const res = await fetch('/robots.txt', { method: 'HEAD', cache: 'no-store' });
      if (res.ok) {
        setStatus((prev) => (prev === 'offline' ? 'restored' : 'online'));
      } else {
        setStatus('offline');
      }
    } catch {
      setStatus('offline');
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!navigator.onLine) {
      setStatus('offline');
    }

    const onOffline = () => setStatus('offline');
    const onOnline = () => {
      // Do not trust navigator.onLine alone — verify the server is actually reachable
      verifyServerReachable();
    };

    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);
    return () => {
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('online', onOnline);
    };
  }, [verifyServerReachable]);

  if (status === 'online') return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[90] w-[calc(100%-2rem)] max-w-md rounded-xl border border-[var(--border-strong)] bg-[var(--bg-page)] shadow-xl px-4 py-3 flex items-center justify-between gap-3 text-xs"
    >
      {status === 'offline' ? (
        <>
          <div className="flex items-center gap-2.5 min-w-0">
            <WifiOff className="w-4 h-4 shrink-0" style={{ color: 'var(--status-warning)' }} />
            <div className="min-w-0">
              <div className="font-semibold text-[var(--text-primary)]">Connection lost</div>
              <div className="text-[11px] text-[var(--text-secondary)] truncate">
                Check your internet connection. Local edits are preserved.
              </div>
            </div>
          </div>
          <button
            type="button"
            disabled={checking}
            onClick={verifyServerReachable}
            className="px-3 py-1.5 rounded-lg bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-[11px] font-semibold shrink-0 inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3 h-3 ${checking ? 'animate-spin' : ''}`} />
            Retry
          </button>
        </>
      ) : (
        <>
          <div className="flex items-center gap-2.5 min-w-0">
            <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: 'var(--status-success)' }} />
            <div className="min-w-0">
              <div className="font-semibold text-[var(--text-primary)]">Connection restored</div>
              <div className="text-[11px] text-[var(--text-secondary)] truncate">
                You&apos;re back online. Retry any interrupted action.
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setStatus('online')}
            aria-label="Dismiss"
            className="text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </>
      )}
    </div>
  );
}

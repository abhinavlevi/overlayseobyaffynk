'use client';

import React, { createContext, useCallback, useContext, useState } from 'react';
import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';

export type ToastTone = 'success' | 'error' | 'warning' | 'info';

interface ToastItem {
  id: string;
  tone: ToastTone;
  title: string;
  description?: string;
}

interface ToastContextValue {
  notify: (opts: { tone?: ToastTone; title: string; description?: string; durationMs?: number }) => void;
  dismiss: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return {
      notify: () => {},
      dismiss: () => {},
    };
  }
  return ctx;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    ({
      tone = 'info',
      title,
      description,
      durationMs = 4500,
    }: {
      tone?: ToastTone;
      title: string;
      description?: string;
      durationMs?: number;
    }) => {
      const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, tone, title, description }]);
      if (durationMs > 0) {
        setTimeout(() => {
          setToasts((prev) => prev.filter((t) => t.id !== id));
        }, durationMs);
      }
    },
    []
  );

  return (
    <ToastContext.Provider value={{ notify, dismiss }}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 w-full max-w-sm px-4 sm:px-0 pointer-events-none"
      >
        {toasts.map((t) => {
          const Icon =
            t.tone === 'success'
              ? CheckCircle2
              : t.tone === 'error' || t.tone === 'warning'
              ? AlertTriangle
              : Info;
          const colorVar =
            t.tone === 'success'
              ? 'var(--status-success)'
              : t.tone === 'error'
              ? 'var(--status-error)'
              : t.tone === 'warning'
              ? 'var(--status-warning)'
              : 'var(--text-primary)';
          return (
            <div
              key={t.id}
              role="status"
              className="pointer-events-auto rounded-xl border border-[var(--border-strong)] bg-[var(--bg-page)] shadow-lg p-3.5 flex items-start gap-2.5 text-xs"
            >
              <Icon className="w-4 h-4 shrink-0 mt-0.5" style={{ color: colorVar }} />
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-[var(--text-primary)]">{t.title}</div>
                {t.description && (
                  <div className="text-[11px] text-[var(--text-secondary)] mt-0.5 leading-snug">{t.description}</div>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismiss(t.id)}
                aria-label="Dismiss notification"
                className="text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

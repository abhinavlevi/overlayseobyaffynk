'use client';
import React, { useEffect, useRef } from 'react';
import { Terminal, Trash2, ChevronRight } from 'lucide-react';

interface TerminalLogProps {
  activityLogs: string[];
  terminalEndRef: React.RefObject<HTMLDivElement | null>;
  onClearLogs: () => void;
}

export const TerminalLog: React.FC<TerminalLogProps> = ({ activityLogs, terminalEndRef, onClearLogs }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [activityLogs]);

  return (
    <div className="h-full flex flex-col bg-[var(--bg-page)] border border-[var(--border-hairline)] rounded-xl overflow-hidden transition-colors">
      <div className="flex items-center justify-between px-3.5 py-2 border-b border-[var(--border-hairline)] bg-[var(--bg-elevated)] shrink-0">
        <div className="flex items-center gap-2">
          <Terminal className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
          <span className="text-[11px] font-semibold text-[var(--text-secondary)]">Activity Log</span>
        </div>
        <button
          type="button"
          onClick={onClearLogs}
          className="flex items-center gap-1 text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
        >
          <Trash2 className="w-3 h-3" /> Clear
        </button>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-1 font-mono">
        {activityLogs.length === 0 ? (
          <div className="text-[11px] text-[var(--text-muted)] italic">No activity yet.</div>
        ) : (
          activityLogs.map((log, i) => {
            const isError = log.includes('[ERROR]');
            const isSuccess = log.includes('[DONE]') || log.includes('[OPTIMIZE]') || log.includes('[EXPORT]');
            return (
              <div key={i} className="flex items-start gap-1.5">
                <ChevronRight className="w-3 h-3 text-[var(--text-muted)] shrink-0 mt-0.5" />
                <span
                  className="text-[11px] leading-relaxed break-all"
                  style={{
                    color: isError
                      ? 'var(--status-error)'
                      : isSuccess
                      ? 'var(--status-success)'
                      : 'var(--text-secondary)',
                  }}
                >
                  {log}
                </span>
              </div>
            );
          })
        )}
        <div ref={terminalEndRef} />
      </div>
    </div>
  );
};

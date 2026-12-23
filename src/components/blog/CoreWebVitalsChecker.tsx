'use client';

import React, { useState } from 'react';
import { Gauge } from 'lucide-react';

type Status = 'Good' | 'Needs improvement' | 'Poor';

function getLcpStatus(v: number): Status {
  if (v <= 2.5) return 'Good';
  if (v <= 4.0) return 'Needs improvement';
  return 'Poor';
}

function getInpStatus(v: number): Status {
  if (v <= 200) return 'Good';
  if (v <= 500) return 'Needs improvement';
  return 'Poor';
}

function getClsStatus(v: number): Status {
  if (v <= 0.1) return 'Good';
  if (v <= 0.25) return 'Needs improvement';
  return 'Poor';
}

function badgeClasses(status: Status): string {
  if (status === 'Good') return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30';
  if (status === 'Needs improvement') return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30';
  return 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30';
}

export function CoreWebVitalsChecker() {
  const [lcp, setLcp] = useState(1.8);
  const [inp, setInp] = useState(140);
  const [cls, setCls] = useState(0.05);

  const lcpStatus = getLcpStatus(lcp);
  const inpStatus = getInpStatus(inp);
  const clsStatus = getClsStatus(cls);
  const allGood = lcpStatus === 'Good' && inpStatus === 'Good' && clsStatus === 'Good';

  return (
    <div className="p-5 sm:p-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Gauge className="w-4 h-4 text-emerald-500" />
          <h3 className="text-base font-semibold text-[var(--text-primary)]">
            Interactive Core Web Vitals threshold checker
          </h3>
        </div>
        <span
          className={`text-xs font-medium px-2.5 py-1 rounded-full border ${
            allGood
              ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
              : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30'
          }`}
        >
          {allGood ? 'Passes Core Web Vitals thresholds' : 'Optimization needed'}
        </span>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="cwv-lcp" className="text-xs font-semibold text-[var(--text-primary)]">
              LCP (seconds)
            </label>
            <span className={`text-[11px] font-medium px-2 py-0.5 rounded border ${badgeClasses(lcpStatus)}`}>
              {lcpStatus}
            </span>
          </div>
          <input
            id="cwv-lcp"
            type="range"
            min="0.5"
            max="6.0"
            step="0.1"
            value={lcp}
            onChange={(e) => setLcp(Number(e.target.value))}
            className="w-full accent-emerald-500 cursor-pointer"
          />
          <div className="flex justify-between text-xs font-mono text-[var(--text-muted)]">
            <span>{lcp.toFixed(1)}s</span>
            <span>Good: &le; 2.5s</span>
          </div>
        </div>

        <div className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="cwv-inp" className="text-xs font-semibold text-[var(--text-primary)]">
              INP (milliseconds)
            </label>
            <span className={`text-[11px] font-medium px-2 py-0.5 rounded border ${badgeClasses(inpStatus)}`}>
              {inpStatus}
            </span>
          </div>
          <input
            id="cwv-inp"
            type="range"
            min="40"
            max="800"
            step="10"
            value={inp}
            onChange={(e) => setInp(Number(e.target.value))}
            className="w-full accent-sky-500 cursor-pointer"
          />
          <div className="flex justify-between text-xs font-mono text-[var(--text-muted)]">
            <span>{inp}ms</span>
            <span>Good: &le; 200ms</span>
          </div>
        </div>

        <div className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="cwv-cls" className="text-xs font-semibold text-[var(--text-primary)]">
              CLS (score)
            </label>
            <span className={`text-[11px] font-medium px-2 py-0.5 rounded border ${badgeClasses(clsStatus)}`}>
              {clsStatus}
            </span>
          </div>
          <input
            id="cwv-cls"
            type="range"
            min="0"
            max="0.5"
            step="0.01"
            value={cls}
            onChange={(e) => setCls(Number(e.target.value))}
            className="w-full accent-violet-500 cursor-pointer"
          />
          <div className="flex justify-between text-xs font-mono text-[var(--text-muted)]">
            <span>{cls.toFixed(2)}</span>
            <span>Good: &le; 0.10</span>
          </div>
        </div>
      </div>
    </div>
  );
}

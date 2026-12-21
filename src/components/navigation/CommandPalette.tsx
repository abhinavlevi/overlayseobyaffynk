'use client';

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import {
  Search,
  LayoutDashboard,
  Sparkles,
  Wrench,
  FileBarChart2,
  Activity,
  Plug,
  User,
  Sun,
  Moon,
  ArrowRight,
  Clock,
  Command,
  Compass,
  Lightbulb,
  X,
} from 'lucide-react';
import { useTheme } from '@/components/ThemeProvider';

export interface CommandItem {
  id: string;
  label: string;
  description: string;
  category: 'Navigation' | 'Workspace' | 'Tools' | 'Preferences';
  keywords?: string[];
  href?: string;
  shortcut?: string;
  icon: React.ComponentType<{ className?: string }>;
  perform?: () => void;
}

const RECENT_STORAGE_KEY = 'overlayseo:recent-commands:v1';
const MAX_RECENT = 4;

function loadRecentIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(RECENT_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function saveRecentId(id: string): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const prev = loadRecentIds().filter((item) => item !== id);
    const next = [id, ...prev].slice(0, MAX_RECENT);
    window.localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next));
    return next;
  } catch {
    return [];
  }
}

export function CommandPaletteTrigger({
  className = '',
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  const [isMac, setIsMac] = useState(true);

  useEffect(() => {
    setIsMac(
      typeof navigator !== 'undefined' &&
        /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent)
    );
  }, []);

  const openPalette = () => {
    window.dispatchEvent(new CustomEvent('overlayseo:open-command-palette'));
  };

  return (
    <button
      type="button"
      onClick={openPalette}
      aria-label="Open Quick Actions (Command+K)"
      className={`inline-flex items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-elevated)] transition-colors motion-reduce:transition-none focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 ${
        compact ? 'h-8 px-2.5 text-xs' : 'h-9 px-3 text-xs'
      } ${className}`}
    >
      <Search className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
      {!compact && <span className="hidden sm:inline">Quick actions</span>}
      <kbd className="hidden md:inline-flex items-center gap-0.5 rounded border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[var(--text-muted)]">
        {isMac ? (
          <>
            <Command className="w-2.5 h-2.5" />K
          </>
        ) : (
          'Ctrl+K'
        )}
      </kbd>
    </button>
  );
}

export function CommandPalette() {
  const router = useRouter();
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [recentIds, setRecentIds] = useState<string[]>([]);

  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const items: CommandItem[] = useMemo(
    () => [
      {
        id: 'nav-dashboard',
        label: 'Dashboard Overview',
        description: 'View connected website health, scores, and audit summary',
        category: 'Navigation',
        href: '/dashboard',
        shortcut: 'G D',
        keywords: ['home', 'overview', 'metrics', 'health'],
        icon: LayoutDashboard,
      },
      {
        id: 'nav-website',
        label: 'Website & Verification',
        description: 'Inspect primary root domain, DNS/HTML/Meta verification, and crawled pages',
        category: 'Navigation',
        href: '/dashboard/website',
        keywords: ['domain', 'verify', 'pages', 'discovery'],
        icon: Compass,
      },
      {
        id: 'nav-audit',
        label: 'Website Audit',
        description: 'Run live crawls and inspect Traditional SEO, AEO, and GEO scores',
        category: 'Tools',
        href: '/dashboard/audit',
        keywords: ['audit', 'crawl', 'seo', 'aeo', 'geo'],
        icon: Activity,
      },
      {
        id: 'nav-readiness',
        label: 'AI Search Readiness',
        description: 'Check 8-dimension AI readiness progress toward 90% Studio unlock',
        category: 'Workspace',
        href: '/dashboard/readiness',
        keywords: ['readiness', '90%', 'onboarding', 'unlock'],
        icon: Lightbulb,
      },
      {
        id: 'nav-reports',
        label: 'Audit History & Reports',
        description: 'Inspect saved audit runs and workspace score history',
        category: 'Workspace',
        href: '/dashboard/reports',
        keywords: ['reports', 'history', 'audits', 'exports'],
        icon: FileBarChart2,
      },
      {
        id: 'nav-agents',
        label: 'AI Agents & Automations',
        description: 'Run SEO, Technical, AEO & GEO agents and review approvals',
        category: 'Tools',
        href: '/dashboard/agents',
        shortcut: 'G A',
        keywords: ['ai', 'agent', 'approvals', 'automations', 'memory', 'assistant'],
        icon: Sparkles,
      },
      {
        id: 'nav-studio',
        label: 'Open Visual Studio',
        description: 'Inspect live pages, run Surf/Audit mode, and edit SEO/AEO/GEO',
        category: 'Tools',
        href: '/dashboard/tool',
        shortcut: 'G S',
        keywords: ['studio', 'inspector', 'surf', 'audit', 'editor'],
        icon: Sparkles,
      },
      {
        id: 'nav-workspace-settings',
        label: 'Workspace Administration',
        description: 'Manage workspace, team, ABAC permissions, billing, and audit logs',
        category: 'Workspace',
        href: '/dashboard/workspace',
        keywords: ['team', 'members', 'rbac', 'abac', 'billing', 'permissions', 'audit logs'],
        icon: Plug,
      },
      {
        id: 'nav-onboarding',
        label: 'Website Onboarding',
        description: 'Connect a website or update business, audience, and brand voice',
        category: 'Workspace',
        href: '/onboarding',
        keywords: ['connect', 'domain', 'brand', 'audience'],
        icon: Compass,
      },
      {
        id: 'nav-guides',
        label: 'Documentation & Guides',
        description: 'Read OverlaySEO setup guides for SEO, AEO, and GEO',
        category: 'Navigation',
        href: '/guides',
        keywords: ['docs', 'help', 'guides', 'learn'],
        icon: Wrench,
      },
      {
        id: 'nav-blog',
        label: 'Blog & Research',
        description: 'Read SEO, AEO, GEO & AI search visibility playbooks',
        category: 'Navigation',
        href: '/blog',
        keywords: ['blog', 'articles', 'seo vs aeo vs geo', 'chatgpt', 'perplexity', 'ai overviews'],
        icon: Wrench,
      },
      {
        id: 'nav-account',
        label: 'Account & Workspace Center',
        description: 'Manage profile, AI providers, MCP tokens, and exports',
        category: 'Preferences',
        href: '/dashboard/account',
        keywords: ['profile', 'mcp', 'ai', 'providers', 'tokens', 'files'],
        icon: User,
      },
      {
        id: 'nav-settings',
        label: 'Workspace Settings',
        description: 'Configure workspace preferences and connected settings',
        category: 'Preferences',
        href: '/dashboard/settings',
        keywords: ['settings', 'preferences', 'workspace'],
        icon: Plug,
      },
      {
        id: 'pref-toggle-theme',
        label: theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode',
        description: 'Toggle between light and dark interface themes',
        category: 'Preferences',
        keywords: ['theme', 'dark', 'light', 'appearance'],
        icon: theme === 'dark' ? Sun : Moon,
        perform: () => {
          toggleTheme();
        },
      },
    ],
    [theme, toggleTheme]
  );

  const openModal = useCallback(() => {
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    setRecentIds(loadRecentIds());
    setQuery('');
    setActiveIndex(0);
    setOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setOpen(false);
    setQuery('');
    setTimeout(() => {
      previousFocusRef.current?.focus?.();
    }, 0);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (open) {
          closeModal();
        } else {
          openModal();
        }
      }
    };

    const handleCustomOpen = () => openModal();

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('overlayseo:open-command-palette', handleCustomOpen);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('overlayseo:open-command-palette', handleCustomOpen);
    };
  }, [open, openModal, closeModal]);

  useEffect(() => {
    if (open) {
      requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
    }
  }, [open]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => {
      const hay = `${item.label} ${item.description} ${item.category} ${(item.keywords || []).join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
  }, [items, query]);

  const recentItems = useMemo(() => {
    if (query.trim()) return [];
    return recentIds
      .map((id) => items.find((item) => item.id === id))
      .filter((item): item is CommandItem => Boolean(item));
  }, [recentIds, items, query]);

  const flatSelectable = useMemo(() => {
    if (query.trim()) return filteredItems;
    const recentSet = new Set(recentItems.map((r) => r.id));
    const remaining = filteredItems.filter((item) => !recentSet.has(item.id));
    return [...recentItems, ...remaining];
  }, [query, filteredItems, recentItems]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const executeItem = useCallback(
    (item: CommandItem) => {
      setRecentIds(saveRecentId(item.id));
      closeModal();
      if (item.perform) {
        item.perform();
      } else if (item.href && item.href !== pathname) {
        router.push(item.href);
      }
    },
    [closeModal, pathname, router]
  );

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      closeModal();
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (flatSelectable.length > 0) {
        setActiveIndex((prev) => (prev + 1) % flatSelectable.length);
      }
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (flatSelectable.length > 0) {
        setActiveIndex((prev) => (prev - 1 + flatSelectable.length) % flatSelectable.length);
      }
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      const target = flatSelectable[activeIndex];
      if (target) {
        executeItem(target);
      }
    }
  };

  useEffect(() => {
    if (!open || !listRef.current) return;
    const activeEl = listRef.current.querySelector(`[data-command-index="${activeIndex}"]`);
    if (activeEl && 'scrollIntoView' in activeEl) {
      (activeEl as HTMLElement).scrollIntoView({ block: 'nearest' });
    }
  }, [activeIndex, open]);

  if (!open) return null;

  const grouped: { heading: string; items: CommandItem[] }[] = [];
  if (!query.trim() && recentItems.length > 0) {
    grouped.push({ heading: 'Recent', items: recentItems });
  }
  const recentIdSet = new Set(recentItems.map((r) => r.id));
  const categories: CommandItem['category'][] = ['Tools', 'Navigation', 'Workspace', 'Preferences'];
  for (const cat of categories) {
    const catItems = filteredItems.filter(
      (item) => item.category === cat && (query.trim() ? true : !recentIdSet.has(item.id))
    );
    if (catItems.length > 0) {
      grouped.push({ heading: cat, items: catItems });
    }
  }

  let runningIndex = -1;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4 bg-black/50 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Quick Actions Command Palette"
      onClick={closeModal}
    >
      <div
        className="w-full max-w-xl rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-page)] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--border-hairline)]">
          <Search className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder="Search pages, tools, or actions..."
            aria-label="Search quick actions"
            className="flex-1 bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="p-1 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <kbd className="hidden sm:inline-flex items-center rounded border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-muted)]">
            ESC
          </kbd>
        </div>

        {/* Results */}
        <div ref={listRef} className="max-h-[55vh] overflow-y-auto p-2 space-y-3">
          {flatSelectable.length === 0 ? (
            <div className="py-10 px-4 text-center">
              <p className="text-sm font-medium text-[var(--text-primary)]">
                No matching actions for &ldquo;{query}&rdquo;
              </p>
              <p className="text-xs text-[var(--text-muted)] mt-1">
                Try searching for Studio, Dashboard, Reports, or Theme.
              </p>
            </div>
          ) : (
            grouped.map((group) => (
              <div key={group.heading}>
                <div className="flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  {group.heading === 'Recent' && <Clock className="w-3 h-3" />}
                  <span>{group.heading}</span>
                </div>
                <div className="space-y-0.5 mt-0.5">
                  {group.items.map((item) => {
                    runningIndex += 1;
                    const idx = runningIndex;
                    const isActive = idx === activeIndex;
                    const Icon = item.icon;
                    const isCurrentRoute = item.href && item.href === pathname;

                    return (
                      <button
                        key={`${group.heading}-${item.id}`}
                        type="button"
                        data-command-index={idx}
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => executeItem(item)}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors motion-reduce:transition-none ${
                          isActive
                            ? 'bg-emerald-500/10 text-[var(--text-primary)] border border-emerald-500/30'
                            : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] border border-transparent'
                        }`}
                      >
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border ${
                            isActive
                              ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-500'
                              : 'bg-[var(--bg-elevated)] border-[var(--border-hairline)] text-[var(--text-muted)]'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-[var(--text-primary)] truncate">
                              {item.label}
                            </span>
                            {isCurrentRoute && (
                              <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-[var(--bg-elevated)] text-[var(--text-muted)] border border-[var(--border-hairline)]">
                                Current
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[var(--text-muted)] truncate">
                            {item.description}
                          </p>
                        </div>
                        <ArrowRight
                          className={`w-3.5 h-3.5 shrink-0 transition-opacity ${
                            isActive ? 'opacity-100 text-emerald-500' : 'opacity-0'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer hints */}
        <div className="flex items-center justify-between px-4 py-2.5 border-t border-[var(--border-hairline)] bg-[var(--bg-elevated)]/60 text-[11px] text-[var(--text-muted)]">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-[var(--border-hairline)] bg-[var(--bg-page)] px-1 py-0.5 font-mono text-[10px]">
                ↑↓
              </kbd>
              Navigate
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-[var(--border-hairline)] bg-[var(--bg-page)] px-1 py-0.5 font-mono text-[10px]">
                ↵
              </kbd>
              Open
            </span>
          </div>
          <span>OverlaySEO Quick Actions</span>
        </div>
      </div>
    </div>
  );
}

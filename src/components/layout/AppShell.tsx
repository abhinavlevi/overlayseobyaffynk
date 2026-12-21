'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Activity,
  BookOpen,
  Bot,
  CheckCircle2,
  ChevronRight,
  Compass,
  ExternalLink,
  FileBarChart2,
  FolderOpen,
  Globe,
  LayoutDashboard,
  Lock,
  LogOut,
  Loader2,
  Menu,
  Newspaper,
  PanelLeftClose,
  PanelLeftOpen,
  Plug,
  ShieldAlert,
  Sliders,
  Sparkles,
  X,
} from 'lucide-react';
import { AffynkLogo } from '@/components/AffynkLogo';
import { ThemeToggle } from '@/components/ThemeToggle';
import { CommandPaletteTrigger } from '@/components/navigation/CommandPalette';
import { WorkspaceSwitcher } from '@/components/layout/WorkspaceSwitcher';
import { createSupabaseBrowserClient, isSupabaseConfigured } from '@/lib/supabase/client';

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  exact?: boolean;
  badge?: 'locked' | 'ready' | null;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

const STORAGE_KEY_DEFAULT = 'overlayseo:sidebar-collapsed:v1';

function getUserStorageKey(userId: string | null): string {
  return userId ? `overlayseo:sidebar-collapsed:${userId}` : STORAGE_KEY_DEFAULT;
}

function readLocalCollapsed(userId: string | null): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const raw =
      window.localStorage.getItem(getUserStorageKey(userId)) ??
      window.localStorage.getItem(STORAGE_KEY_DEFAULT);
    return raw === 'true';
  } catch {
    return false;
  }
}

function writeLocalCollapsed(userId: string | null, collapsed: boolean) {
  if (typeof window === 'undefined') return;
  try {
    const val = collapsed ? 'true' : 'false';
    window.localStorage.setItem(STORAGE_KEY_DEFAULT, val);
    if (userId) {
      window.localStorage.setItem(getUserStorageKey(userId), val);
    }
  } catch {}
}

export function AppShell({
  title,
  subtitle,
  workspaceName,
  activeDomain,
  domainVerified,
  studioUnlocked,
  contentWidth = 'standard',
  headerActions,
  children,
}: {
  title: string;
  subtitle?: string;
  workspaceName?: string;
  activeDomain?: string;
  domainVerified?: boolean;
  studioUnlocked?: boolean;
  contentWidth?: 'standard' | 'wide' | 'full';
  headerActions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [collapsed, setCollapsed] = useState<boolean>(() => readLocalCollapsed(null));
  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const mobileMenuBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setPendingHref(null);
  }, [pathname]);

  const navGroups: NavGroup[] = [
    {
      label: 'Main',
      items: [
        { label: 'Overview', href: '/dashboard', icon: LayoutDashboard, exact: true },
        { label: 'Website', href: '/dashboard/website', icon: Globe },
      ],
    },
    {
      label: 'Analyze',
      items: [
        { label: 'Website Audit', href: '/dashboard/audit', icon: Activity },
        { label: 'AI Search Readiness', href: '/dashboard/readiness', icon: Sparkles },
      ],
    },
    {
      label: 'Optimize',
      items: [
        { label: 'AI Agents', href: '/dashboard/agents', icon: Bot },
        {
          label: 'Visual Studio',
          href: '/dashboard/tool',
          icon: Compass,
          badge: typeof studioUnlocked === 'boolean' ? (studioUnlocked ? 'ready' : 'locked') : null,
        },
        { label: 'Brand Knowledge', href: '/onboarding', icon: BookOpen },
      ],
    },
    {
      label: 'Monitor',
      items: [
        { label: 'Audit History & Reports', href: '/dashboard/reports', icon: FileBarChart2 },
      ],
    },
    {
      label: 'Platform',
      items: [
        { label: 'Workspace Settings', href: '/dashboard/workspace', icon: Sliders },
        { label: 'AI & MCP Settings', href: '/dashboard/settings', icon: Plug },
      ],
    },
    {
      label: 'Account',
      items: [{ label: 'Profile & Files', href: '/dashboard/account', icon: FolderOpen }],
    },
  ];

  // Hydrate authenticated user & reconcile per-user sidebar preference from Supabase
  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    let cancelled = false;

    createSupabaseBrowserClient()
      .auth.getUser()
      .then(({ data }) => {
        if (cancelled || !data.user) return;
        setUserId(data.user.id);
        setUserEmail(data.user.email ?? null);
        // Apply per-user local storage immediately if present
        const userLocal = window.localStorage.getItem(getUserStorageKey(data.user.id));
        if (userLocal !== null) {
          setCollapsed(userLocal === 'true');
        }
      })
      .catch(() => {});

    fetch('/api/profile')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (cancelled || !d?.ok) return;
        const serverPref = d.preferences?.sidebar_collapsed;
        if (typeof serverPref === 'boolean') {
          setCollapsed(serverPref);
          writeLocalCollapsed(d.profile?.id || null, serverPref);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  const toggleCollapsed = useCallback(() => {
    setCollapsed((prev) => {
      const next = !prev;
      writeLocalCollapsed(userId, next);
      // Persist to Supabase only when user explicitly toggles
      fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sidebar_collapsed: next }),
      }).catch(() => {});
      return next;
    });
  }, [userId]);

  // Keyboard shortcut Cmd+\ or Ctrl+\ to toggle sidebar
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === '\\') {
        e.preventDefault();
        toggleCollapsed();
      }
      if (e.key === 'Escape' && mobileNavOpen) {
        setMobileNavOpen(false);
        mobileMenuBtnRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [toggleCollapsed, mobileNavOpen]);

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    if (!mobileNavOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileNavOpen]);

  const handleSignOut = async () => {
    if (!isSupabaseConfigured() || signingOut) return;
    setSigningOut(true);
    try {
      await createSupabaseBrowserClient().auth.signOut();
      router.push('/login');
    } catch {
      setSigningOut(false);
    }
  };

  const isRouteActive = (item: NavItem) => {
    if (item.exact) return pathname === item.href;
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  };

  // Build breadcrumbs from pathname
  const breadcrumbs = React.useMemo(() => {
    const crumbs: Array<{ label: string; href: string }> = [{ label: 'Dashboard', href: '/dashboard' }];
    if (pathname === '/dashboard') return crumbs;
    for (const g of navGroups) {
      for (const item of g.items) {
        if (pathname === item.href || (!item.exact && pathname.startsWith(`${item.href}/`))) {
          if (item.href !== '/dashboard') {
            crumbs.push({ label: item.label, href: item.href });
          }
          return crumbs;
        }
      }
    }
    crumbs.push({ label: title, href: pathname });
    return crumbs;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, title]);

  const widthClass =
    contentWidth === 'full'
      ? 'max-w-none'
      : contentWidth === 'wide'
      ? collapsed
        ? 'max-w-[1540px]'
        : 'max-w-[1440px]'
      : collapsed
      ? 'max-w-[1360px]'
      : 'max-w-[1160px]';

  const renderSidebarContent = (isCollapsed: boolean, isMobile = false) => (
    <div className={`flex flex-col h-full justify-between ${isCollapsed && !isMobile ? 'p-2.5' : 'p-4'}`}>
      <div className="space-y-5 overflow-y-auto overflow-x-hidden pr-0.5">
        {/* Brand + Collapse Toggle */}
        <div
          className={`flex items-center pt-1 ${
            isCollapsed && !isMobile ? 'flex-col gap-3 justify-center' : 'justify-between px-1.5'
          }`}
        >
          <Link
            href="/dashboard"
            aria-label="OverlaySEO Dashboard"
            className="inline-flex items-center"
          >
            <AffynkLogo
              size={20}
              variant="auto"
              showWordmark={!isCollapsed || isMobile}
              showSubtext={!isCollapsed || isMobile}
            />
          </Link>
          {!isMobile && (
            <button
              type="button"
              onClick={toggleCollapsed}
              aria-expanded={!isCollapsed}
              aria-label={isCollapsed ? 'Expand sidebar (Cmd+\\)' : 'Collapse sidebar (Cmd+\\)'}
              title={isCollapsed ? 'Expand sidebar (Cmd+\\)' : 'Collapse sidebar (Cmd+\\)'}
              className="p-1.5 rounded-lg border border-transparent hover:border-[var(--border-hairline)] hover:bg-[var(--bg-page)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              {isCollapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
            </button>
          )}
        </div>

        {/* Workspace / Website Context */}
        {(workspaceName || activeDomain) && (
          <WorkspaceSwitcher
            workspaceName={workspaceName}
            activeDomain={activeDomain}
            domainVerified={domainVerified}
            collapsed={isCollapsed && !isMobile}
          />
        )}

        {/* Navigation Groups */}
        <nav aria-label="Application navigation" className="space-y-4">
          {navGroups.map((group) => (
            <div key={group.label} className="space-y-1">
              {(!isCollapsed || isMobile) && (
                <div className="px-2.5 text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
                  {group.label}
                </div>
              )}
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = isRouteActive(item);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      title={isCollapsed && !isMobile ? item.label : undefined}
                      aria-label={item.label}
                      aria-current={active ? 'page' : undefined}
                      onClick={() => {
                        if (item.href !== pathname) setPendingHref(item.href);
                        setMobileNavOpen(false);
                      }}
                      className={`group relative flex items-center ${
                        isCollapsed && !isMobile ? 'justify-center px-2 py-2.5' : 'justify-between px-2.5 py-2'
                      } rounded-xl text-xs font-medium transition-all motion-reduce:transition-none active:scale-[0.98] ${
                        active
                          ? 'bg-[var(--bg-page)] text-[var(--text-primary)] border border-[var(--border-hairline)] shadow-xs'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-page)]/60 border border-transparent'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2.5 min-w-0">
                        {pendingHref === item.href ? (
                          <Loader2 className="w-4 h-4 shrink-0 animate-spin text-emerald-500" />
                        ) : (
                          <Icon className="w-4 h-4 shrink-0" />
                        )}
                        {(!isCollapsed || isMobile) && <span className="truncate">{item.label}</span>}
                      </span>
                      {(!isCollapsed || isMobile) && (
                        <span className="flex items-center gap-1 shrink-0">
                          {item.badge === 'locked' && (
                            <Lock className="w-3 h-3 text-amber-500" aria-label="Locked" />
                          )}
                          {active && <ChevronRight className="w-3.5 h-3.5 text-[var(--text-muted)]" />}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      {/* Bottom User & Utility Section */}
      <div className="space-y-1.5 pt-3 border-t border-[var(--border-hairline)]">
        <Link
          href="/blog"
          target="_blank"
          rel="noopener noreferrer"
          title={isCollapsed && !isMobile ? 'Blog' : undefined}
          aria-label="Blog"
          className={`flex items-center ${
            isCollapsed && !isMobile ? 'justify-center p-2.5' : 'justify-between px-2.5 py-2'
          } rounded-xl text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-page)]/60 transition-colors`}
        >
          <span className="inline-flex items-center gap-2">
            <Newspaper className="w-3.5 h-3.5 shrink-0" />
            {(!isCollapsed || isMobile) && <span>Blog</span>}
          </span>
          {(!isCollapsed || isMobile) && <ChevronRight className="w-3 h-3 text-[var(--text-muted)]" />}
        </Link>

        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          title={isCollapsed && !isMobile ? 'Public Website' : undefined}
          aria-label="Public Website"
          className={`flex items-center ${
            isCollapsed && !isMobile ? 'justify-center p-2.5' : 'justify-between px-2.5 py-2'
          } rounded-xl text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-page)]/60 transition-colors`}
        >
          <span className="inline-flex items-center gap-2">
            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            {(!isCollapsed || isMobile) && <span>Public Website</span>}
          </span>
          {(!isCollapsed || isMobile) && <ChevronRight className="w-3 h-3 text-[var(--text-muted)]" />}
        </Link>

        {(!isCollapsed || isMobile) && userEmail && (
          <div className="px-2.5 py-1 text-[11px] text-[var(--text-muted)] truncate font-mono">
            {userEmail}
          </div>
        )}

        <button
          type="button"
          onClick={handleSignOut}
          disabled={signingOut}
          title={isCollapsed && !isMobile ? 'Sign out' : undefined}
          aria-label="Sign out"
          className={`w-full flex items-center ${
            isCollapsed && !isMobile ? 'justify-center p-2.5' : 'gap-2 px-2.5 py-2'
          } rounded-xl text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-page)]/60 transition-colors cursor-pointer disabled:opacity-50`}
        >
          {signingOut ? (
            <Loader2 className="w-3.5 h-3.5 shrink-0 animate-spin" />
          ) : (
            <LogOut className="w-3.5 h-3.5 shrink-0" />
          )}
          {(!isCollapsed || isMobile) && <span>{signingOut ? 'Signing out…' : 'Sign out'}</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[var(--bg-page)] text-[var(--text-primary)] font-sans antialiased">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 border-r border-[var(--border-hairline)] bg-[var(--bg-elevated)]/70 sticky top-0 h-screen transition-[width] duration-200 ease-out motion-reduce:transition-none ${
          collapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        {renderSidebarContent(collapsed, false)}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileNavOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => {
              setMobileNavOpen(false);
              mobileMenuBtnRef.current?.focus();
            }}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-68 max-w-[82vw] h-full bg-[var(--bg-elevated)] border-r border-[var(--border-hairline)] shadow-2xl">
            <button
              type="button"
              onClick={() => {
                setMobileNavOpen(false);
                mobileMenuBtnRef.current?.focus();
              }}
              aria-label="Close navigation"
              className="absolute top-4 right-3 p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            {renderSidebarContent(false, true)}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-14 border-b border-[var(--border-hairline)] bg-[var(--bg-page)]/90 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              ref={mobileMenuBtnRef}
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden p-2 -ml-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--text-primary)] cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <nav aria-label="Breadcrumb" className="hidden sm:flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                {breadcrumbs.map((crumb, idx) => (
                  <React.Fragment key={crumb.href}>
                    {idx > 0 && <span>/</span>}
                    {idx === breadcrumbs.length - 1 ? (
                      <span className="font-medium text-[var(--text-primary)] truncate">{crumb.label}</span>
                    ) : (
                      <Link href={crumb.href} className="hover:text-[var(--text-primary)] transition-colors">
                        {crumb.label}
                      </Link>
                    )}
                  </React.Fragment>
                ))}
              </nav>
              <div className="text-sm font-semibold tracking-tight truncate sm:hidden">{title}</div>
              {subtitle && (
                <div className="text-[11px] text-[var(--text-muted)] truncate hidden md:block">
                  {subtitle}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <CommandPaletteTrigger />
            {headerActions}
            <ThemeToggle compact />
          </div>
        </header>

        <main className={`flex-1 px-4 sm:px-8 py-8 ${widthClass} w-full mx-auto`}>
          {children}
        </main>
      </div>
    </div>
  );
}

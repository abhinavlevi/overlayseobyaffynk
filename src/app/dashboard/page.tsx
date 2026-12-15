'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Compass,
  Edit3,
  Globe,
  Loader2,
  Lock,
  Send,
  Sparkles,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { ScoreRing, StatusBadge } from '@/components/ui/DesignSystem';
import { EmptyState } from '@/components/ui/StateCards';
import { DashboardSkeleton } from '@/components/ui/Skeletons';
import { OnboardingProgressTracker } from '@/components/onboarding/OnboardingProgressTracker';
import { DomainVerificationCard } from '@/components/onboarding/DomainVerificationCard';
import { DiscoverabilityChecklistCard } from '@/components/seo/DiscoverabilityChecklistCard';
import type { DiscoverabilityChecklistSummary } from '@/lib/seo/discoverabilityChecklist';
import type { WorkspaceGateContext } from '@/lib/security/studioGate';

interface DashboardData {
  authenticated: boolean;
  userFirstName?: string;
  workspaceName?: string;
  website?: {
    id: string;
    domain: string;
    root_url: string;
    name: string;
    favicon_url?: string;
    detected_platform?: string;
    onboarding_completed?: boolean;
    last_crawled_at?: string;
    verified?: boolean;
    verification_token?: string;
    verification_method?: string;
    verified_at?: string;
    verification_error?: string;
  } | null;
  gate?: WorkspaceGateContext;
  discoverabilityChecklist?: DiscoverabilityChecklistSummary | null;
  brand?: {
    niche?: string;
    business_description?: string;
    tone_styles?: string[];
    tone_style?: string;
    seo_goals?: string[];
    target_keywords?: string[];
  } | null;
  audience?: {
    primary_audience?: string;
    customer_type?: string;
  } | null;
  readiness?: {
    overall_score: number;
    state: string;
  } | null;
  latestAudit?: {
    scores?: { overall?: number; trad?: number; aeo?: number; geo?: number };
    pages_discovered?: number;
    completed_at?: string;
  } | null;
  pagesCount?: number;
  nextSteps?: Array<{
    id: string;
    title: string;
    reason: string;
    href: string;
    cta: string;
  }>;
}

const SUGGESTED_QUESTIONS = [
  'What have you learned about my website?',
  'What should I fix first?',
  'Which pages need the most attention?',
  'How can I improve my search visibility?',
];

export default function DashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [question, setQuestion] = useState('');
  const [aiAnswer, setAiAnswer] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [askingAi, setAskingAi] = useState(false);

  const loadDashboard = useCallback(() => {
    fetch('/api/dashboard')
      .then((r) => r.json())
      .then((d: DashboardData) => {
        setData(d);
        if (d?.authenticated && d?.gate && !d.gate.basicOnboardingCompleted) {
          router.replace('/onboarding');
        }
      })
      .catch(() => setData({ authenticated: false }))
      .finally(() => setLoading(false));
  }, [router]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleAskAssistant = async (qText?: string) => {
    const q = (qText ?? question).trim();
    if (!q) return;
    if (qText) setQuestion(qText);
    setAskingAi(true);
    setAiError(null);
    setAiAnswer(null);

    try {
      let provider = 'openai';
      let model = '';
      let apiKey = '';
      try {
        const saved = localStorage.getItem('overlayseo-ai-settings');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed.provider) provider = parsed.provider;
          if (parsed.model) model = parsed.model;
          if (parsed.apiKey) apiKey = parsed.apiKey;
        }
      } catch {}

      const res = await fetch('/api/ai/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'ask',
          provider,
          model: model || undefined,
          apiKey: apiKey || undefined,
          question: q,
          siteContext: {
            website: data?.website,
            brand: data?.brand,
            audience: data?.audience,
            readiness: data?.readiness,
            latestAudit: data?.latestAudit,
          },
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        throw new Error(json.error || 'Configure an AI provider key in Settings to enable live assistant answers.');
      }
      setAiAnswer(json.answer);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Assistant request failed.');
    } finally {
      setAskingAi(false);
    }
  };

  const readinessScore = data?.readiness?.overall_score ?? 0;
  const tradScore = data?.latestAudit?.scores?.trad;
  const aeoScore = data?.latestAudit?.scores?.aeo;
  const geoScore = data?.latestAudit?.scores?.geo;

  return (
    <AppShell
      title={data?.userFirstName ? `Welcome, ${data.userFirstName}` : 'Command Center'}
      subtitle={data?.workspaceName ? `${data.workspaceName} · Website Intelligence` : 'Website Intelligence'}
      workspaceName={data?.workspaceName}
      activeDomain={data?.website?.domain}
      domainVerified={data?.gate?.domainVerified}
      studioUnlocked={data?.gate?.studioUnlocked}
      headerActions={
        data?.website ? (
          <Link
            href={`/dashboard/tool?url=${encodeURIComponent(data.website.root_url)}`}
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs font-semibold hover:opacity-90 transition-opacity"
          >
            Open Studio <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        ) : undefined
      }
    >
      {loading ? (
        <DashboardSkeleton />
      ) : !data?.website ? (
        <EmptyState
          icon={<Globe className="w-5 h-5" />}
          title={data?.userFirstName ? `Welcome, ${data.userFirstName}. Connect your first website.` : 'Connect your first website'}
          description={`Teach OverlaySEO about your business, audience, and brand voice in ${data?.workspaceName || 'your workspace'} to unlock personalized SEO, AEO, and GEO recommendations.`}
          actionLabel="Start Guided Onboarding"
          actionHref="/onboarding"
        />
      ) : (
        <div className="space-y-6">
          {/* Command Header Card */}
          <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="flex items-center gap-4 min-w-0">
              {data.website.favicon_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={data.website.favicon_url}
                  alt={data.website.domain}
                  className="w-11 h-11 rounded-xl border border-[var(--border-hairline)] bg-white p-1.5 shrink-0 object-contain"
                />
              ) : (
                <div className="w-11 h-11 rounded-xl bg-[var(--bg-page)] border border-[var(--border-hairline)] flex items-center justify-center shrink-0">
                  <Globe className="w-5 h-5 text-[var(--text-muted)]" />
                </div>
              )}
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-lg sm:text-xl font-semibold tracking-tight truncate">
                    {data.website.name || data.website.domain}
                  </h1>
                  <StatusBadge
                    severity={data.website.onboarding_completed ? 'pass' : 'warn'}
                    label={data.website.onboarding_completed ? 'Active' : 'Setup in progress'}
                  />
                  {data.website.detected_platform && (
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-page)] text-[var(--text-secondary)]">
                      {data.website.detected_platform}
                    </span>
                  )}
                </div>
                <div className="text-xs text-[var(--text-muted)] flex flex-wrap items-center gap-x-3 gap-y-1 font-mono">
                  <span>{data.website.domain}</span>
                  <span>·</span>
                  <span>{data.pagesCount ?? 0} pages discovered</span>
                  <span>·</span>
                  <span>
                    Last crawl:{' '}
                    {data.website.last_crawled_at
                      ? new Date(data.website.last_crawled_at).toLocaleDateString()
                      : 'Not crawled yet'}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Link
                href="/onboarding"
                className="px-3.5 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] text-xs font-medium inline-flex items-center gap-1.5 hover:border-[var(--border-strong)] transition-colors"
              >
                <Edit3 className="w-3.5 h-3.5" /> Edit Profile
              </Link>
              <Link
                href={`/dashboard/tool?url=${encodeURIComponent(data.website.root_url)}`}
                className="px-4 py-2 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs font-semibold inline-flex items-center gap-1.5 hover:opacity-90 transition-opacity"
              >
                {data.gate?.studioUnlocked ? (
                  <>
                    Inspect in Studio <ArrowRight className="w-3.5 h-3.5" />
                  </>
                ) : (
                  <>
                    <Lock className="w-3.5 h-3.5" /> Studio Locked ({readinessScore}%)
                  </>
                )}
              </Link>
            </div>
          </section>

          {data.gate && !data.gate.domainVerified && data.website.verification_token && (
            <DomainVerificationCard
              rootDomain={data.gate.primaryRootDomain || data.website.domain}
              verificationToken={data.website.verification_token}
              verified={Boolean(data.website.verified)}
              verificationMethod={data.website.verification_method}
              verifiedAt={data.website.verified_at}
              verificationError={data.website.verification_error}
              onVerified={loadDashboard}
            />
          )}

          {data.gate && !data.gate.studioUnlocked && data.gate.onboardingSteps.length > 0 && (
            <OnboardingProgressTracker
              steps={data.gate.onboardingSteps}
              readinessScore={data.gate.readinessScore}
              continueHref="/onboarding"
            />
          )}

          {/* 4-Column Signal KPI Strip */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5 flex items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="text-xs text-[var(--text-secondary)] font-medium">AI Readiness</div>
                <div className="text-2xl font-bold tabular-nums">{readinessScore}%</div>
                <div className="text-[11px] text-[var(--text-muted)]">{data.readiness?.state || 'Learning'}</div>
              </div>
              <ScoreRing score={readinessScore} size={56} stroke={5} />
            </div>

            {[
              { label: 'Traditional SEO', score: tradScore, note: 'On-page & technical signals' },
              { label: 'AEO Readiness', score: aeoScore, note: 'Direct answer extractability' },
              { label: 'GEO Readiness', score: geoScore, note: 'Entity & generative clarity' },
            ].map((track) => (
              <div
                key={track.label}
                className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5 flex flex-col justify-between space-y-3"
              >
                <div className="flex items-baseline justify-between">
                  <span className="text-xs text-[var(--text-secondary)] font-medium">{track.label}</span>
                  <span className="text-2xl font-bold tabular-nums">
                    {typeof track.score === 'number' ? track.score : '-'}
                  </span>
                </div>
                <div className="space-y-1.5">
                  <div className="h-1.5 w-full rounded-full bg-[var(--bg-page)] border border-[var(--border-hairline)] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[var(--btn-primary-bg)] transition-all duration-500"
                      style={{ width: `${typeof track.score === 'number' ? track.score : 0}%` }}
                    />
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">{track.note}</div>
                </div>
              </div>
            ))}
          </section>

          {data.discoverabilityChecklist && (
            <DiscoverabilityChecklistCard checklist={data.discoverabilityChecklist} compact />
          )}

          {/* Main Asymmetric Grid */}
          <div className="grid lg:grid-cols-12 gap-6 items-start">
            {/* Left 7 cols: Recommended Next Steps + AI Analyst */}
            <div className="lg:col-span-7 space-y-6">
              <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Recommended Next Steps
                  </h2>
                  <span className="text-[11px] font-mono text-[var(--text-muted)]">
                    {(data.nextSteps || []).length} actions
                  </span>
                </div>
                <div className="space-y-2.5">
                  {(data.nextSteps || []).map((step) => (
                    <div
                      key={step.id}
                      className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-[var(--border-strong)] transition-colors"
                    >
                      <div className="space-y-0.5 min-w-0">
                        <div className="text-xs font-semibold">{step.title}</div>
                        <div className="text-[11px] text-[var(--text-secondary)] leading-relaxed">{step.reason}</div>
                      </div>
                      <Link
                        href={step.href}
                        className="px-3.5 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[11px] font-semibold hover:border-[var(--border-strong)] shrink-0 inline-flex items-center gap-1 self-start sm:self-center"
                      >
                        {step.cta} <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  ))}
                </div>
              </section>

              {/* AI Assistant */}
              <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-semibold flex items-center gap-2">
                      <Bot className="w-4 h-4 text-[var(--text-muted)]" /> Ask OverlaySEO about your website
                    </h2>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">
                      Uses your verified brand profile, crawl snapshot, and readiness context.
                    </p>
                  </div>
                  <Link href="/dashboard/settings" className="text-[11px] font-medium text-[var(--text-secondary)] hover:underline shrink-0">
                    AI Settings
                  </Link>
                </div>

                <div className="flex flex-wrap gap-2">
                  {SUGGESTED_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => handleAskAssistant(q)}
                      className="px-3 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleAskAssistant();
                  }}
                  className="flex gap-2"
                >
                  <input
                    type="text"
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    placeholder="Ask a question about your website's SEO, content, or AI visibility…"
                    className="flex-1 px-3.5 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] text-sm outline-none focus:border-[var(--border-strong)]"
                  />
                  <button
                    type="submit"
                    disabled={askingAi || !question.trim()}
                    className="px-4 py-2.5 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer shrink-0"
                  >
                    {askingAi ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                    Ask
                  </button>
                </form>

                {aiAnswer && (
                  <div className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] text-xs sm:text-sm leading-relaxed whitespace-pre-wrap">
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-muted)] mb-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-emerald-500" /> OverlaySEO Analyst
                    </div>
                    {aiAnswer}
                  </div>
                )}

                {aiError && (
                  <div
                    className="p-3 rounded-xl border border-[var(--status-warning-border)] bg-[var(--status-warning-bg)] text-xs flex items-center justify-between gap-3"
                    style={{ color: 'var(--status-warning)' }}
                  >
                    <span>{aiError}</span>
                    <Link href="/dashboard/settings" className="underline font-medium shrink-0">
                      Configure in Settings
                    </Link>
                  </div>
                )}
              </section>
            </div>

            {/* Right 5 cols: Knowledge Summary */}
            <aside className="lg:col-span-5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3.5">
                <h2 className="text-sm font-semibold flex items-center gap-2">
                  <Compass className="w-4 h-4 text-[var(--text-muted)]" /> Website Knowledge Base
                </h2>
                <Link href="/onboarding" className="text-xs font-medium text-[var(--text-secondary)] hover:underline">
                  Edit
                </Link>
              </div>

              <dl className="space-y-4 text-xs">
                <div>
                  <dt className="text-[11px] uppercase tracking-wider font-mono text-[var(--text-muted)]">Business niche</dt>
                  <dd className="font-medium mt-1 text-[var(--text-primary)]">{data.brand?.niche || 'Not set yet'}</dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-wider font-mono text-[var(--text-muted)]">Target audience</dt>
                  <dd className="font-medium mt-1 text-[var(--text-primary)] leading-relaxed">
                    {data.audience?.primary_audience || 'Not set yet'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-wider font-mono text-[var(--text-muted)]">Brand voice</dt>
                  <dd className="font-medium mt-1 capitalize text-[var(--text-primary)]">
                    {data.brand?.tone_styles?.join(', ') || data.brand?.tone_style || 'Professional'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-wider font-mono text-[var(--text-muted)]">Primary goals</dt>
                  <dd className="font-medium mt-1 text-[var(--text-primary)] leading-relaxed">
                    {data.brand?.seo_goals?.length ? data.brand.seo_goals.join(' · ') : 'Not selected'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-wider font-mono text-[var(--text-muted)]">Tracked topics</dt>
                  <dd className="flex flex-wrap gap-1.5 mt-1.5">
                    {data.brand?.target_keywords?.length ? (
                      data.brand.target_keywords.slice(0, 10).map((kw) => (
                        <span
                          key={kw}
                          className="px-2.5 py-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] text-[11px]"
                        >
                          {kw}
                        </span>
                      ))
                    ) : (
                      <span className="text-[var(--text-muted)]">No topics added yet</span>
                    )}
                  </dd>
                </div>
              </dl>
            </aside>
          </div>
        </div>
      )}
    </AppShell>
  );
}

'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, Lock, Mail } from 'lucide-react';
import { createSupabaseBrowserClient, isSupabaseConfigured } from '@/lib/supabase/client';
import {
  AuthInput,
  AuthLayout,
  AuthPageHeader,
  AuthPrimaryButton,
} from '@/components/auth/AuthShell';
import { cleanText, INPUT_LIMITS } from '@/lib/security/sanitizeInput';
import { resolveError, type ResolvedError } from '@/lib/errors/registry';
import { ActionAlert } from '@/components/feedback/FeedbackPanels';

export default function LoginPage() {
  const configured = isSupabaseConfigured();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ResolvedError | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!configured) {
      setError(resolveError('Supabase authentication is not configured yet.', { code: 'AUTH_UNAVAILABLE' }));
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: authErr } = await supabase.auth.signInWithPassword({ email, password });
      if (authErr) throw authErr;
      const params = new URLSearchParams(window.location.search);
      const rawNext = params.get('next') || '/dashboard';
      const safeNext = rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '/dashboard';
      window.location.assign(safeNext);
    } catch (err: unknown) {
      setError(resolveError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      brandHeadline="Your website deserves to be discovered."
      brandDescription="Understand your website, improve your search visibility and grow across traditional and AI-powered search."
    >
      <AuthPageHeader
        title="Welcome back."
        subtitle="Sign in to access your workspaces, website intelligence, and saved audits."
      />

      {!configured && (
        <div
          className="p-3 rounded-xl border border-[var(--status-warning-border)] bg-[var(--status-warning-bg)] text-xs flex items-start gap-2"
          style={{ color: 'var(--status-warning)' }}
        >
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>Supabase environment variables are not configured in this environment.</span>
        </div>
      )}

      {error && <ActionAlert error={error} />}

      <form onSubmit={handleLogin} className="space-y-4">
        <AuthInput
          id="login-email"
          label="Email"
          type="email"
          required
          maxLength={INPUT_LIMITS.email}
          value={email}
          onChange={(e) => setEmail(cleanText(e.target.value, INPUT_LIMITS.email))}
          placeholder="you@company.com"
          icon={<Mail className="w-4 h-4" />}
        />

        <AuthInput
          id="login-password"
          label="Password"
          type="password"
          required
          maxLength={INPUT_LIMITS.password}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          icon={<Lock className="w-4 h-4" />}
          rightSlot={
            <Link
              href="/forgot-password"
              className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
            >
              Forgot password?
            </Link>
          }
        />

        <AuthPrimaryButton type="submit" loading={loading}>
          Sign in
        </AuthPrimaryButton>
      </form>

      <p className="text-center text-xs text-[var(--text-secondary)]">
        Don&apos;t have an account?{' '}
        <Link href="/signup" className="font-semibold text-[var(--text-primary)] hover:underline">
          Create account
        </Link>
      </p>
    </AuthLayout>
  );
}

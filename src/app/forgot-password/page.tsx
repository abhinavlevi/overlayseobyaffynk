'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Mail } from 'lucide-react';
import { createSupabaseBrowserClient, isSupabaseConfigured } from '@/lib/supabase/client';
import { cleanText, INPUT_LIMITS } from '@/lib/security/sanitizeInput';
import { resolveError, type ResolvedError } from '@/lib/errors/registry';
import { ActionAlert } from '@/components/feedback/FeedbackPanels';
import {
  AuthInput,
  AuthLayout,
  AuthPageHeader,
  AuthPrimaryButton,
} from '@/components/auth/AuthShell';

export default function ForgotPasswordPage() {
  const configured = isSupabaseConfigured();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<ResolvedError | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!configured) {
      setError(resolveError('Supabase authentication is not configured in this environment.', { code: 'AUTH_UNAVAILABLE' }));
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: resetErr } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (resetErr) throw resetErr;
      setSent(true);
    } catch (err: unknown) {
      setError(resolveError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      brandHeadline="Let's get you back in."
      brandDescription="Recover access to your OverlaySEO workspace securely with a single-use verification link."
      backHref="/login"
      backLabel="Sign in"
    >
      <AuthPageHeader
        title="Reset your password"
        subtitle="Enter your account email and we will send a recovery link."
      />

      {error && <ActionAlert error={error} />}

      {sent ? (
        <div
          className="p-5 rounded-2xl border border-[var(--status-success-border)] bg-[var(--status-success-bg)] text-xs sm:text-sm space-y-2"
          style={{ color: 'var(--status-success)' }}
        >
          <div className="font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" /> Check your inbox
          </div>
          <p className="leading-relaxed">
            If an account exists for <strong>{email}</strong>, a password reset link has been sent.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <AuthInput
            id="forgot-email"
            label="Email"
            type="email"
            required
            maxLength={INPUT_LIMITS.email}
            value={email}
            onChange={(e) => setEmail(cleanText(e.target.value, INPUT_LIMITS.email))}
            placeholder="you@company.com"
            icon={<Mail className="w-4 h-4" />}
          />

          <AuthPrimaryButton type="submit" loading={loading}>
            Send reset link
          </AuthPrimaryButton>
        </form>
      )}

      <p className="text-center text-xs text-[var(--text-secondary)]">
        Remembered your password?{' '}
        <Link href="/login" className="font-semibold text-[var(--text-primary)] hover:underline">
          Back to sign in
        </Link>
      </p>
    </AuthLayout>
  );
}

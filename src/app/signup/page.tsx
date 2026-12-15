'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, CheckCircle2, Lock, Mail, User } from 'lucide-react';
import { createSupabaseBrowserClient, isSupabaseConfigured } from '@/lib/supabase/client';
import { CustomCheckbox } from '@/components/ui/FormControls';
import { cleanText, INPUT_LIMITS } from '@/lib/security/sanitizeInput';
import { resolveError, type ResolvedError } from '@/lib/errors/registry';
import { ActionAlert } from '@/components/feedback/FeedbackPanels';
import { useToast } from '@/components/feedback/ToastProvider';
import {
  AuthInput,
  AuthLayout,
  AuthPageHeader,
  AuthPrimaryButton,
} from '@/components/auth/AuthShell';

export default function SignupPage() {
  const { notify } = useToast();
  const configured = isSupabaseConfigured();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ResolvedError | null>(null);
  const [verifiedNotice, setVerifiedNotice] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [botTrap, setBotTrap] = useState('');

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setTimeout(() => setResendCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [resendCooldown]);

  const handleResendVerification = async () => {
    if (resendCooldown > 0 || !configured || !email) return;
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: resendErr } = await supabase.auth.resend({
        type: 'signup',
        email,
        options: { emailRedirectTo: `${window.location.origin}/onboarding` },
      });
      if (resendErr) throw resendErr;
      setResendCooldown(60);
      notify({ tone: 'success', title: 'Verification email resent', description: `Check ${email}` });
    } catch (err) {
      setError(resolveError(err));
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (botTrap.trim()) {
      setError(resolveError('Unable to verify registration request.', { code: 'VALIDATION_ERROR' }));
      return;
    }
    if (!acceptedTerms) {
      setError(resolveError('Please accept the Terms of Service and Privacy Policy.', { code: 'VALIDATION_ERROR' }));
      return;
    }
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      setError(resolveError('Password must be at least 8 characters and include both letters and numbers.', { code: 'VALIDATION_ERROR' }));
      return;
    }
    if (password !== confirm) {
      setError(resolveError('Passwords do not match.', { code: 'VALIDATION_ERROR' }));
      return;
    }
    if (!configured) {
      setError(resolveError('Supabase is not configured in this environment.', { code: 'AUTH_UNAVAILABLE' }));
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const supabase = createSupabaseBrowserClient();
      const { data: signData, error: signErr } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName },
          emailRedirectTo: `${window.location.origin}/onboarding`,
        },
      });
      if (signErr) throw signErr;
      if (signData?.session) {
        window.location.assign('/onboarding');
        return;
      }
      setVerifiedNotice(true);
      setResendCooldown(60);
      notify({ tone: 'success', title: 'Verification email sent', description: `Check ${email} to activate your workspace.` });
    } catch (err: unknown) {
      setError(resolveError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      brandHeadline="Start improving your website."
      brandDescription="Create a private workspace, connect your domain, and unlock Traditional SEO, AEO, and GEO intelligence."
    >
      <AuthPageHeader
        title={verifiedNotice ? 'One step away from getting started.' : 'Create your account'}
        subtitle={
          verifiedNotice
            ? 'Verify your email address to activate your workspace.'
            : 'Start with a personal workspace and teach OverlaySEO about your website.'
        }
      />

      {!configured && (
        <div
          className="p-3 rounded-xl border border-[var(--status-warning-border)] bg-[var(--status-warning-bg)] text-xs flex items-start gap-2"
          style={{ color: 'var(--status-warning)' }}
        >
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>Supabase env vars are not set yet.</span>
        </div>
      )}

      {error && <ActionAlert error={error} />}

      {verifiedNotice ? (
        <div
          className="p-5 rounded-2xl border border-[var(--status-success-border)] bg-[var(--status-success-bg)] space-y-3 text-xs sm:text-sm"
          style={{ color: 'var(--status-success)' }}
        >
          <div className="flex items-center gap-2 font-semibold">
            <CheckCircle2 className="w-4 h-4 shrink-0" /> Check your inbox
          </div>
          <p className="leading-relaxed">
            We sent a verification link to <strong>{email}</strong>. Open the link to verify your account and continue to onboarding.
          </p>
          <button
            type="button"
            disabled={resendCooldown > 0}
            onClick={handleResendVerification}
            className="px-3 py-1.5 rounded-lg border border-[var(--status-success-border)] bg-[var(--bg-page)] text-[11px] font-medium disabled:opacity-50 cursor-pointer"
          >
            {resendCooldown > 0 ? `Resend available in ${resendCooldown}s` : 'Resend verification email'}
          </button>
        </div>
      ) : (
        <form onSubmit={handleSignup} className="space-y-4">
          <AuthInput
            id="signup-name"
            label="Full name"
            type="text"
            required
            maxLength={INPUT_LIMITS.name}
            value={fullName}
            onChange={(e) => setFullName(cleanText(e.target.value, INPUT_LIMITS.name))}
            placeholder="Alex Morgan"
            icon={<User className="w-4 h-4" />}
          />

          <AuthInput
            id="signup-email"
            label="Work email"
            type="email"
            required
            maxLength={INPUT_LIMITS.email}
            value={email}
            onChange={(e) => setEmail(cleanText(e.target.value, INPUT_LIMITS.email))}
            placeholder="alex@company.com"
            icon={<Mail className="w-4 h-4" />}
          />

          <AuthInput
            id="signup-password"
            label="Password (min 8 chars, letters & numbers)"
            type="password"
            required
            minLength={8}
            maxLength={INPUT_LIMITS.password}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            icon={<Lock className="w-4 h-4" />}
          />

          <AuthInput
            id="signup-confirm"
            label="Confirm password"
            type="password"
            required
            minLength={8}
            maxLength={INPUT_LIMITS.password}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="••••••••"
            icon={<Lock className="w-4 h-4" />}
          />

          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={botTrap}
            onChange={(e) => setBotTrap(e.target.value)}
            aria-hidden="true"
            className="hidden"
          />

          <CustomCheckbox
            checked={acceptedTerms}
            onChange={setAcceptedTerms}
            label={
              <span>
                I agree to the{' '}
                <Link href="/terms" className="underline text-[var(--text-primary)]">Terms of Service</Link>
                {' '}and{' '}
                <Link href="/privacy" className="underline text-[var(--text-primary)]">Privacy Policy</Link>.
              </span>
            }
          />

          <AuthPrimaryButton type="submit" loading={loading}>
            Create account
          </AuthPrimaryButton>
        </form>
      )}

      <p className="text-center text-xs text-[var(--text-secondary)]">
        Already have an account?{' '}
        <Link href="/login" className="font-semibold text-[var(--text-primary)] hover:underline">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}

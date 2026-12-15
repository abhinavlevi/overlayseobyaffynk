'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Lock } from 'lucide-react';
import { createSupabaseBrowserClient, isSupabaseConfigured } from '@/lib/supabase/client';
import { INPUT_LIMITS } from '@/lib/security/sanitizeInput';
import {
  AuthInput,
  AuthLayout,
  AuthPageHeader,
  AuthPrimaryButton,
} from '@/components/auth/AuthShell';

export default function ResetPasswordPage() {
  const router = useRouter();
  const configured = isSupabaseConfigured();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      setError('Password must be at least 8 characters and include letters and numbers.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    if (!configured) {
      setError('Supabase is not configured.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: updErr } = await supabase.auth.updateUser({ password });
      if (updErr) throw updErr;
      setDone(true);
      setTimeout(() => router.push('/dashboard'), 1200);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      brandHeadline="Create a new password."
      brandDescription="Choose a strong password to keep your workspaces, audits, and credentials secure."
      backHref="/login"
      backLabel="Sign in"
    >
      <AuthPageHeader
        title="Set a new password"
        subtitle="Use at least 8 characters with a mix of letters and numbers."
      />

      {error && (
        <div
          role="alert"
          className="p-3 rounded-xl border border-[var(--status-error-border)] bg-[var(--status-error-bg)] text-xs"
          style={{ color: 'var(--status-error)' }}
        >
          {error}
        </div>
      )}

      {done ? (
        <div
          className="p-5 rounded-2xl border border-[var(--status-success-border)] bg-[var(--status-success-bg)] text-xs sm:text-sm flex items-center gap-2.5"
          style={{ color: 'var(--status-success)' }}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" /> Password updated. Redirecting to your dashboard…
        </div>
      ) : (
        <form onSubmit={handleUpdate} className="space-y-4">
          <AuthInput
            id="reset-password"
            label="New password"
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
            id="reset-confirm"
            label="Confirm new password"
            type="password"
            required
            minLength={8}
            maxLength={INPUT_LIMITS.password}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="••••••••"
            icon={<Lock className="w-4 h-4" />}
          />

          <AuthPrimaryButton type="submit" loading={loading}>
            Update password
          </AuthPrimaryButton>
        </form>
      )}
    </AuthLayout>
  );
}

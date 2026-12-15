'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  FileText,
  FolderOpen,
  KeyRound,
  Loader2,
  LogOut,
  Plus,
  Shield,
  Sliders,
  Trash2,
  Upload,
  User,
} from 'lucide-react';
import { AffynkLogo } from '@/components/AffynkLogo';
import { ThemeToggle } from '@/components/ThemeToggle';
import { AppShell } from '@/components/layout/AppShell';
import { createSupabaseBrowserClient, isSupabaseConfigured } from '@/lib/supabase/client';
import { CustomCheckbox, CustomSelect } from '@/components/ui/FormControls';
import { cleanText, INPUT_LIMITS } from '@/lib/security/sanitizeInput';
import { useToast } from '@/components/feedback/ToastProvider';
import { resolveError } from '@/lib/errors/registry';
import { ProfileSkeleton } from '@/components/ui/Skeletons';
import {
  findCountryCodeByNameOrCode,
  formatPhoneAsYouType,
  getCountryOptions,
  getPhoneCountryOptions,
  getTimezoneOptions,
  validatePhoneInput,
} from '@/lib/i18n/locations';
import type { CountryCode } from 'libphonenumber-js';

type TabId = 'profile' | 'workspaces' | 'security' | 'preferences' | 'privacy';

interface StorageItem {
  name: string;
  path: string;
  size: number;
  signedUrl: string | null;
}

export default function AccountPage() {
  const router = useRouter();
  const { notify } = useToast();
  const configured = isSupabaseConfigured();
  const [tab, setTab] = useState<TabId>('profile');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [email, setEmail] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);

  // Profile fields
  const [fullName, setFullName] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [company, setCompany] = useState('');
  const [country, setCountry] = useState('');
  const [timezone, setTimezone] = useState('UTC');
  const [preferredLanguage, setPreferredLanguage] = useState('en');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [phoneCountry, setPhoneCountry] = useState<CountryCode>('IN');
  const [phone, setPhone] = useState('');
  const [bio, setBio] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');

  const countryOptions = useMemo(() => getCountryOptions(), []);
  const timezoneOptions = useMemo(() => getTimezoneOptions(), []);
  const phoneCountryOptions = useMemo(() => getPhoneCountryOptions(), []);
  const phoneValidation = useMemo(() => validatePhoneInput(phone, phoneCountry), [phone, phoneCountry]);

  // Preferences & Usage
  const [themePref, setThemePref] = useState('light');
  const [aiProviderPref, setAiProviderPref] = useState('openai');
  const [emailNotif, setEmailNotif] = useState(true);
  const [usage, setUsage] = useState({ requestsCount: 0, totalTokens: 0 });
  const [securityEvents, setSecurityEvents] = useState<Array<{ id: string; event_type: string; severity: string; created_at: string }>>([]);

  // Workspaces & Files
  const [workspaces, setWorkspaces] = useState<Array<{ id: string; name: string; role: string }>>([]);
  const [newWsName, setNewWsName] = useState('');
  const [files, setFiles] = useState<StorageItem[]>([]);
  const [activeBucket, setActiveBucket] = useState('brand-assets');
  const [uploadingFile, setUploadingFile] = useState(false);

  // Security actions
  const [newPassword, setNewPassword] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState('');

  const flash = (msg: string, isErr = false) => {
    if (isErr) {
      const resolved = resolveError(msg);
      setErrorMsg(`${resolved.message} ${resolved.nextStep}`);
      setStatusMsg(null);
      notify({ tone: 'error', title: resolved.title, description: resolved.message });
    } else {
      setStatusMsg(msg);
      setErrorMsg(null);
      notify({ tone: 'success', title: msg });
    }
  };

  const loadFiles = async (bucket: string) => {
    try {
      const res = await fetch(`/api/storage?bucket=${encodeURIComponent(bucket)}`);
      const d = await res.json();
      if (d.ok) setFiles(d.files || []);
    } catch {}
  };

  useEffect(() => {
    if (!configured) {
      setLoading(false);
      return;
    }
    const supabase = createSupabaseBrowserClient();
    supabase.auth.getUser().then(({ data }) => {
      setEmail(data.user?.email ?? null);
      setUserId(data.user?.id ?? null);
    });

    Promise.all([
      fetch('/api/profile').then((r) => r.json()),
      fetch('/api/workspaces').then((r) => r.json()),
      fetch('/api/storage?bucket=brand-assets').then((r) => r.json()),
    ])
      .then(([prof, ws, st]) => {
        if (prof?.ok && prof.profile) {
          setFullName(prof.profile.full_name || '');
          setDisplayName(prof.profile.display_name || '');
          setJobTitle(prof.profile.job_title || '');
          setCompany(prof.profile.company || '');
          setCountry(prof.profile.country || '');
          setTimezone(prof.profile.timezone || 'UTC');
          setPreferredLanguage(prof.profile.preferred_language || 'en');
          setAvatarUrl(prof.profile.avatar_url || '');
          const resolvedCountryCode =
            (prof.profile.phone_country as CountryCode) ||
            findCountryCodeByNameOrCode(prof.profile.country);
          setPhoneCountry(resolvedCountryCode || 'IN');
          setPhone(prof.profile.phone || '');
          setBio(prof.profile.bio || '');
          setWebsiteUrl(prof.profile.website_url || '');
          setLinkedinUrl(prof.profile.linkedin_url || '');
        }
        if (prof?.preferences) {
          setThemePref(prof.preferences.theme || 'light');
          setAiProviderPref(prof.preferences.default_ai_provider || 'openai');
          setEmailNotif(Boolean(prof.preferences.email_notifications));
        }
        if (prof?.usage) setUsage(prof.usage);
        if (Array.isArray(prof?.securityEvents)) setSecurityEvents(prof.securityEvents);
        if (ws?.ok && Array.isArray(ws.workspaces)) setWorkspaces(ws.workspaces);
        if (st?.ok && Array.isArray(st.files)) setFiles(st.files);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [configured]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneValidation.valid) {
      flash(phoneValidation.error || 'Please enter a valid phone number.', true);
      return;
    }
    setSaving(true);
    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: fullName,
          display_name: displayName,
          job_title: jobTitle,
          company,
          country,
          timezone,
          preferred_language: preferredLanguage,
          avatar_url: avatarUrl,
          phone_country: phoneCountry,
          phone: phoneValidation.e164 || '',
          bio,
          website_url: websiteUrl,
          linkedin_url: linkedinUrl,
        }),
      });
      const d = await res.json();
      if (!res.ok || !d.ok) throw new Error(d.error || 'Update failed');
      flash('Profile updated.');
    } catch (err) {
      flash(err instanceof Error ? err.message : 'Failed to save profile', true);
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingFile(true);
    try {
      const fd = new FormData();
      fd.append('bucket', 'user-avatars');
      fd.append('file', file);
      const res = await fetch('/api/storage', { method: 'POST', body: fd });
      const d = await res.json();
      if (!res.ok || !d.ok) throw new Error(d.error || 'Avatar upload failed');
      setAvatarUrl(d.signedUrl || d.path);
      await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ avatar_url: d.path }),
      });
      flash('Avatar uploaded privately.');
    } catch (err) {
      flash(err instanceof Error ? err.message : 'Avatar upload failed', true);
    } finally {
      setUploadingFile(false);
    }
  };

  const handleWorkspaceFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingFile(true);
    try {
      const fd = new FormData();
      fd.append('bucket', activeBucket);
      fd.append('file', file);
      const res = await fetch('/api/storage', { method: 'POST', body: fd });
      const d = await res.json();
      if (!res.ok || !d.ok) throw new Error(d.error || 'File upload failed');
      await loadFiles(activeBucket);
      flash('File uploaded to private workspace storage.');
    } catch (err) {
      flash(err instanceof Error ? err.message : 'File upload failed', true);
    } finally {
      setUploadingFile(false);
    }
  };

  const handleDeleteFile = async (path: string) => {
    try {
      const res = await fetch('/api/storage', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bucket: activeBucket, path }),
      });
      if (!res.ok) throw new Error('Delete failed');
      await loadFiles(activeBucket);
      flash('File deleted.');
    } catch (err) {
      flash(err instanceof Error ? err.message : 'Failed to delete file', true);
    }
  };

  const handleCreateWorkspace = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWsName.trim()) return;
    try {
      const res = await fetch('/api/workspaces', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newWsName }),
      });
      const d = await res.json();
      if (!res.ok || !d.ok) throw new Error(d.error || 'Failed to create workspace');
      setWorkspaces((prev) => [...prev, { id: d.workspace.id, name: d.workspace.name, role: 'owner' }]);
      setNewWsName('');
      flash('Workspace created.');
    } catch (err) {
      flash(err instanceof Error ? err.message : 'Failed to create workspace', true);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      flash('Password must be at least 8 characters.', true);
      return;
    }
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) flash(error.message, true);
    else {
      setNewPassword('');
      flash('Password updated.');
    }
  };

  const handleChangeEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmail.trim()) return;
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.auth.updateUser({ email: newEmail });
    if (error) flash(error.message, true);
    else {
      setNewEmail('');
      flash('Confirmation sent to your new email address.');
    }
  };

  const handleSavePreferences = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          theme: themePref,
          default_ai_provider: aiProviderPref,
          email_notifications: emailNotif,
        }),
      });
      if (!res.ok) throw new Error('Failed to save preferences');
      flash('Preferences saved.');
    } catch (err) {
      flash(err instanceof Error ? err.message : 'Failed to save preferences', true);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirm !== 'DELETE') {
      flash('Type DELETE to confirm account deletion.', true);
      return;
    }
    const res = await fetch('/api/profile', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ confirm: 'DELETE' }),
    });
    const d = await res.json();
    if (res.ok && d.deleted) {
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
      router.push('/');
    } else {
      flash(d.error || 'Could not delete account.', true);
    }
  };

  const handleLogout = async () => {
    if (!configured) return;
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    router.push('/login');
  };

  const handleExportPersonalData = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      account: { userId, email, fullName, displayName, jobTitle, company, country, timezone, phoneCountry, phone, bio, websiteUrl, linkedinUrl },
      workspaces,
      usage,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'overlayseo-personal-data.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppShell
      title="Account & Security"
      subtitle={email || 'Manage your profile, workspaces, private files, and preferences'}
      workspaceName={workspaces[0]?.name}
    >
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Account &amp; Security</h1>
            <p className="text-xs text-[var(--text-secondary)] mt-1">{email || 'Loading session…'}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-xs font-medium hover:border-[var(--border-strong)] cursor-pointer self-start"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign out
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-1.5 border-b border-[var(--border-hairline)] pb-3">
          {([
            { id: 'profile', label: 'Profile', icon: User },
            { id: 'workspaces', label: 'Workspaces & Files', icon: FolderOpen },
            { id: 'security', label: 'Security', icon: KeyRound },
            { id: 'preferences', label: 'Preferences & Usage', icon: Sliders },
            { id: 'privacy', label: 'Privacy & Data', icon: Shield },
          ] as const).map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                  tab === t.id
                    ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-[var(--bg-elevated)] border border-[var(--border-hairline)]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" /> {t.label}
              </button>
            );
          })}
        </div>

        {statusMsg && (
          <div className="p-3 rounded-xl border border-[var(--status-success-border)] bg-[var(--status-success-bg)] text-xs flex items-center gap-2" style={{ color: 'var(--status-success)' }}>
            <CheckCircle2 className="w-4 h-4 shrink-0" /> {statusMsg}
          </div>
        )}
        {errorMsg && (
          <div className="p-3 rounded-xl border border-[var(--status-error-border)] bg-[var(--status-error-bg)] text-xs" style={{ color: 'var(--status-error)' }}>
            {errorMsg}
          </div>
        )}

        {loading ? (
          <ProfileSkeleton />
        ) : (
          <>
            {tab === 'profile' && (
              <form onSubmit={handleSaveProfile} className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 space-y-5">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-page)] flex items-center justify-center overflow-hidden">
                    {avatarUrl.startsWith('http') ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-5 h-5 text-[var(--text-muted)]" />
                    )}
                  </div>
                  <div>
                    <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] text-xs font-medium cursor-pointer hover:border-[var(--border-strong)]">
                      {uploadingFile ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                      Upload Avatar
                      <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleAvatarUpload} className="hidden" />
                    </label>
                    <p className="text-[11px] text-[var(--text-muted)] mt-1">Stored privately in `user-avatars` (max 5 MB).</p>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Full name</label>
                    <input maxLength={INPUT_LIMITS.name} value={fullName} onChange={(e) => setFullName(cleanText(e.target.value, INPUT_LIMITS.name))} className="w-full px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Display name</label>
                    <input maxLength={INPUT_LIMITS.displayName} value={displayName} onChange={(e) => setDisplayName(cleanText(e.target.value, INPUT_LIMITS.displayName))} className="w-full px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Job title</label>
                    <input maxLength={INPUT_LIMITS.name} value={jobTitle} onChange={(e) => setJobTitle(cleanText(e.target.value, INPUT_LIMITS.name))} className="w-full px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Company</label>
                    <input maxLength={INPUT_LIMITS.name} value={company} onChange={(e) => setCompany(cleanText(e.target.value, INPUT_LIMITS.name))} className="w-full px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Country</label>
                    <CustomSelect
                      value={country}
                      onChange={(val) => {
                        setCountry(val);
                        if (!phone.trim()) {
                          setPhoneCountry(findCountryCodeByNameOrCode(val));
                        }
                      }}
                      options={countryOptions}
                      placeholder="Select country…"
                      searchPlaceholder="Search country…"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Time zone</label>
                    <CustomSelect
                      value={timezone}
                      onChange={setTimezone}
                      options={timezoneOptions}
                      placeholder="Select time zone…"
                      searchPlaceholder="Search city or UTC offset…"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Phone number</label>
                    <div className="grid grid-cols-1 sm:grid-cols-[220px_1fr] gap-2">
                      <CustomSelect
                        value={phoneCountry}
                        onChange={(val) => setPhoneCountry(val as CountryCode)}
                        options={phoneCountryOptions}
                        placeholder="Code…"
                        searchPlaceholder="Search country or +code…"
                      />
                      <div>
                        <input
                          type="tel"
                          maxLength={24}
                          value={phone}
                          onChange={(e) => setPhone(formatPhoneAsYouType(e.target.value, phoneCountry))}
                          placeholder="e.g. 98765 43210"
                          className={`w-full px-3 py-2 rounded-xl border bg-[var(--bg-page)] text-sm ${
                            phone && !phoneValidation.valid
                              ? 'border-rose-500/60 focus:outline-none'
                              : 'border-[var(--border-hairline)]'
                          }`}
                        />
                        {phone && (
                          <p
                            className={`text-[11px] mt-1 ${
                              phoneValidation.valid ? 'text-emerald-500' : 'text-rose-500'
                            }`}
                          >
                            {phoneValidation.valid
                              ? `Valid international number: ${phoneValidation.international}`
                              : phoneValidation.error}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Preferred language</label>
                    <CustomSelect
                      value={preferredLanguage}
                      onChange={setPreferredLanguage}
                      options={[
                        { value: 'en', label: 'English', hint: 'en' },
                        { value: 'en-GB', label: 'English (UK)', hint: 'en-GB' },
                        { value: 'hi', label: 'Hindi', hint: 'hi' },
                        { value: 'es', label: 'Spanish', hint: 'es' },
                        { value: 'fr', label: 'French', hint: 'fr' },
                        { value: 'de', label: 'German', hint: 'de' },
                        { value: 'ar', label: 'Arabic', hint: 'ar' },
                        { value: 'ja', label: 'Japanese', hint: 'ja' },
                      ]}
                      placeholder="Select language…"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Personal / Portfolio URL</label>
                    <input
                      type="url"
                      maxLength={200}
                      value={websiteUrl}
                      onChange={(e) => setWebsiteUrl(cleanText(e.target.value, 200))}
                      placeholder="https://yourwebsite.com"
                      className="w-full px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">LinkedIn Profile URL</label>
                    <input
                      type="url"
                      maxLength={200}
                      value={linkedinUrl}
                      onChange={(e) => setLinkedinUrl(cleanText(e.target.value, 200))}
                      placeholder="https://linkedin.com/in/your-handle"
                      className="w-full px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-medium text-[var(--text-secondary)]">Role &amp; Bio</label>
                      <span className="text-[11px] text-[var(--text-muted)] tabular-nums">{bio.length}/400</span>
                    </div>
                    <textarea
                      rows={3}
                      maxLength={400}
                      value={bio}
                      onChange={(e) => setBio(cleanText(e.target.value, 400))}
                      placeholder="Briefly describe your role, SEO focus, or team responsibilities…"
                      className="w-full px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] text-sm resize-none"
                    />
                  </div>
                </div>

                <button type="submit" disabled={saving} className="px-5 py-2.5 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs font-semibold cursor-pointer">
                  {saving ? 'Saving…' : 'Save Profile'}
                </button>
              </form>
            )}

            {tab === 'workspaces' && (
              <div className="space-y-6">
                <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 space-y-4">
                  <h2 className="text-sm font-semibold">Your Workspaces</h2>
                  <div className="space-y-2">
                    {workspaces.map((ws) => (
                      <div key={ws.id} className="flex items-center justify-between p-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] text-xs">
                        <span className="font-medium">{ws.name}</span>
                        <span className="font-mono uppercase text-[10px] px-2 py-0.5 rounded bg-[var(--bg-elevated)] border border-[var(--border-hairline)]">{ws.role}</span>
                      </div>
                    ))}
                  </div>
                  <form onSubmit={handleCreateWorkspace} className="flex gap-2 pt-2">
                    <input
                      value={newWsName}
                      onChange={(e) => setNewWsName(e.target.value)}
                      placeholder="New workspace name"
                      className="flex-1 px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] text-xs"
                    />
                    <button type="submit" className="px-4 py-2 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer">
                      <Plus className="w-3.5 h-3.5" /> Create
                    </button>
                  </form>
                </div>

                <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-sm font-semibold">Private Workspace Files (Signed URLs)</h2>
                    <div className="flex items-center gap-2">
                      <CustomSelect
                        value={activeBucket}
                        onChange={(val) => {
                          setActiveBucket(val);
                          loadFiles(val);
                        }}
                        className="w-48"
                        options={[
                          { value: 'brand-assets', label: 'brand-assets' },
                          { value: 'website-assets', label: 'website-assets' },
                          { value: 'uploaded-documents', label: 'uploaded-documents' },
                          { value: 'audit-exports', label: 'audit-exports' },
                          { value: 'report-exports', label: 'report-exports' },
                        ]}
                      />
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs font-semibold cursor-pointer">
                        {uploadingFile ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                        Upload
                        <input type="file" onChange={handleWorkspaceFileUpload} className="hidden" />
                      </label>
                    </div>
                  </div>
                  {files.length === 0 ? (
                    <p className="text-xs text-[var(--text-muted)]">No files in `{activeBucket}` yet.</p>
                  ) : (
                    <div className="space-y-2">
                      {files.map((f) => (
                        <div key={f.path} className="flex items-center justify-between p-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] text-xs">
                          <div className="flex items-center gap-2 min-w-0">
                            <FileText className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                            <span className="truncate font-medium">{f.name}</span>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            {f.signedUrl && (
                              <a href={f.signedUrl} target="_blank" rel="noreferrer" className="text-[11px] underline text-[var(--text-secondary)]">
                                Open Signed URL
                              </a>
                            )}
                            <button type="button" onClick={() => handleDeleteFile(f.path)} className="text-[var(--text-muted)] hover:text-rose-500 cursor-pointer">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {tab === 'security' && (
              <div className="space-y-6">
                <div className="grid sm:grid-cols-2 gap-5">
                  <form onSubmit={handleChangePassword} className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 space-y-3">
                    <h2 className="text-sm font-semibold">Change Password</h2>
                    <input
                      type="password"
                      minLength={8}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="New password (min 8 chars)"
                      className="w-full px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] text-xs"
                    />
                    <button type="submit" className="px-4 py-2 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs font-semibold cursor-pointer">
                      Update Password
                    </button>
                  </form>

                  <form onSubmit={handleChangeEmail} className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 space-y-3">
                    <h2 className="text-sm font-semibold">Change Email</h2>
                    <input
                      type="email"
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                      placeholder="New email address"
                      className="w-full px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] text-xs"
                    />
                    <button type="submit" className="px-4 py-2 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs font-semibold cursor-pointer">
                      Send Confirmation
                    </button>
                  </form>
                </div>

                <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 space-y-3">
                  <h2 className="text-sm font-semibold">Recent Security Events</h2>
                  {securityEvents.length === 0 ? (
                    <p className="text-xs text-[var(--text-muted)]">No security events recorded.</p>
                  ) : (
                    <div className="space-y-2">
                      {securityEvents.map((ev) => (
                        <div key={ev.id} className="flex items-center justify-between p-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] text-xs">
                          <span className="font-mono">{ev.event_type}</span>
                          <span className="text-[var(--text-muted)]">{new Date(ev.created_at).toLocaleString()}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {tab === 'preferences' && (
              <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 space-y-5">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Default AI Provider</label>
                    <CustomSelect
                      value={aiProviderPref}
                      onChange={setAiProviderPref}
                      options={[
                        { value: 'openai', label: 'OpenAI' },
                        { value: 'anthropic', label: 'Anthropic Claude' },
                        { value: 'gemini', label: 'Google Gemini' },
                      ]}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Theme Preference</label>
                    <CustomSelect
                      value={themePref}
                      onChange={setThemePref}
                      options={[
                        { value: 'light', label: 'Light' },
                        { value: 'dark', label: 'Dark' },
                        { value: 'system', label: 'System' },
                      ]}
                    />
                  </div>
                </div>

                <CustomCheckbox
                  checked={emailNotif}
                  onChange={setEmailNotif}
                  label="Receive audit and security email notifications"
                />

                <div className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <div className="text-[var(--text-muted)]">AI Requests (recent)</div>
                    <div className="text-lg font-bold tabular-nums mt-0.5">{usage.requestsCount}</div>
                  </div>
                  <div>
                    <div className="text-[var(--text-muted)]">Tokens Consumed</div>
                    <div className="text-lg font-bold tabular-nums mt-0.5">{usage.totalTokens.toLocaleString()}</div>
                  </div>
                </div>

                <button type="button" onClick={handleSavePreferences} disabled={saving} className="px-5 py-2.5 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs font-semibold cursor-pointer">
                  {saving ? 'Saving…' : 'Save Preferences'}
                </button>
              </div>
            )}

            {tab === 'privacy' && (
              <div className="space-y-5">
                <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 space-y-3">
                  <h2 className="text-sm font-semibold">Export Personal Data</h2>
                  <p className="text-xs text-[var(--text-secondary)]">Download your profile, workspace list, and usage summary in JSON format.</p>
                  <button type="button" onClick={handleExportPersonalData} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] text-xs font-medium cursor-pointer">
                    <Download className="w-3.5 h-3.5" /> Export JSON
                  </button>
                </div>

                <div className="rounded-2xl border border-[var(--status-error-border)] bg-[var(--status-error-bg)] p-6 space-y-3">
                  <h2 className="text-sm font-semibold" style={{ color: 'var(--status-error)' }}>Delete Account</h2>
                  <p className="text-xs text-[var(--text-secondary)]">Permanently removes your account, personal profile, and owned workspaces. Type <strong>DELETE</strong> to confirm.</p>
                  <div className="flex gap-2">
                    <input
                      value={deleteConfirm}
                      onChange={(e) => setDeleteConfirm(e.target.value)}
                      placeholder="Type DELETE"
                      className="px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] text-xs"
                    />
                    <button type="button" onClick={handleDeleteAccount} className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold cursor-pointer">
                      Delete Permanently
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </AppShell>
  );
}

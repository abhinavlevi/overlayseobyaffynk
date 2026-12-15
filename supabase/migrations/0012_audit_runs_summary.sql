-- Add summary jsonb to audit_runs to store discovered URL list & sitemap flag
ALTER TABLE public.audit_runs
  ADD COLUMN IF NOT EXISTS summary jsonb NOT NULL DEFAULT '{}'::jsonb;

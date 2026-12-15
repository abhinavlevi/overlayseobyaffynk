-- OverlaySEO Guided Onboarding & Discovery Schema Extensions
-- Non-destructive & idempotent migration

ALTER TABLE public.websites
  ADD COLUMN IF NOT EXISTS site_title text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS favicon_url text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS detected_platform text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS onboarding_step integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS onboarding_completed boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS priority_pages text[] NOT NULL DEFAULT '{}'::text[],
  ADD COLUMN IF NOT EXISTS last_crawled_at timestamptz;

ALTER TABLE public.brand_profiles
  ADD COLUMN IF NOT EXISTS tone_styles text[] NOT NULL DEFAULT ARRAY['professional']::text[],
  ADD COLUMN IF NOT EXISTS content_length_preference text NOT NULL DEFAULT 'balanced'
    CHECK (content_length_preference IN ('short', 'balanced', 'detailed')),
  ADD COLUMN IF NOT EXISTS inferred_metadata jsonb NOT NULL DEFAULT '{}'::jsonb;

ALTER TABLE public.audience_profiles
  ADD COLUMN IF NOT EXISTS target_locations text[] NOT NULL DEFAULT '{}'::text[],
  ADD COLUMN IF NOT EXISTS customer_type text NOT NULL DEFAULT 'both'
    CHECK (customer_type IN ('individuals', 'businesses', 'both')),
  ADD COLUMN IF NOT EXISTS inferred_metadata jsonb NOT NULL DEFAULT '{}'::jsonb;

-- Ensure background_jobs supports onboarding discovery jobs cleanly
ALTER TABLE public.background_jobs
  DROP CONSTRAINT IF EXISTS background_jobs_job_type_check;

ALTER TABLE public.background_jobs
  ADD CONSTRAINT background_jobs_job_type_check
  CHECK (job_type IN ('full_crawl', 'onboarding_discovery', 'ai_readiness', 'export_report', 'cleanup'));

-- OverlaySEO Production Infrastructure Hardening, Missing Entities, Triggers & Storage RLS
-- Non-destructive & idempotent migration

-- 1. Optional pgvector extension for semantic website knowledge retrieval
DO $$
BEGIN
  CREATE EXTENSION IF NOT EXISTS vector;
EXCEPTION WHEN OTHERS THEN
  RAISE NOTICE 'pgvector extension not available, skipping';
END $$;

-- 2. Harden SECURITY DEFINER functions with explicit search_path
CREATE OR REPLACE FUNCTION public.is_workspace_member(ws_id uuid, allowed_roles text[] DEFAULT ARRAY['owner','admin','editor','viewer'])
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.workspace_members
    WHERE workspace_id = ws_id
      AND user_id = auth.uid()
      AND role = ANY(allowed_roles)
  );
$$;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  new_ws_id uuid;
  ws_slug text;
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    NEW.id,
    COALESCE(NEW.email, ''),
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(COALESCE(NEW.email, 'user'), '@', 1))
  )
  ON CONFLICT (id) DO NOTHING;

  ws_slug := 'ws-' || substr(replace(NEW.id::text, '-', ''), 1, 12);

  INSERT INTO public.workspaces (name, slug, owner_id)
  VALUES (
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'Personal') || '''s Workspace',
    ws_slug,
    NEW.id
  )
  RETURNING id INTO new_ws_id;

  INSERT INTO public.workspace_members (workspace_id, user_id, role)
  VALUES (new_ws_id, NEW.id, 'owner')
  ON CONFLICT DO NOTHING;

  INSERT INTO public.user_preferences (user_id)
  VALUES (NEW.id)
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$$;

-- 3. Automatic updated_at trigger function
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- 4. Additional Core & Intelligence Tables

CREATE TABLE IF NOT EXISTS public.user_preferences (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  theme text NOT NULL DEFAULT 'light' CHECK (theme IN ('light', 'dark', 'system')),
  default_ai_provider text NOT NULL DEFAULT 'openai' CHECK (default_ai_provider IN ('anthropic', 'openai', 'gemini')),
  email_notifications boolean NOT NULL DEFAULT true,
  onboarding_dismissed boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.workspace_invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  email text NOT NULL,
  role text NOT NULL DEFAULT 'editor' CHECK (role IN ('admin', 'editor', 'viewer')),
  invited_by uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  token text NOT NULL UNIQUE,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'revoked', 'expired')),
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '7 days'),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.website_sections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  website_id uuid NOT NULL REFERENCES public.websites(id) ON DELETE CASCADE,
  page_id uuid REFERENCES public.website_pages(id) ON DELETE CASCADE,
  section_type text NOT NULL,
  label text NOT NULL DEFAULT '',
  selector text NOT NULL DEFAULT '',
  text_content text NOT NULL DEFAULT '',
  word_count integer NOT NULL DEFAULT 0,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.website_knowledge_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  website_id uuid NOT NULL REFERENCES public.websites(id) ON DELETE CASCADE,
  source_type text NOT NULL CHECK (source_type IN ('crawl', 'onboarding', 'upload', 'manual')),
  title text NOT NULL,
  content text NOT NULL,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.website_knowledge_chunks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  website_id uuid NOT NULL REFERENCES public.websites(id) ON DELETE CASCADE,
  document_id uuid NOT NULL REFERENCES public.website_knowledge_documents(id) ON DELETE CASCADE,
  chunk_index integer NOT NULL DEFAULT 0,
  content text NOT NULL,
  token_count integer NOT NULL DEFAULT 0,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Add vector column if pgvector is available
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'vector') THEN
    ALTER TABLE public.website_knowledge_chunks
      ADD COLUMN IF NOT EXISTS embedding vector(1536);
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.external_integrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  provider text NOT NULL CHECK (provider IN ('google_search_console', 'google_analytics', 'anthropic', 'openai', 'gemini', 'pagespeed', 'mcp')),
  display_name text NOT NULL,
  status text NOT NULL DEFAULT 'disconnected' CHECK (status IN ('connected', 'disconnected', 'error')),
  public_config jsonb NOT NULL DEFAULT '{}'::jsonb,
  last_verified_at timestamptz,
  created_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (workspace_id, provider)
);

-- Strictly server-only credentials table (no client RLS read policy)
CREATE TABLE IF NOT EXISTS public.integration_credentials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  integration_id uuid NOT NULL UNIQUE REFERENCES public.external_integrations(id) ON DELETE CASCADE,
  workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  encrypted_secret text NOT NULL,
  key_hint text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.security_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  workspace_id uuid REFERENCES public.workspaces(id) ON DELETE SET NULL,
  event_type text NOT NULL,
  severity text NOT NULL DEFAULT 'info' CHECK (severity IN ('info', 'low', 'medium', 'high', 'critical')),
  ip_address text,
  user_agent text,
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  actor_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  action text NOT NULL,
  resource_type text NOT NULL,
  resource_id text,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.background_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  website_id uuid REFERENCES public.websites(id) ON DELETE CASCADE,
  job_type text NOT NULL CHECK (job_type IN ('full_crawl', 'ai_readiness', 'export_report', 'cleanup')),
  status text NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'running', 'completed', 'failed', 'cancelled')),
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  result jsonb NOT NULL DEFAULT '{}'::jsonb,
  error_message text,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.workspace_usage (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  period_start date NOT NULL DEFAULT date_trunc('month', now())::date,
  pages_crawled integer NOT NULL DEFAULT 0,
  ai_requests_count integer NOT NULL DEFAULT 0,
  ai_tokens_used bigint NOT NULL DEFAULT 0,
  storage_bytes bigint NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (workspace_id, period_start)
);

-- 5. Indexes
CREATE INDEX IF NOT EXISTS idx_website_sections_website ON public.website_sections(website_id);
CREATE INDEX IF NOT EXISTS idx_knowledge_docs_website ON public.website_knowledge_documents(website_id);
CREATE INDEX IF NOT EXISTS idx_knowledge_chunks_doc ON public.website_knowledge_chunks(document_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_ws_created ON public.audit_logs(workspace_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_security_events_created ON public.security_events(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_background_jobs_ws_status ON public.background_jobs(workspace_id, status);
CREATE INDEX IF NOT EXISTS idx_rate_limit_lookup ON public.rate_limit_events(scope_key, endpoint, created_at DESC);

-- 6. Attach updated_at triggers
DO $$
DECLARE
  t text;
  tables text[] := ARRAY[
    'profiles', 'workspaces', 'websites', 'brand_profiles', 'audience_profiles',
    'ai_readiness_assessments', 'subscriptions', 'user_preferences',
    'workspace_invitations', 'website_sections', 'website_knowledge_documents',
    'external_integrations', 'integration_credentials', 'background_jobs', 'workspace_usage'
  ];
BEGIN
  FOREACH t IN ARRAY tables LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_updated_at ON public.%I;', t, t);
    EXECUTE format('CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();', t, t);
  END LOOP;
END $$;

-- 7. Enable RLS on all new tables
ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workspace_invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.website_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.website_knowledge_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.website_knowledge_chunks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.external_integrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.integration_credentials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.security_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.background_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workspace_usage ENABLE ROW LEVEL SECURITY;

-- 8. RLS Policies (Drop if exists then create for idempotency)
DO $$
BEGIN
  -- user_preferences
  DROP POLICY IF EXISTS "Users manage own preferences" ON public.user_preferences;
  CREATE POLICY "Users manage own preferences" ON public.user_preferences
    FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

  -- workspace_invitations
  DROP POLICY IF EXISTS "Admins manage workspace invitations" ON public.workspace_invitations;
  CREATE POLICY "Admins manage workspace invitations" ON public.workspace_invitations
    FOR ALL USING (public.is_workspace_member(workspace_id, ARRAY['owner','admin']))
    WITH CHECK (public.is_workspace_member(workspace_id, ARRAY['owner','admin']));

  -- website_sections
  DROP POLICY IF EXISTS "Members view website sections" ON public.website_sections;
  CREATE POLICY "Members view website sections" ON public.website_sections
    FOR SELECT USING (public.is_workspace_member(workspace_id));
  DROP POLICY IF EXISTS "Editors manage website sections" ON public.website_sections;
  CREATE POLICY "Editors manage website sections" ON public.website_sections
    FOR ALL USING (public.is_workspace_member(workspace_id, ARRAY['owner','admin','editor']))
    WITH CHECK (public.is_workspace_member(workspace_id, ARRAY['owner','admin','editor']));

  -- website_knowledge_documents
  DROP POLICY IF EXISTS "Members view knowledge docs" ON public.website_knowledge_documents;
  CREATE POLICY "Members view knowledge docs" ON public.website_knowledge_documents
    FOR SELECT USING (public.is_workspace_member(workspace_id));
  DROP POLICY IF EXISTS "Editors manage knowledge docs" ON public.website_knowledge_documents;
  CREATE POLICY "Editors manage knowledge docs" ON public.website_knowledge_documents
    FOR ALL USING (public.is_workspace_member(workspace_id, ARRAY['owner','admin','editor']))
    WITH CHECK (public.is_workspace_member(workspace_id, ARRAY['owner','admin','editor']));

  -- website_knowledge_chunks
  DROP POLICY IF EXISTS "Members view knowledge chunks" ON public.website_knowledge_chunks;
  CREATE POLICY "Members view knowledge chunks" ON public.website_knowledge_chunks
    FOR SELECT USING (public.is_workspace_member(workspace_id));
  DROP POLICY IF EXISTS "Editors manage knowledge chunks" ON public.website_knowledge_chunks;
  CREATE POLICY "Editors manage knowledge chunks" ON public.website_knowledge_chunks
    FOR ALL USING (public.is_workspace_member(workspace_id, ARRAY['owner','admin','editor']))
    WITH CHECK (public.is_workspace_member(workspace_id, ARRAY['owner','admin','editor']));

  -- external_integrations (public config only, secrets in integration_credentials)
  DROP POLICY IF EXISTS "Members view integrations" ON public.external_integrations;
  CREATE POLICY "Members view integrations" ON public.external_integrations
    FOR SELECT USING (public.is_workspace_member(workspace_id));
  DROP POLICY IF EXISTS "Admins manage integrations" ON public.external_integrations;
  CREATE POLICY "Admins manage integrations" ON public.external_integrations
    FOR ALL USING (public.is_workspace_member(workspace_id, ARRAY['owner','admin']))
    WITH CHECK (public.is_workspace_member(workspace_id, ARRAY['owner','admin']));

  -- integration_credentials: NO client policies (only service_role bypasses RLS)

  -- security_events: users can view only their own events
  DROP POLICY IF EXISTS "Users view own security events" ON public.security_events;
  CREATE POLICY "Users view own security events" ON public.security_events
    FOR SELECT USING (auth.uid() = user_id);

  -- audit_logs
  DROP POLICY IF EXISTS "Members view workspace audit logs" ON public.audit_logs;
  CREATE POLICY "Members view workspace audit logs" ON public.audit_logs
    FOR SELECT USING (public.is_workspace_member(workspace_id));

  -- background_jobs
  DROP POLICY IF EXISTS "Members view background jobs" ON public.background_jobs;
  CREATE POLICY "Members view background jobs" ON public.background_jobs
    FOR SELECT USING (public.is_workspace_member(workspace_id));
  DROP POLICY IF EXISTS "Editors create background jobs" ON public.background_jobs;
  CREATE POLICY "Editors create background jobs" ON public.background_jobs
    FOR INSERT WITH CHECK (public.is_workspace_member(workspace_id, ARRAY['owner','admin','editor']));

  -- workspace_usage
  DROP POLICY IF EXISTS "Members view workspace usage" ON public.workspace_usage;
  CREATE POLICY "Members view workspace usage" ON public.workspace_usage
    FOR SELECT USING (public.is_workspace_member(workspace_id));
END $$;

-- 9. Private Storage Buckets with File Size & MIME Restrictions
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('user-avatars', 'user-avatars', false, 5242880, ARRAY['image/png','image/jpeg','image/webp']),
  ('website-assets', 'website-assets', false, 10485760, ARRAY['image/png','image/jpeg','image/webp','image/svg+xml']),
  ('brand-assets', 'brand-assets', false, 10485760, ARRAY['image/png','image/jpeg','image/webp','image/svg+xml','application/pdf']),
  ('uploaded-documents', 'uploaded-documents', false, 10485760, ARRAY['application/pdf','text/plain','text/markdown','text/csv','application/json']),
  ('audit-exports', 'audit-exports', false, 20971520, ARRAY['application/json','text/csv','text/markdown','application/pdf']),
  ('report-exports', 'report-exports', false, 20971520, ARRAY['application/json','text/csv','text/markdown','application/pdf']),
  ('temporary-processing', 'temporary-processing', false, 20971520, NULL)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- 10. Storage Object RLS Policies (path convention: <workspace_id>/... or <user_id>/... for avatars)
DO $$
BEGIN
  DROP POLICY IF EXISTS "Users manage own avatar objects" ON storage.objects;
  CREATE POLICY "Users manage own avatar objects" ON storage.objects
    FOR ALL
    USING (
      bucket_id = 'user-avatars'
      AND auth.uid()::text = (storage.foldername(name))[1]
    )
    WITH CHECK (
      bucket_id = 'user-avatars'
      AND auth.uid()::text = (storage.foldername(name))[1]
    );

  DROP POLICY IF EXISTS "Workspace members read workspace storage objects" ON storage.objects;
  CREATE POLICY "Workspace members read workspace storage objects" ON storage.objects
    FOR SELECT
    USING (
      bucket_id IN ('website-assets', 'brand-assets', 'uploaded-documents', 'audit-exports', 'report-exports', 'temporary-processing')
      AND (storage.foldername(name))[1] ~ '^[0-9a-fA-F-]{36}$'
      AND public.is_workspace_member(((storage.foldername(name))[1])::uuid)
    );

  DROP POLICY IF EXISTS "Workspace editors write workspace storage objects" ON storage.objects;
  CREATE POLICY "Workspace editors write workspace storage objects" ON storage.objects
    FOR INSERT
    WITH CHECK (
      bucket_id IN ('website-assets', 'brand-assets', 'uploaded-documents', 'audit-exports', 'report-exports', 'temporary-processing')
      AND (storage.foldername(name))[1] ~ '^[0-9a-fA-F-]{36}$'
      AND public.is_workspace_member(((storage.foldername(name))[1])::uuid, ARRAY['owner','admin','editor'])
    );

  DROP POLICY IF EXISTS "Workspace editors delete workspace storage objects" ON storage.objects;
  CREATE POLICY "Workspace editors delete workspace storage objects" ON storage.objects
    FOR DELETE
    USING (
      bucket_id IN ('website-assets', 'brand-assets', 'uploaded-documents', 'audit-exports', 'report-exports', 'temporary-processing')
      AND (storage.foldername(name))[1] ~ '^[0-9a-fA-F-]{36}$'
      AND public.is_workspace_member(((storage.foldername(name))[1])::uuid, ARRAY['owner','admin','editor'])
    );
END $$;

-- 11. Schema & Table Grants (RLS enforces row-level access; integration_credentials remains server-only)
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON public.subscription_plans TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
REVOKE ALL ON public.integration_credentials FROM anon, authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;

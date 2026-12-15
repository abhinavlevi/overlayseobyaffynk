-- OverlaySEO Strict Workspace Ownership, Entitlements, Usage Metering & Billing Architecture
-- Non-destructive & idempotent migration

-- 1. Extend subscription_plans with workspace, team, storage, and feature entitlements
ALTER TABLE public.subscription_plans
  ADD COLUMN IF NOT EXISTS max_workspaces integer NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS max_members integer NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS max_storage_mb integer NOT NULL DEFAULT 50,
  ADD COLUMN IF NOT EXISTS features jsonb NOT NULL DEFAULT '{}'::jsonb;

INSERT INTO public.subscription_plans (id, name, max_websites, max_pages_per_audit, max_ai_requests_month, max_workspaces, max_members, max_storage_mb, features)
VALUES
  ('free', 'Free', 1, 10, 25, 1, 1, 50, '{"studio": true, "mcp": false, "exports": ["csv"]}'::jsonb),
  ('starter', 'Starter', 1, 50, 150, 3, 2, 250, '{"studio": true, "mcp": true, "exports": ["csv", "json"]}'::jsonb),
  ('growth', 'Growth', 1, 150, 500, 5, 5, 1000, '{"studio": true, "mcp": true, "exports": ["csv", "json", "pdf"]}'::jsonb),
  ('pro', 'Pro', 1, 250, 1000, 10, 10, 5000, '{"studio": true, "mcp": true, "exports": ["csv", "json", "pdf"]}'::jsonb),
  ('agency', 'Agency / Enterprise', 1, 2500, 10000, 50, 50, 25000, '{"studio": true, "mcp": true, "exports": ["csv", "json", "pdf"]}'::jsonb)
ON CONFLICT (id) DO UPDATE SET
  max_workspaces = EXCLUDED.max_workspaces,
  max_members = EXCLUDED.max_members,
  max_storage_mb = EXCLUDED.max_storage_mb,
  features = EXCLUDED.features;

-- 2. Extend subscriptions with lifecycle & billing metadata
ALTER TABLE public.subscriptions
  ADD COLUMN IF NOT EXISTS billing_provider text DEFAULT 'manual',
  ADD COLUMN IF NOT EXISTS external_subscription_id text,
  ADD COLUMN IF NOT EXISTS billing_interval text DEFAULT 'monthly',
  ADD COLUMN IF NOT EXISTS current_period_start timestamptz DEFAULT now(),
  ADD COLUMN IF NOT EXISTS current_period_end timestamptz,
  ADD COLUMN IF NOT EXISTS cancel_at timestamptz,
  ADD COLUMN IF NOT EXISTS grace_period_ends_at timestamptz,
  ADD COLUMN IF NOT EXISTS entitlement_version integer NOT NULL DEFAULT 1;

-- 3. Active workspace preference on user_preferences
ALTER TABLE public.user_preferences
  ADD COLUMN IF NOT EXISTS active_workspace_id uuid REFERENCES public.workspaces(id) ON DELETE SET NULL;

-- 4. Cross-workspace verified domain uniqueness
-- Two workspaces cannot both hold verified ownership of the same registrable root domain
CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_verified_root_domain
  ON public.websites (lower(root_domain))
  WHERE verified = true AND root_domain IS NOT NULL AND root_domain <> '';

-- 5. Idempotent usage metering table
CREATE TABLE IF NOT EXISTS public.usage_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  user_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  website_id uuid REFERENCES public.websites(id) ON DELETE SET NULL,
  feature text NOT NULL,
  operation text NOT NULL,
  quantity integer NOT NULL DEFAULT 1 CHECK (quantity >= 0),
  idempotency_key text NOT NULL UNIQUE,
  billing_period text NOT NULL,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_usage_records_ws_period
  ON public.usage_records (workspace_id, feature, billing_period);

-- 6. Idempotent billing webhook event log
CREATE TABLE IF NOT EXISTS public.billing_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid REFERENCES public.workspaces(id) ON DELETE SET NULL,
  provider text NOT NULL,
  provider_event_id text NOT NULL UNIQUE,
  event_type text NOT NULL,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  processed_at timestamptz NOT NULL DEFAULT now()
);

-- 7. Domain verification audit history
CREATE TABLE IF NOT EXISTS public.domain_verification_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  website_id uuid NOT NULL REFERENCES public.websites(id) ON DELETE CASCADE,
  root_domain text NOT NULL,
  method text NOT NULL,
  status text NOT NULL CHECK (status IN ('pending', 'verified', 'failed', 'expired', 'suspended')),
  diagnostic text,
  checked_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  checked_at timestamptz NOT NULL DEFAULT now()
);

-- 8. Workspace activity events
CREATE TABLE IF NOT EXISTS public.workspace_activity_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  actor_user_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  event_type text NOT NULL,
  summary text NOT NULL,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 9. Strict RLS on new tables
ALTER TABLE public.usage_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.billing_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.domain_verification_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workspace_activity_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Workspace members read usage records" ON public.usage_records;
CREATE POLICY "Workspace members read usage records" ON public.usage_records
  FOR SELECT USING (public.is_workspace_member(workspace_id));

DROP POLICY IF EXISTS "Workspace editors insert usage records" ON public.usage_records;
CREATE POLICY "Workspace editors insert usage records" ON public.usage_records
  FOR INSERT WITH CHECK (public.is_workspace_member(workspace_id, ARRAY['owner','admin','editor']));

DROP POLICY IF EXISTS "Workspace owners read billing events" ON public.billing_events;
CREATE POLICY "Workspace owners read billing events" ON public.billing_events
  FOR SELECT USING (workspace_id IS NOT NULL AND public.is_workspace_member(workspace_id, ARRAY['owner']));

DROP POLICY IF EXISTS "Workspace members read verification history" ON public.domain_verification_records;
CREATE POLICY "Workspace members read verification history" ON public.domain_verification_records
  FOR SELECT USING (public.is_workspace_member(workspace_id));

DROP POLICY IF EXISTS "Workspace admins insert verification history" ON public.domain_verification_records;
CREATE POLICY "Workspace admins insert verification history" ON public.domain_verification_records
  FOR INSERT WITH CHECK (public.is_workspace_member(workspace_id, ARRAY['owner','admin']));

DROP POLICY IF EXISTS "Workspace members read activity" ON public.workspace_activity_events;
CREATE POLICY "Workspace members read activity" ON public.workspace_activity_events
  FOR SELECT USING (public.is_workspace_member(workspace_id));

DROP POLICY IF EXISTS "Workspace editors insert activity" ON public.workspace_activity_events;
CREATE POLICY "Workspace editors insert activity" ON public.workspace_activity_events
  FOR INSERT WITH CHECK (public.is_workspace_member(workspace_id, ARRAY['owner','admin','editor']));

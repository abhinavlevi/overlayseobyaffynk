-- OverlaySEO Workspace Administration, Team Invitations, ABAC & Billing Details
-- Non-destructive & idempotent migration

-- 1. Extend workspaces with description, logo, status & staged deletion metadata
ALTER TABLE public.workspaces
  ADD COLUMN IF NOT EXISTS description text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS logo_url text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'pending_deletion', 'suspended')),
  ADD COLUMN IF NOT EXISTS deletion_requested_at timestamptz,
  ADD COLUMN IF NOT EXISTS deletion_requested_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL;

-- 2. Extend workspace_members with membership status, ABAC custom_permissions, and last_active_at
ALTER TABLE public.workspace_members
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'suspended')),
  ADD COLUMN IF NOT EXISTS custom_permissions jsonb NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS last_active_at timestamptz;

-- 3. Workspace invitations table (single-use hashed tokens, email-bound, expirable)
CREATE TABLE IF NOT EXISTS public.workspace_invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  email text NOT NULL,
  role text NOT NULL CHECK (role IN ('admin', 'editor', 'viewer')) DEFAULT 'editor',
  token_hash text NOT NULL UNIQUE,
  status text NOT NULL CHECK (status IN ('pending', 'accepted', 'expired', 'revoked', 'failed')) DEFAULT 'pending',
  custom_permissions jsonb NOT NULL DEFAULT '{}'::jsonb,
  invited_by uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL,
  accepted_at timestamptz,
  accepted_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ws_invitations_ws_email
  ON public.workspace_invitations (workspace_id, lower(email), status);

-- 4. Workspace billing details (no raw card numbers)
CREATE TABLE IF NOT EXISTS public.billing_details (
  workspace_id uuid PRIMARY KEY REFERENCES public.workspaces(id) ON DELETE CASCADE,
  billing_email text NOT NULL DEFAULT '',
  billing_name text NOT NULL DEFAULT '',
  company_name text NOT NULL DEFAULT '',
  tax_id text NOT NULL DEFAULT '',
  address_line1 text NOT NULL DEFAULT '',
  city text NOT NULL DEFAULT '',
  country text NOT NULL DEFAULT '',
  postal_code text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 5. Workspace invoices table
CREATE TABLE IF NOT EXISTS public.invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  provider text NOT NULL DEFAULT 'stripe',
  external_invoice_id text UNIQUE,
  amount_cents integer NOT NULL DEFAULT 0,
  currency text NOT NULL DEFAULT 'USD',
  status text NOT NULL CHECK (status IN ('paid', 'open', 'failed', 'refunded')) DEFAULT 'paid',
  invoice_url text,
  period_start timestamptz,
  period_end timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 6. Strict RLS on new tables
ALTER TABLE public.workspace_invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.billing_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Workspace admins manage invitations" ON public.workspace_invitations;
CREATE POLICY "Workspace admins manage invitations" ON public.workspace_invitations
  FOR ALL
  USING (public.is_workspace_member(workspace_id, ARRAY['owner','admin']))
  WITH CHECK (public.is_workspace_member(workspace_id, ARRAY['owner','admin']));

DROP POLICY IF EXISTS "Workspace owners manage billing details" ON public.billing_details;
CREATE POLICY "Workspace owners manage billing details" ON public.billing_details
  FOR ALL
  USING (public.is_workspace_member(workspace_id, ARRAY['owner']))
  WITH CHECK (public.is_workspace_member(workspace_id, ARRAY['owner']));

DROP POLICY IF EXISTS "Workspace owners read invoices" ON public.invoices;
CREATE POLICY "Workspace owners read invoices" ON public.invoices
  FOR SELECT
  USING (public.is_workspace_member(workspace_id, ARRAY['owner']));

-- OverlaySEO Single-Domain Workspace, Domain Verification & Onboarding Gate
-- Non-destructive & idempotent migration

-- 1. Workspace single-domain & onboarding columns
ALTER TABLE public.workspaces
  ADD COLUMN IF NOT EXISTS primary_root_domain text,
  ADD COLUMN IF NOT EXISTS basic_onboarding_completed boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS onboarding_status jsonb NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS migration_conflict boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS migration_conflict_details jsonb NOT NULL DEFAULT '{}'::jsonb;

-- 2. Website root_domain & verification metadata columns
ALTER TABLE public.websites
  ADD COLUMN IF NOT EXISTS root_domain text,
  ADD COLUMN IF NOT EXISTS verification_method text,
  ADD COLUMN IF NOT EXISTS verified_at timestamptz,
  ADD COLUMN IF NOT EXISTS verification_error text;

-- Backfill root_domain where missing
UPDATE public.websites
SET root_domain = lower(regexp_replace(domain, '^www\.', ''))
WHERE root_domain IS NULL OR root_domain = '';

-- 3. Safe existing workspace migration & conflict detection (never deletes customer data)
DO $$
DECLARE
  ws_rec record;
  distinct_domains text[];
BEGIN
  FOR ws_rec IN SELECT id, primary_root_domain FROM public.workspaces LOOP
    SELECT array_agg(DISTINCT lower(coalesce(nullif(root_domain, ''), domain)))
    INTO distinct_domains
    FROM public.websites
    WHERE workspace_id = ws_rec.id;

    IF distinct_domains IS NOT NULL AND array_length(distinct_domains, 1) = 1 THEN
      UPDATE public.workspaces
      SET
        primary_root_domain = coalesce(primary_root_domain, distinct_domains[1]),
        basic_onboarding_completed = true
      WHERE id = ws_rec.id;
    ELSIF distinct_domains IS NOT NULL AND array_length(distinct_domains, 1) > 1 THEN
      UPDATE public.workspaces
      SET
        migration_conflict = true,
        migration_conflict_details = jsonb_build_object(
          'detected_domains', to_jsonb(distinct_domains),
          'flagged_at', now()
        )
      WHERE id = ws_rec.id;
    END IF;
  END LOOP;
END $$;

-- 4. Atomic trigger enforcing one root domain per workspace (prevents concurrent race conditions)
CREATE OR REPLACE FUNCTION public.enforce_single_root_domain_per_workspace()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  ws_root text;
  candidate_root text;
BEGIN
  candidate_root := lower(trim(coalesce(nullif(NEW.root_domain, ''), NEW.domain)));
  IF candidate_root IS NULL OR candidate_root = '' THEN
    RAISE EXCEPTION 'A valid root domain is required for each website.';
  END IF;
  NEW.root_domain := candidate_root;

  -- Lock workspace row to prevent race conditions across concurrent requests
  SELECT primary_root_domain
  INTO ws_root
  FROM public.workspaces
  WHERE id = NEW.workspace_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Workspace % does not exist.', NEW.workspace_id;
  END IF;

  IF ws_root IS NULL OR ws_root = '' THEN
    UPDATE public.workspaces
    SET primary_root_domain = candidate_root,
        updated_at = now()
    WHERE id = NEW.workspace_id;
  ELSIF lower(ws_root) <> candidate_root THEN
    RAISE EXCEPTION 'Workspace is locked to primary root domain %. Create a separate workspace for %.', ws_root, candidate_root;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_enforce_single_root_domain ON public.websites;
CREATE TRIGGER trg_enforce_single_root_domain
  BEFORE INSERT OR UPDATE OF workspace_id, root_domain, domain ON public.websites
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_single_root_domain_per_workspace();

-- 5. Make handle_new_user() idempotent so retries/callbacks never create duplicate workspaces
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  existing_ws_id uuid;
  new_ws_id uuid;
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (new.id, coalesce(new.email, ''), coalesce(new.raw_user_meta_data->>'full_name', ''))
  ON CONFLICT (id) DO NOTHING;

  SELECT workspace_id INTO existing_ws_id
  FROM public.workspace_members
  WHERE user_id = new.id
  ORDER BY created_at ASC
  LIMIT 1;

  IF existing_ws_id IS NULL THEN
    INSERT INTO public.workspaces (name, slug, owner_id, basic_onboarding_completed)
    VALUES ('Personal Workspace', 'ws-' || substr(new.id::text, 1, 8), new.id, false)
    ON CONFLICT (slug) DO UPDATE SET updated_at = now()
    RETURNING id INTO new_ws_id;

    INSERT INTO public.workspace_members (workspace_id, user_id, role)
    VALUES (new_ws_id, new.id, 'owner')
    ON CONFLICT (workspace_id, user_id) DO NOTHING;

    INSERT INTO public.subscriptions (workspace_id, plan_id, status)
    VALUES (new_ws_id, 'free', 'active')
    ON CONFLICT (workspace_id) DO NOTHING;
  END IF;

  RETURN new;
END;
$$;

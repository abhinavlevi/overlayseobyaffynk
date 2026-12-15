-- OverlaySEO Agentic AI Platform Schema
-- Non-destructive & idempotent migration

CREATE TABLE IF NOT EXISTS public.agent_configs (
  workspace_id uuid PRIMARY KEY REFERENCES public.workspaces(id) ON DELETE CASCADE,
  enabled boolean NOT NULL DEFAULT true,
  autonomy_level integer NOT NULL DEFAULT 2 CHECK (autonomy_level BETWEEN 1 AND 4),
  preferred_provider text NOT NULL DEFAULT 'openai',
  preferred_model text NOT NULL DEFAULT '',
  monthly_token_cap integer NOT NULL DEFAULT 500000,
  allowed_tools jsonb NOT NULL DEFAULT '["get_website_overview","crawl_page_metadata","check_robots_and_sitemap","check_broken_links","analyze_aeo_geo_readiness","analyze_content_gaps","create_optimization_proposal"]'::jsonb,
  auto_categories jsonb NOT NULL DEFAULT '{"audit":false,"technical_monitor":false,"broken_links":false,"sitemap_monitor":false,"ai_readiness":false,"weekly_report":false}'::jsonb,
  updated_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.agent_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  website_id uuid REFERENCES public.websites(id) ON DELETE SET NULL,
  created_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  agent_type text NOT NULL DEFAULT 'orchestrator',
  objective text NOT NULL,
  status text NOT NULL DEFAULT 'queued' CHECK (
    status IN (
      'draft',
      'planning',
      'awaiting_approval',
      'approved',
      'queued',
      'running',
      'verifying',
      'completed',
      'partially_completed',
      'failed',
      'cancelled',
      'rejected'
    )
  ),
  autonomy_level integer NOT NULL DEFAULT 2,
  plan_json jsonb NOT NULL DEFAULT '[]'::jsonb,
  result_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  verification_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  evidence_json jsonb NOT NULL DEFAULT '[]'::jsonb,
  tools_used jsonb NOT NULL DEFAULT '[]'::jsonb,
  provider text NOT NULL DEFAULT '',
  model text NOT NULL DEFAULT '',
  input_tokens integer NOT NULL DEFAULT 0,
  output_tokens integer NOT NULL DEFAULT 0,
  estimated_cost_usd numeric(10, 6) NOT NULL DEFAULT 0,
  duration_ms integer NOT NULL DEFAULT 0,
  error_message text NOT NULL DEFAULT '',
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_agent_tasks_ws_created ON public.agent_tasks (workspace_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.agent_approvals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id uuid REFERENCES public.agent_tasks(id) ON DELETE CASCADE,
  workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  action_type text NOT NULL,
  target_url text NOT NULL DEFAULT '',
  before_snapshot jsonb NOT NULL DEFAULT '{}'::jsonb,
  after_proposal jsonb NOT NULL DEFAULT '{}'::jsonb,
  proposal_hash text NOT NULL,
  risk_level text NOT NULL DEFAULT 'medium' CHECK (risk_level IN ('low', 'medium', 'high')),
  reason text NOT NULL DEFAULT '',
  required_permission text NOT NULL DEFAULT 'content:write',
  status text NOT NULL DEFAULT 'pending' CHECK (
    status IN ('pending', 'approved', 'rejected', 'executed', 'reverted')
  ),
  decided_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  decided_at timestamptz,
  executed_at timestamptz,
  reverted_at timestamptz,
  verification_outcome jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_agent_approvals_ws_status ON public.agent_approvals (workspace_id, status, created_at DESC);

CREATE TABLE IF NOT EXISTS public.agent_tool_calls (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id uuid REFERENCES public.agent_tasks(id) ON DELETE CASCADE,
  workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  user_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  tool_name text NOT NULL,
  risk_level text NOT NULL DEFAULT 'read',
  redacted_input jsonb NOT NULL DEFAULT '{}'::jsonb,
  output_summary jsonb NOT NULL DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'ok' CHECK (status IN ('ok', 'denied', 'failed')),
  duration_ms integer NOT NULL DEFAULT 0,
  error_message text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_agent_tool_calls_ws_created ON public.agent_tool_calls (workspace_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.agent_memory (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  website_id uuid REFERENCES public.websites(id) ON DELETE SET NULL,
  memory_type text NOT NULL DEFAULT 'verified_fact' CHECK (
    memory_type IN ('verified_fact', 'user_provided', 'website_derived', 'ai_hypothesis', 'feedback')
  ),
  title text NOT NULL,
  content text NOT NULL,
  source_url text NOT NULL DEFAULT '',
  confidence numeric(4, 2) NOT NULL DEFAULT 0.90,
  verified boolean NOT NULL DEFAULT false,
  expires_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_agent_memory_ws_created ON public.agent_memory (workspace_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.agent_automations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  website_id uuid REFERENCES public.websites(id) ON DELETE SET NULL,
  name text NOT NULL,
  category text NOT NULL CHECK (
    category IN ('audit', 'technical_monitor', 'broken_links', 'sitemap_monitor', 'ai_readiness', 'weekly_report')
  ),
  cron_expression text NOT NULL DEFAULT '0 9 * * 1',
  autonomy_level integer NOT NULL DEFAULT 2 CHECK (autonomy_level BETWEEN 1 AND 4),
  enabled boolean NOT NULL DEFAULT true,
  last_run_at timestamptz,
  next_run_at timestamptz,
  last_status text NOT NULL DEFAULT 'idle',
  created_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.agent_configs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agent_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agent_approvals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agent_tool_calls ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agent_memory ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agent_automations ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'agent_configs',
    'agent_tasks',
    'agent_approvals',
    'agent_tool_calls',
    'agent_memory',
    'agent_automations'
  ]
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS "Workspace members access %1$s" ON public.%1$s;', t);
    EXECUTE format(
      'CREATE POLICY "Workspace members access %1$s" ON public.%1$s FOR ALL USING (EXISTS (SELECT 1 FROM public.workspace_members m WHERE m.workspace_id = %1$s.workspace_id AND m.user_id = auth.uid() AND m.status = ''active'')) WITH CHECK (EXISTS (SELECT 1 FROM public.workspace_members m WHERE m.workspace_id = %1$s.workspace_id AND m.user_id = auth.uid() AND m.status = ''active''));',
      t
    );
  END LOOP;
END $$;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
  public.agent_configs,
  public.agent_tasks,
  public.agent_approvals,
  public.agent_tool_calls,
  public.agent_memory,
  public.agent_automations
TO authenticated;

GRANT ALL ON TABLE
  public.agent_configs,
  public.agent_tasks,
  public.agent_approvals,
  public.agent_tool_calls,
  public.agent_memory,
  public.agent_automations
TO service_role;

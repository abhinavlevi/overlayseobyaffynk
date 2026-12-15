-- OverlaySEO by affynk — Core Multi-Tenant PostgreSQL Schema, RLS & Storage
-- Run via Supabase SQL Editor or `supabase db push`

create extension if not exists "pgcrypto";
create extension if not exists "vector";

-- ── 1. Identity & Multi-Tenant Workspaces ───────────────────────────────────
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  owner_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.workspace_members (
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null check (role in ('owner', 'admin', 'editor', 'viewer')),
  created_at timestamptz not null default now(),
  primary key (workspace_id, user_id)
);

-- ── 2. Websites & Knowledge System ──────────────────────────────────────────
create table if not exists public.websites (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name text not null,
  root_url text not null,
  domain text not null,
  primary_country text default 'US',
  primary_language text default 'en',
  verified boolean not null default false,
  verification_token text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (workspace_id, domain)
);

create table if not exists public.brand_profiles (
  id uuid primary key default gen_random_uuid(),
  website_id uuid not null unique references public.websites(id) on delete cascade,
  business_description text,
  value_proposition text,
  industry text,
  niche text,
  products_services jsonb not null default '[]'::jsonb,
  tone_style text default 'professional',
  preferred_vocabulary jsonb not null default '[]'::jsonb,
  avoid_phrases jsonb not null default '[]'::jsonb,
  seo_goals jsonb not null default '[]'::jsonb,
  target_keywords jsonb not null default '[]'::jsonb,
  competitors jsonb not null default '[]'::jsonb,
  user_confirmed boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists public.audience_profiles (
  id uuid primary key default gen_random_uuid(),
  website_id uuid not null unique references public.websites(id) on delete cascade,
  primary_audience text,
  secondary_audience text,
  customer_problems jsonb not null default '[]'::jsonb,
  buying_intent text,
  knowledge_level text default 'mixed',
  common_questions jsonb not null default '[]'::jsonb,
  user_confirmed boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists public.website_pages (
  id uuid primary key default gen_random_uuid(),
  website_id uuid not null references public.websites(id) on delete cascade,
  url text not null,
  canonical_url text,
  status_code integer,
  title text,
  meta_description text,
  h1_count integer default 0,
  h2_count integer default 0,
  word_count integer default 0,
  schema_types jsonb not null default '[]'::jsonb,
  last_crawled_at timestamptz default now(),
  unique (website_id, url)
);

-- ── 3. Audits, Issues & AI Readiness ────────────────────────────────────────
create table if not exists public.audit_runs (
  id uuid primary key default gen_random_uuid(),
  website_id uuid not null references public.websites(id) on delete cascade,
  mode text not null check (mode in ('quick', 'full')) default 'quick',
  status text not null check (status in ('queued', 'running', 'completed', 'failed')) default 'queued',
  pages_discovered integer not null default 0,
  pages_analyzed integer not null default 0,
  scores jsonb not null default '{}'::jsonb,
  error_message text,
  started_at timestamptz default now(),
  completed_at timestamptz
);

create table if not exists public.audit_issues (
  id uuid primary key default gen_random_uuid(),
  audit_run_id uuid not null references public.audit_runs(id) on delete cascade,
  website_id uuid not null references public.websites(id) on delete cascade,
  page_url text,
  severity text not null check (severity in ('critical', 'high', 'medium', 'low', 'opportunity')),
  category text not null,
  title text not null,
  why_it_matters text not null,
  recommended_fix text not null,
  technical_evidence jsonb not null default '{}'::jsonb,
  status text not null check (status in ('open', 'resolved', 'ignored')) default 'open',
  created_at timestamptz not null default now()
);

create table if not exists public.ai_readiness_assessments (
  id uuid primary key default gen_random_uuid(),
  website_id uuid not null unique references public.websites(id) on delete cascade,
  overall_score integer not null check (overall_score >= 0 and overall_score <= 100),
  state text not null check (state in ('Learning', 'Understanding', 'Almost ready', 'Optimization ready')),
  dimensions jsonb not null default '{}'::jsonb,
  missing_items jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- ── 4. AI Usage, MCP Tokens, Rate Limits & Subscriptions ────────────────────
create table if not exists public.ai_usage (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid references public.workspaces(id) on delete set null,
  user_id uuid references public.profiles(id) on delete set null,
  provider text not null,
  model text not null,
  request_type text not null,
  input_tokens integer default 0,
  output_tokens integer default 0,
  duration_ms integer default 0,
  status text not null check (status in ('success', 'error')),
  error_message text,
  created_at timestamptz not null default now()
);

create table if not exists public.mcp_access_tokens (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  token_hash text not null unique,
  scopes jsonb not null default '["read"]'::jsonb,
  last_used_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.rate_limit_events (
  id uuid primary key default gen_random_uuid(),
  scope_key text not null,
  endpoint text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_rate_limit_scope_time on public.rate_limit_events (scope_key, endpoint, created_at desc);

create table if not exists public.subscription_plans (
  id text primary key,
  name text not null,
  max_websites integer not null,
  max_pages_per_audit integer not null,
  max_ai_requests_month integer not null
);

insert into public.subscription_plans (id, name, max_websites, max_pages_per_audit, max_ai_requests_month)
values
  ('free', 'Free', 1, 10, 25),
  ('pro', 'Pro', 10, 250, 1000),
  ('business', 'Business', 100, 2500, 10000)
on conflict (id) do nothing;

create table if not exists public.subscriptions (
  workspace_id uuid primary key references public.workspaces(id) on delete cascade,
  plan_id text not null references public.subscription_plans(id) default 'free',
  status text not null default 'active',
  updated_at timestamptz not null default now()
);

-- ── 5. Helper Functions & Row Level Security (RLS) ──────────────────────────
create or replace function public.is_workspace_member(ws_id uuid, allowed_roles text[] default array['owner','admin','editor','viewer'])
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.workspace_members
    where workspace_id = ws_id
      and user_id = auth.uid()
      and role = any(allowed_roles)
  );
$$;

alter table public.profiles enable row level security;
alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.websites enable row level security;
alter table public.brand_profiles enable row level security;
alter table public.audience_profiles enable row level security;
alter table public.website_pages enable row level security;
alter table public.audit_runs enable row level security;
alter table public.audit_issues enable row level security;
alter table public.ai_readiness_assessments enable row level security;
alter table public.ai_usage enable row level security;
alter table public.mcp_access_tokens enable row level security;
alter table public.subscriptions enable row level security;

create policy "Users manage own profile" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "Members read workspaces" on public.workspaces
  for select using (public.is_workspace_member(id));

create policy "Owners manage workspaces" on public.workspaces
  for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());

create policy "Members read workspace membership" on public.workspace_members
  for select using (public.is_workspace_member(workspace_id));

create policy "Workspace members access websites" on public.websites
  for all using (public.is_workspace_member(workspace_id))
  with check (public.is_workspace_member(workspace_id, array['owner','admin','editor']));

create policy "Workspace members access brand profiles" on public.brand_profiles
  for all using (exists (select 1 from public.websites w where w.id = website_id and public.is_workspace_member(w.workspace_id)));

create policy "Workspace members access audience profiles" on public.audience_profiles
  for all using (exists (select 1 from public.websites w where w.id = website_id and public.is_workspace_member(w.workspace_id)));

create policy "Workspace members access website pages" on public.website_pages
  for all using (exists (select 1 from public.websites w where w.id = website_id and public.is_workspace_member(w.workspace_id)));

create policy "Workspace members access audit runs" on public.audit_runs
  for all using (exists (select 1 from public.websites w where w.id = website_id and public.is_workspace_member(w.workspace_id)));

create policy "Workspace members access audit issues" on public.audit_issues
  for all using (exists (select 1 from public.websites w where w.id = website_id and public.is_workspace_member(w.workspace_id)));

create policy "Workspace members access readiness" on public.ai_readiness_assessments
  for all using (exists (select 1 from public.websites w where w.id = website_id and public.is_workspace_member(w.workspace_id)));

create policy "Workspace members read AI usage" on public.ai_usage
  for select using (workspace_id is not null and public.is_workspace_member(workspace_id));

create policy "Workspace admins manage MCP tokens" on public.mcp_access_tokens
  for all using (public.is_workspace_member(workspace_id, array['owner','admin']));

create policy "Workspace members read subscriptions" on public.subscriptions
  for select using (public.is_workspace_member(workspace_id));

-- ── 6. Auto-create Profile & Default Workspace on Signup ────────────────────
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
as $$
declare
  new_ws_id uuid;
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, coalesce(new.email, ''), coalesce(new.raw_user_meta_data->>'full_name', ''))
  on conflict (id) do nothing;

  insert into public.workspaces (name, slug, owner_id)
  values ('Personal Workspace', 'ws-' || substr(new.id::text, 1, 8), new.id)
  returning id into new_ws_id;

  insert into public.workspace_members (workspace_id, user_id, role)
  values (new_ws_id, new.id, 'owner');

  insert into public.subscriptions (workspace_id, plan_id, status)
  values (new_ws_id, 'free', 'active');

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ── 7. Private Storage Buckets ──────────────────────────────────────────────
insert into storage.buckets (id, name, public)
values
  ('brand-assets', 'brand-assets', false),
  ('audit-exports', 'audit-exports', false),
  ('report-exports', 'report-exports', false)
on conflict (id) do nothing;

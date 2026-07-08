-- Hey It's Me — Supabase schema.
-- The app runs on mock data until these env vars are set:
--   NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY
-- Run this in the Supabase SQL editor to provision the backend.

create extension if not exists "pgcrypto";

-- USERS ----------------------------------------------------------------------
create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text unique not null,
  proxy_name text,
  communication_style text default 'Warm',
  personality text,
  default_opening_line text,
  disclosure_required boolean not null default true,
  created_at timestamptz not null default now()
);

-- CONTACTS -------------------------------------------------------------------
create table if not exists public.contacts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  name text not null,
  phone text,
  email text,
  relationship_type text,
  circle text not null default 'Community',
  preferred_channel text not null default 'Call',
  consent_status text not null default 'Unknown',
  relationship_temperature text not null default 'Warm',
  last_real_contact_at timestamptz,
  last_ai_contact_at timestamptz,
  next_outreach_at timestamptz,
  notes text,
  is_trusted_safety_contact boolean not null default false,
  do_not_contact boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- OUTREACH RULES -------------------------------------------------------------
create table if not exists public.outreach_rules (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  contact_id uuid references public.contacts(id) on delete cascade,
  rule_name text not null,
  rule_type text not null,
  frequency text not null default 'Once',
  time_window text not null default 'Morning',
  requires_approval boolean not null default true,
  pause_if_user_unconfirmed boolean not null default true,
  escalation_enabled boolean not null default false,
  conversation_goal text,
  opening_script text,
  questions_to_ask text[] default '{}',
  things_to_avoid text[] default '{}',
  summary_format text,
  active boolean not null default true,
  next_run_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- WELLNESS CHECKS ------------------------------------------------------------
create table if not exists public.wellness_checks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  status text not null default 'checked_in',
  last_checked_in_at timestamptz,
  next_required_check_in_at timestamptz,
  missed_count int not null default 0,
  current_mode text not null default 'normal',
  daily_required boolean not null default true,
  weekly_required boolean not null default true,
  pause_on_miss boolean not null default true,
  escalation_delay_hours int not null default 24,
  grace_period_hours int not null default 3,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- SIMULATED CONVERSATIONS ----------------------------------------------------
create table if not exists public.simulated_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  contact_id uuid references public.contacts(id) on delete set null,
  outreach_rule_id uuid references public.outreach_rules(id) on delete set null,
  channel text not null,
  started_at timestamptz,
  ended_at timestamptz,
  duration_seconds int default 0,
  transcript jsonb not null default '[]',
  disclosure_accepted boolean not null default true,
  recipient_requested_stop boolean not null default false,
  recipient_requested_human_followup boolean not null default false,
  urgency_level text not null default 'Low',
  mood text,
  sentiment text,
  summary text,
  key_points text[] default '{}',
  action_items text[] default '{}',
  follow_up_recommendation text,
  created_at timestamptz not null default now()
);

-- ESCALATIONS ----------------------------------------------------------------
create table if not exists public.escalations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  contact_id uuid references public.contacts(id) on delete set null,
  escalation_type text not null,
  severity text not null default 'Low',
  message text,
  status text not null default 'open',
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);

-- Row Level Security (enable and scope to the authenticated user) -------------
alter table public.users enable row level security;
alter table public.contacts enable row level security;
alter table public.outreach_rules enable row level security;
alter table public.wellness_checks enable row level security;
alter table public.simulated_conversations enable row level security;
alter table public.escalations enable row level security;

-- Example policies (adjust auth.uid() mapping to your users table strategy).
create policy "own_contacts" on public.contacts
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own_rules" on public.outreach_rules
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own_wellness" on public.wellness_checks
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own_conversations" on public.simulated_conversations
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own_escalations" on public.escalations
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

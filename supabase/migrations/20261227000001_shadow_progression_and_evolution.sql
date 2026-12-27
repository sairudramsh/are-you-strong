-- Shadow Monarch Progressive Training System + System Difficulty Evolution
-- Additive migration: reuses workout_logs, daily_quests, xp_transactions, user_streaks, health_check_ins, recovery_days.
-- Strict own-row-only RLS (using (select auth.uid()) for optimal Postgres initplan).

-- 1. Optional RPE / RIR columns on existing workout_logs
alter table public.workout_logs
  add column if not exists rpe numeric(3,1) check (rpe is null or (rpe >= 1 and rpe <= 10)),
  add column if not exists rir smallint check (rir is null or (rir >= 0 and rir <= 10));

-- 2. Initial non-maximal fitness baseline
create table if not exists public.fitness_baselines (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  assessed_on date not null default current_date,
  push_score smallint not null check (push_score between 1 and 5),
  pull_score smallint not null check (pull_score between 1 and 5),
  lower_body_score smallint not null check (lower_body_score between 1 and 5),
  core_score smallint not null check (core_score between 1 and 5),
  cardio_score smallint not null check (cardio_score between 1 and 5),
  mobility_score smallint not null check (mobility_score between 1 and 5),
  computed_tier text not null check (computed_tier in ('foundation', 'developing', 'challenging', 'advanced')),
  computed_hunter_rank text not null check (computed_hunter_rank in ('E', 'D', 'C', 'B', 'A', 'S')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_fitness_baselines_user_date on public.fitness_baselines (user_id, assessed_on desc);

-- 3. Post-session difficulty, fatigue, soreness & sleep feedback
create table if not exists public.session_feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  feedback_date date not null default current_date,
  character_slug text not null,
  difficulty_rating text not null check (difficulty_rating in ('very_easy', 'easy', 'moderate', 'challenging', 'very_challenging', 'unable_to_complete')),
  fatigue_level smallint not null check (fatigue_level between 1 and 5),
  soreness_level smallint not null check (soreness_level between 1 and 5),
  sleep_hours numeric(3,1) check (sleep_hours is null or (sleep_hours >= 0 and sleep_hours <= 24)),
  notes text,
  created_at timestamptz not null default now(),
  unique (user_id, feedback_date)
);
create index if not exists idx_session_feedback_user_date on public.session_feedback (user_id, feedback_date desc);

-- 4. Character-specific Training Arcs & Rank Advancement (prevents duplicate unlocks)
create table if not exists public.training_arcs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  character_slug text not null,
  arc_key text not null,
  arc_name text not null,
  hunter_rank text not null check (hunter_rank in ('E', 'D', 'C', 'B', 'A', 'S')),
  difficulty_tier text not null check (difficulty_tier in ('foundation', 'developing', 'challenging', 'advanced')),
  duration_weeks smallint not null check (duration_weeks between 2 and 16) default 4,
  status text not null check (status in ('pending_unlock', 'accepted', 'declined', 'completed')) default 'pending_unlock',
  objectives jsonb not null default '[]'::jsonb,
  progression_criteria jsonb not null default '{}'::jsonb,
  recovery_requirements text,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, character_slug, arc_key)
);
create index if not exists idx_training_arcs_user_status on public.training_arcs (user_id, status);

-- 5. Weekly Performance Evaluations (non-XP physical readiness tracking)
create table if not exists public.weekly_evaluations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  week_start_date date not null,
  week_end_date date not null,
  character_slug text not null,
  completion_rate numeric(5,2) not null check (completion_rate between 0 and 100),
  sets_logged integer not null default 0,
  workouts_completed integer not null default 0,
  recovery_days_taken integer not null default 0,
  avg_rpe numeric(3,1),
  avg_fatigue numeric(3,1),
  strength_score numeric(5,2) not null default 0,
  endurance_score numeric(5,2) not null default 0,
  consistency_score numeric(5,2) not null default 0,
  readiness_verdict text not null check (readiness_verdict in ('advance', 'maintain', 'deload', 'recover')),
  current_hunter_rank text not null check (current_hunter_rank in ('E', 'D', 'C', 'B', 'A', 'S')),
  eligible_hunter_rank text not null check (eligible_hunter_rank in ('E', 'D', 'C', 'B', 'A', 'S')),
  summary_message text not null,
  created_at timestamptz not null default now(),
  unique (user_id, week_start_date)
);
create index if not exists idx_weekly_evaluations_user_week on public.weekly_evaluations (user_id, week_start_date desc);

-- 6. Audit history of accepted difficulty changes / deloads
create table if not exists public.workout_difficulty_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  character_slug text not null,
  previous_tier text not null check (previous_tier in ('foundation', 'developing', 'challenging', 'advanced')),
  new_tier text not null check (new_tier in ('foundation', 'developing', 'challenging', 'advanced')),
  previous_rank text not null check (previous_rank in ('E', 'D', 'C', 'B', 'A', 'S')),
  new_rank text not null check (new_rank in ('E', 'D', 'C', 'B', 'A', 'S')),
  change_reason text not null,
  accepted_by_user boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists idx_difficulty_history_user_created on public.workout_difficulty_history (user_id, created_at desc);

-- Enable strict RLS on all 5 new tables
alter table public.fitness_baselines enable row level security;
alter table public.session_feedback enable row level security;
alter table public.training_arcs enable row level security;
alter table public.weekly_evaluations enable row level security;
alter table public.workout_difficulty_history enable row level security;

-- Revoke anon/public and grant explicit privileges to authenticated only
revoke all on public.fitness_baselines, public.session_feedback, public.training_arcs, public.weekly_evaluations, public.workout_difficulty_history from public, anon;
grant select, insert, update, delete on public.fitness_baselines, public.session_feedback, public.training_arcs, public.weekly_evaluations, public.workout_difficulty_history to authenticated;

-- Own-row-only policies (no admin SELECT access to personal baseline/fatigue/feedback records)
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'fitness_baselines',
    'session_feedback',
    'training_arcs',
    'weekly_evaluations',
    'workout_difficulty_history'
  ] loop
    execute format('drop policy if exists %I on public.%I', tbl || '_select_own', tbl);
    execute format('drop policy if exists %I on public.%I', tbl || '_insert_own', tbl);
    execute format('drop policy if exists %I on public.%I', tbl || '_update_own', tbl);
    execute format('drop policy if exists %I on public.%I', tbl || '_delete_own', tbl);

    execute format('create policy %I on public.%I for select to authenticated using ((select auth.uid()) = user_id)', tbl || '_select_own', tbl);
    execute format('create policy %I on public.%I for insert to authenticated with check ((select auth.uid()) = user_id)', tbl || '_insert_own', tbl);
    execute format('create policy %I on public.%I for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)', tbl || '_update_own', tbl);
    execute format('create policy %I on public.%I for delete to authenticated using ((select auth.uid()) = user_id)', tbl || '_delete_own', tbl);
  end loop;
end $$;

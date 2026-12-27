-- Universal Difficulty Evolution v2 (purely additive migration)
-- Preserves all history, XP transactions, and Sung Jin-Woo progression.
-- Adds: target_sets on workout_logs, arc mastery/evidence columns, arc_benchmarks table,
-- UNIQUE (user_id, character_slug, hunter_rank), server-only SECURITY DEFINER RPCs,
-- and revokes direct authenticated writes on training_arcs / weekly_evaluations.

-- 1. Optional target_sets on workout_logs (for 2-week >= 80% target-set rule)
alter table public.workout_logs
  add column if not exists target_sets integer check (target_sets is null or target_sets >= 0);

-- 2. Mastery & evidence fields on training_arcs
alter table public.training_arcs
  add column if not exists is_mastered boolean not null default false,
  add column if not exists mastered_at timestamptz,
  add column if not exists unlock_evidence jsonb not null default '{}'::jsonb,
  add column if not exists form_confirmed_self_reported boolean not null default false,
  add column if not exists benchmark_baseline jsonb,
  add column if not exists benchmark_retest jsonb;

-- Safe legacy migration: if any legacy 'S' row exists, mark Arc 5 ('A') as mastered safely
update public.training_arcs a
set is_mastered = true,
    mastered_at = coalesce(a.mastered_at, s.completed_at, now())
from public.training_arcs s
where s.user_id = a.user_id
  and s.character_slug = a.character_slug
  and s.hunter_rank = 'S'
  and a.hunter_rank = 'A';

create unique index if not exists uq_training_arcs_user_char_rank
  on public.training_arcs (user_id, character_slug, hunter_rank);

-- 3. Benchmark records per (user, character, rank, check_type)
create table if not exists public.arc_benchmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  character_slug text not null,
  hunter_rank text not null check (hunter_rank in ('E', 'D', 'C', 'B', 'A')),
  check_type text not null check (check_type in ('baseline', 'retest')),
  strength_score numeric(6,2) not null check (strength_score >= 0),
  endurance_score numeric(6,2) not null check (endurance_score >= 0),
  core_score numeric(6,2) not null check (core_score >= 0),
  mobility_score numeric(6,2) not null check (mobility_score >= 0),
  adapted_for_limitations boolean not null default false,
  form_confirmed_self_reported boolean not null default false,
  recorded_on date not null default current_date,
  notes text,
  created_at timestamptz not null default now(),
  unique (user_id, character_slug, hunter_rank, check_type)
);
create index if not exists idx_arc_benchmarks_user_char
  on public.arc_benchmarks (user_id, character_slug, hunter_rank);

alter table public.arc_benchmarks enable row level security;
revoke all on public.arc_benchmarks from public, anon;
grant select, insert, update, delete on public.arc_benchmarks to authenticated;

drop policy if exists arc_benchmarks_select_own on public.arc_benchmarks;
drop policy if exists arc_benchmarks_insert_own on public.arc_benchmarks;
drop policy if exists arc_benchmarks_update_own on public.arc_benchmarks;
drop policy if exists arc_benchmarks_delete_own on public.arc_benchmarks;
create policy arc_benchmarks_select_own on public.arc_benchmarks for select to authenticated using ((select auth.uid()) = user_id);
create policy arc_benchmarks_insert_own on public.arc_benchmarks for insert to authenticated with check ((select auth.uid()) = user_id);
create policy arc_benchmarks_update_own on public.arc_benchmarks for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy arc_benchmarks_delete_own on public.arc_benchmarks for delete to authenticated using ((select auth.uid()) = user_id);

-- 4. Lock down direct client writes on training_arcs & weekly_evaluations (server RPCs only)
revoke insert, update, delete on public.training_arcs, public.weekly_evaluations from authenticated;

-- 5. Server-only SECURITY DEFINER RPCs
create or replace function public.init_training_arc_for_user(
  p_character_slug text,
  p_arc_key text,
  p_arc_name text,
  p_hunter_rank text,
  p_difficulty_tier text,
  p_duration_weeks smallint,
  p_objectives jsonb,
  p_recovery_requirements text
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_id uuid;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;
  if p_hunter_rank not in ('E', 'D', 'C', 'B', 'A') then
    raise exception 'Invalid arc rank (S is mastery of Arc A)';
  end if;

  insert into public.training_arcs (
    user_id, character_slug, arc_key, arc_name, hunter_rank,
    difficulty_tier, duration_weeks, status, objectives,
    recovery_requirements, started_at
  )
  values (
    v_uid, p_character_slug, p_arc_key, p_arc_name, p_hunter_rank,
    p_difficulty_tier, p_duration_weeks, 'accepted', coalesce(p_objectives, '[]'::jsonb),
    p_recovery_requirements, now()
  )
  on conflict (user_id, character_slug, hunter_rank) do nothing
  returning id into v_id;

  if v_id is null then
    select id into v_id
    from public.training_arcs
    where user_id = v_uid and character_slug = p_character_slug and hunter_rank = p_hunter_rank
    limit 1;
  end if;

  return v_id;
end;
$$;

create or replace function public.record_weekly_evaluation_rpc(
  p_week_start_date date,
  p_week_end_date date,
  p_character_slug text,
  p_completion_rate numeric,
  p_sets_logged integer,
  p_workouts_completed integer,
  p_recovery_days_taken integer,
  p_avg_rpe numeric,
  p_avg_fatigue numeric,
  p_strength_score numeric,
  p_endurance_score numeric,
  p_consistency_score numeric,
  p_readiness_verdict text,
  p_current_hunter_rank text,
  p_eligible_hunter_rank text,
  p_summary_message text
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_id uuid;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  insert into public.weekly_evaluations (
    user_id, week_start_date, week_end_date, character_slug,
    completion_rate, sets_logged, workouts_completed, recovery_days_taken,
    avg_rpe, avg_fatigue, strength_score, endurance_score, consistency_score,
    readiness_verdict, current_hunter_rank, eligible_hunter_rank, summary_message
  )
  values (
    v_uid, p_week_start_date, p_week_end_date, p_character_slug,
    p_completion_rate, p_sets_logged, p_workouts_completed, p_recovery_days_taken,
    p_avg_rpe, p_avg_fatigue, p_strength_score, p_endurance_score, p_consistency_score,
    p_readiness_verdict, p_current_hunter_rank, p_eligible_hunter_rank, p_summary_message
  )
  on conflict (user_id, week_start_date) do update set
    week_end_date = excluded.week_end_date,
    character_slug = excluded.character_slug,
    completion_rate = excluded.completion_rate,
    sets_logged = excluded.sets_logged,
    workouts_completed = excluded.workouts_completed,
    recovery_days_taken = excluded.recovery_days_taken,
    avg_rpe = excluded.avg_rpe,
    avg_fatigue = excluded.avg_fatigue,
    strength_score = excluded.strength_score,
    endurance_score = excluded.endurance_score,
    consistency_score = excluded.consistency_score,
    readiness_verdict = excluded.readiness_verdict,
    current_hunter_rank = excluded.current_hunter_rank,
    eligible_hunter_rank = excluded.eligible_hunter_rank,
    summary_message = excluded.summary_message
  returning id into v_id;

  return v_id;
end;
$$;

create or replace function public.unlock_or_master_training_arc_rpc(
  p_character_slug text,
  p_arc_key text,
  p_arc_name text,
  p_hunter_rank text,
  p_difficulty_tier text,
  p_duration_weeks smallint,
  p_objectives jsonb,
  p_recovery_requirements text,
  p_unlock_evidence jsonb,
  p_form_confirmed boolean,
  p_is_mastery boolean default false
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_id uuid;
  v_source_id text;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  if p_is_mastery then
    -- S-Rank is Mastery of Arc 5 ('A') — earned by meeting criteria again in Arc A
    update public.training_arcs
    set is_mastered = true,
        mastered_at = coalesce(mastered_at, now()),
        unlock_evidence = coalesce(p_unlock_evidence, '{}'::jsonb),
        form_confirmed_self_reported = coalesce(p_form_confirmed, false),
        updated_at = now()
    where user_id = v_uid
      and character_slug = p_character_slug
      and hunter_rank = 'A'
    returning id into v_id;

    if v_id is not null then
      v_source_id := p_character_slug || ':S-mastery';
      if not exists (
        select 1 from public.xp_transactions
        where user_id = v_uid and source_type = 'training_arc' and source_id = v_source_id
      ) then
        insert into public.xp_transactions (user_id, amount, source_type, source_id, description)
        values (v_uid, 500, 'training_arc', v_source_id, 'Mastered ' || p_arc_name || ' (S-Rank Mastery)');
      end if;
    end if;

    return v_id;
  end if;

  if p_hunter_rank not in ('E', 'D', 'C', 'B', 'A') then
    raise exception 'Invalid arc rank';
  end if;

  insert into public.training_arcs (
    user_id, character_slug, arc_key, arc_name, hunter_rank,
    difficulty_tier, duration_weeks, status, objectives,
    recovery_requirements, unlock_evidence, form_confirmed_self_reported
  )
  values (
    v_uid, p_character_slug, p_arc_key, p_arc_name, p_hunter_rank,
    p_difficulty_tier, p_duration_weeks, 'pending_unlock',
    coalesce(p_objectives, '[]'::jsonb),
    p_recovery_requirements,
    coalesce(p_unlock_evidence, '{}'::jsonb),
    coalesce(p_form_confirmed, false)
  )
  on conflict (user_id, character_slug, hunter_rank) do nothing
  returning id into v_id;

  if v_id is null then
    select id into v_id
    from public.training_arcs
    where user_id = v_uid and character_slug = p_character_slug and hunter_rank = p_hunter_rank
    limit 1;
  end if;

  return v_id;
end;
$$;

create or replace function public.respond_to_training_arc_rpc(
  p_arc_id uuid,
  p_decision text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_target public.training_arcs%rowtype;
  v_prev public.training_arcs%rowtype;
  v_source_id text;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  select * into v_target
  from public.training_arcs
  where id = p_arc_id and user_id = v_uid
  limit 1;

  if v_target.id is null then
    raise exception 'Training arc not found';
  end if;

  if p_decision = 'decline' then
    update public.training_arcs
    set status = 'declined', updated_at = now()
    where id = p_arc_id and user_id = v_uid;
    return jsonb_build_object('ok', true, 'status', 'declined');
  end if;

  if p_decision <> 'accept' then
    raise exception 'Invalid decision';
  end if;

  select * into v_prev
  from public.training_arcs
  where user_id = v_uid
    and character_slug = v_target.character_slug
    and status = 'accepted'
    and id <> v_target.id
  order by started_at desc nulls last
  limit 1;

  if v_prev.id is not null then
    update public.training_arcs
    set status = 'completed', completed_at = now(), updated_at = now()
    where id = v_prev.id and user_id = v_uid;
  end if;

  update public.training_arcs
  set status = 'accepted',
      started_at = coalesce(started_at, now()),
      updated_at = now()
  where id = p_arc_id and user_id = v_uid;

  insert into public.workout_difficulty_history (
    user_id, character_slug, previous_tier, new_tier,
    previous_rank, new_rank, change_reason, accepted_by_user
  )
  values (
    v_uid,
    v_target.character_slug,
    coalesce(v_prev.difficulty_tier, 'foundation'),
    v_target.difficulty_tier,
    coalesce(v_prev.hunter_rank, 'E'),
    v_target.hunter_rank,
    'User accepted ' || v_target.arc_name || ' (' || v_target.hunter_rank || '-Rank).',
    true
  );

  -- Idempotent milestone XP award (never duplicates on double submit)
  v_source_id := v_target.character_slug || ':' || v_target.hunter_rank;
  if not exists (
    select 1 from public.xp_transactions
    where user_id = v_uid and source_type = 'training_arc' and source_id = v_source_id
  ) then
    insert into public.xp_transactions (user_id, amount, source_type, source_id, description)
    values (v_uid, 500, 'training_arc', v_source_id, 'Unlocked ' || v_target.arc_name || ' (' || v_target.hunter_rank || '-Rank)');
  end if;

  return jsonb_build_object('ok', true, 'status', 'accepted', 'hunter_rank', v_target.hunter_rank);
end;
$$;

revoke execute on function public.init_training_arc_for_user(text, text, text, text, text, smallint, jsonb, text) from public, anon;
grant execute on function public.init_training_arc_for_user(text, text, text, text, text, smallint, jsonb, text) to authenticated;

revoke execute on function public.record_weekly_evaluation_rpc(date, date, text, numeric, integer, integer, integer, numeric, numeric, numeric, numeric, numeric, text, text, text, text) from public, anon;
grant execute on function public.record_weekly_evaluation_rpc(date, date, text, numeric, integer, integer, integer, numeric, numeric, numeric, numeric, numeric, text, text, text, text) to authenticated;

revoke execute on function public.unlock_or_master_training_arc_rpc(text, text, text, text, text, smallint, jsonb, text, jsonb, boolean, boolean) from public, anon;
grant execute on function public.unlock_or_master_training_arc_rpc(text, text, text, text, text, smallint, jsonb, text, jsonb, boolean, boolean) to authenticated;

revoke execute on function public.respond_to_training_arc_rpc(uuid, text) from public, anon;
grant execute on function public.respond_to_training_arc_rpc(uuid, text) to authenticated;

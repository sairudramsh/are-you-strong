-- Phase 8: Admin catalogue write grants and strictly-anonymous aggregate analytics RPC
-- Existing RLS policies (*_admin_write) already enforce public.is_admin(auth.uid()) = true.

-- 1. Grant write privileges to authenticated role (RLS strictly restricts actual writes to admins only)
grant insert, update, delete on
  public.characters,
  public.exercises,
  public.foods,
  public.achievements,
  public.game_config
to authenticated;

-- 2. Strictly anonymous aggregate analytics RPC (ZERO emails, names, health data, or photos)
create or replace function public.get_admin_aggregate_analytics()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_total_users bigint;
  v_onboarding_done bigint;
  v_awakening_done bigint;
  v_quests_completed bigint;
  v_quests_missed bigint;
  v_workouts_logged bigint;
  v_meals_logged bigint;
  v_char_popularity jsonb;
  v_exercises_by_diff jsonb;
  v_foods_by_diet jsonb;
begin
  if auth.uid() is null or not public.is_admin(auth.uid()) then
    raise exception 'Admin access required';
  end if;

  select count(*) into v_total_users from public.profiles;
  select count(*) into v_onboarding_done from public.profiles where onboarding_completed = true;
  select count(*) into v_awakening_done from public.profiles where awakening_completed = true;
  select count(*) into v_quests_completed from public.daily_quests where status = 'completed';
  select count(*) into v_quests_missed from public.daily_quests where status = 'missed';
  select count(*) into v_workouts_logged from public.workout_logs;
  select count(*) into v_meals_logged from public.meal_logs;

  select coalesce(jsonb_agg(row_to_json(t)), '[]'::jsonb)
  into v_char_popularity
  from (
    select
      c.slug,
      c.name,
      c.accent_hex,
      count(uc.id)::int as active_count
    from public.characters c
    left join public.user_characters uc
      on uc.character_id = c.id and uc.is_active = true
    group by c.id, c.slug, c.name, c.accent_hex, c.sort_order
    order by c.sort_order asc
  ) t;

  select jsonb_build_object(
    'beginner', count(*) filter (where difficulty = 'beginner'),
    'intermediate', count(*) filter (where difficulty = 'intermediate'),
    'advanced', count(*) filter (where difficulty = 'advanced')
  )
  into v_exercises_by_diff
  from public.exercises;

  select jsonb_build_object(
    'vegan', count(*) filter (where diet_type = 'vegan'),
    'vegetarian', count(*) filter (where diet_type = 'vegetarian'),
    'eggetarian', count(*) filter (where diet_type = 'eggetarian'),
    'non_vegetarian', count(*) filter (where diet_type = 'non_vegetarian')
  )
  into v_foods_by_diet
  from public.foods;

  return jsonb_build_object(
    'total_users', v_total_users,
    'onboarding_completed', v_onboarding_done,
    'awakening_completed', v_awakening_done,
    'quests_completed', v_quests_completed,
    'quests_missed', v_quests_missed,
    'workouts_logged', v_workouts_logged,
    'meals_logged', v_meals_logged,
    'character_popularity', v_char_popularity,
    'exercises_by_difficulty', v_exercises_by_diff,
    'foods_by_diet_type', v_foods_by_diet
  );
end;
$$;

revoke execute on function public.get_admin_aggregate_analytics() from public, anon;
grant execute on function public.get_admin_aggregate_analytics() to authenticated;

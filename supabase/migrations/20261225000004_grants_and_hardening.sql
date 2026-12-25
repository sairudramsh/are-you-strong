-- Phase 2: Least-privilege grants, profile provisioning RPC, and SECURITY DEFINER hardening
-- Mirrors live migrations applied to Supabase project wcokzaepuxbqhmqodhur.

grant usage on schema public to anon, authenticated;

grant select on public.characters, public.achievements, public.game_config to anon, authenticated;
grant select on public.exercises, public.workout_templates, public.template_exercises, public.foods, public.nutrition_templates to authenticated;

-- Strictly READ-ONLY for authenticated users (server/service_role writes only)
grant select on
  public.user_roles,
  public.xp_transactions,
  public.user_streaks,
  public.user_achievements,
  public.penalties,
  public.daily_quests,
  public.quest_items,
  public.workout_plans,
  public.plan_days,
  public.plan_exercises
to authenticated;

grant select, update on public.profiles, public.nutrition_plans to authenticated;
grant select, insert, update on public.user_preferences, public.user_characters, public.fitness_assessments, public.meal_logs to authenticated;
grant select, insert, update, delete on public.workout_logs, public.progress_records to authenticated;

create or replace function public.ensure_user_profile(p_username text default null)
returns public.profiles
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_clean_username text;
  v_email text;
  v_profile public.profiles;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  select email into v_email from auth.users where id = v_user_id;
  v_clean_username := nullif(trim(coalesce(p_username, '')), '');

  insert into public.profiles (id, username, display_name)
  values (
    v_user_id,
    case
      when v_clean_username is not null and char_length(v_clean_username) between 3 and 32 and v_clean_username ~ '^[a-zA-Z0-9_]+$'
        then v_clean_username
      else null
    end,
    coalesce(v_clean_username, split_part(coalesce(v_email, 'player'), '@', 1))
  )
  on conflict (id) do nothing;

  insert into public.user_preferences (user_id) values (v_user_id) on conflict (user_id) do nothing;
  insert into public.user_roles (user_id, role) values (v_user_id, 'user') on conflict (user_id, role) do nothing;
  insert into public.user_streaks (user_id, current_streak, longest_streak) values (v_user_id, 0, 0) on conflict (user_id) do nothing;

  select * into v_profile from public.profiles where id = v_user_id;
  return v_profile;
end;
$$;

create or replace function public.is_admin(check_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select case
    when check_user_id is distinct from auth.uid() then false
    else exists (
      select 1 from public.user_roles
      where user_id = check_user_id and role = 'admin'
    )
  end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.ensure_user_profile(text) from public, anon;
grant execute on function public.ensure_user_profile(text) to authenticated;
revoke execute on function public.is_admin(uuid) from public, anon;
grant execute on function public.is_admin(uuid) to authenticated;
revoke execute on function public.select_character(text) from public, anon;
grant execute on function public.select_character(text) to authenticated;

drop policy if exists "characters_public_read" on public.characters;
create policy "characters_anon_read" on public.characters for select to anon using (is_active = true);
create policy "characters_auth_read" on public.characters for select to authenticated using (is_active = true or public.is_admin(auth.uid()));

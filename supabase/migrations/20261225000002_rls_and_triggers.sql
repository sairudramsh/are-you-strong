-- Phase 2: Row Level Security (RLS), Helper Functions, and Triggers

-- 1. Safe updated_at trigger function
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Apply updated_at triggers
create or replace trigger trg_profiles_updated_at before update on public.profiles for each row execute function public.set_updated_at();
create or replace trigger trg_user_preferences_updated_at before update on public.user_preferences for each row execute function public.set_updated_at();
create or replace trigger trg_characters_updated_at before update on public.characters for each row execute function public.set_updated_at();
create or replace trigger trg_fitness_assessments_updated_at before update on public.fitness_assessments for each row execute function public.set_updated_at();
create or replace trigger trg_exercises_updated_at before update on public.exercises for each row execute function public.set_updated_at();
create or replace trigger trg_workout_templates_updated_at before update on public.workout_templates for each row execute function public.set_updated_at();
create or replace trigger trg_workout_plans_updated_at before update on public.workout_plans for each row execute function public.set_updated_at();
create or replace trigger trg_daily_quests_updated_at before update on public.daily_quests for each row execute function public.set_updated_at();
create or replace trigger trg_quest_items_updated_at before update on public.quest_items for each row execute function public.set_updated_at();
create or replace trigger trg_foods_updated_at before update on public.foods for each row execute function public.set_updated_at();
create or replace trigger trg_nutrition_templates_updated_at before update on public.nutrition_templates for each row execute function public.set_updated_at();
create or replace trigger trg_nutrition_plans_updated_at before update on public.nutrition_plans for each row execute function public.set_updated_at();
create or replace trigger trg_progress_records_updated_at before update on public.progress_records for each row execute function public.set_updated_at();
create or replace trigger trg_user_streaks_updated_at before update on public.user_streaks for each row execute function public.set_updated_at();
create or replace trigger trg_game_config_updated_at before update on public.game_config for each row execute function public.set_updated_at();

-- 2. Non-recursive admin role checker
create or replace function public.is_admin(check_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_roles
    where user_id = check_user_id
      and role = 'admin'
  );
$$;

-- 3. Provision default rows whenever a new auth user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  raw_username text;
begin
  raw_username := nullif(trim(coalesce(new.raw_user_meta_data ->> 'username', '')), '');

  insert into public.profiles (id, username, display_name)
  values (
    new.id,
    case
      when raw_username is not null and char_length(raw_username) between 3 and 32 and raw_username ~ '^[a-zA-Z0-9_]+$'
        then raw_username
      else null
    end,
    coalesce(new.raw_user_meta_data ->> 'display_name', raw_username, split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;

  insert into public.user_preferences (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  insert into public.user_roles (user_id, role)
  values (new.id, 'user')
  on conflict (user_id, role) do nothing;

  insert into public.user_streaks (user_id, current_streak, longest_streak)
  values (new.id, 0, 0)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 4. Atomic character selection helper (preserves history of previous characters)
create or replace function public.select_character(p_slug text)
returns public.user_characters
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_char_id uuid;
  v_existing public.user_characters;
  v_inserted public.user_characters;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  select id into v_char_id
  from public.characters
  where slug = p_slug and is_active = true
  limit 1;

  if v_char_id is null then
    raise exception 'Character not found: %', p_slug;
  end if;

  select * into v_existing
  from public.user_characters
  where user_id = v_user_id and is_active = true and character_id = v_char_id
  limit 1;

  if v_existing.id is not null then
    return v_existing;
  end if;

  update public.user_characters
  set is_active = false, ended_at = now()
  where user_id = v_user_id and is_active = true;

  insert into public.user_characters (user_id, character_id, is_active, selected_at)
  values (v_user_id, v_char_id, true, now())
  returning * into v_inserted;

  return v_inserted;
end;
$$;

-- 5. Enable RLS on EVERY single table (26/26)
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.user_preferences enable row level security;
alter table public.characters enable row level security;
alter table public.user_characters enable row level security;
alter table public.fitness_assessments enable row level security;
alter table public.exercises enable row level security;
alter table public.workout_templates enable row level security;
alter table public.template_exercises enable row level security;
alter table public.workout_plans enable row level security;
alter table public.plan_days enable row level security;
alter table public.plan_exercises enable row level security;
alter table public.daily_quests enable row level security;
alter table public.quest_items enable row level security;
alter table public.workout_logs enable row level security;
alter table public.foods enable row level security;
alter table public.nutrition_templates enable row level security;
alter table public.nutrition_plans enable row level security;
alter table public.meal_logs enable row level security;
alter table public.progress_records enable row level security;
alter table public.achievements enable row level security;
alter table public.user_achievements enable row level security;
alter table public.xp_transactions enable row level security;
alter table public.user_streaks enable row level security;
alter table public.penalties enable row level security;
alter table public.game_config enable row level security;

-- 6. User-editable own-row policies
create policy "profiles_select_own" on public.profiles for select to authenticated using (auth.uid() = id);
create policy "profiles_update_own" on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

create policy "user_preferences_select_own" on public.user_preferences for select to authenticated using (auth.uid() = user_id);
create policy "user_preferences_insert_own" on public.user_preferences for insert to authenticated with check (auth.uid() = user_id);
create policy "user_preferences_update_own" on public.user_preferences for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "user_characters_select_own" on public.user_characters for select to authenticated using (auth.uid() = user_id);
create policy "user_characters_insert_own" on public.user_characters for insert to authenticated with check (auth.uid() = user_id);
create policy "user_characters_update_own" on public.user_characters for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "fitness_assessments_select_own" on public.fitness_assessments for select to authenticated using (auth.uid() = user_id);
create policy "fitness_assessments_insert_own" on public.fitness_assessments for insert to authenticated with check (auth.uid() = user_id);
create policy "fitness_assessments_update_own" on public.fitness_assessments for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "workout_plans_select_own" on public.workout_plans for select to authenticated using (auth.uid() = user_id);
create policy "plan_days_select_own" on public.plan_days for select to authenticated using (auth.uid() = user_id);
create policy "plan_exercises_select_own" on public.plan_exercises for select to authenticated using (auth.uid() = user_id);

create policy "workout_logs_select_own" on public.workout_logs for select to authenticated using (auth.uid() = user_id);
create policy "workout_logs_insert_own" on public.workout_logs for insert to authenticated with check (auth.uid() = user_id);
create policy "workout_logs_update_own" on public.workout_logs for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "workout_logs_delete_own" on public.workout_logs for delete to authenticated using (auth.uid() = user_id);

create policy "nutrition_plans_select_own" on public.nutrition_plans for select to authenticated using (auth.uid() = user_id);
create policy "nutrition_plans_update_own" on public.nutrition_plans for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "meal_logs_select_own" on public.meal_logs for select to authenticated using (auth.uid() = user_id);
create policy "meal_logs_insert_own" on public.meal_logs for insert to authenticated with check (auth.uid() = user_id);
create policy "meal_logs_update_own" on public.meal_logs for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "progress_records_select_own" on public.progress_records for select to authenticated using (auth.uid() = user_id);
create policy "progress_records_insert_own" on public.progress_records for insert to authenticated with check (auth.uid() = user_id);
create policy "progress_records_update_own" on public.progress_records for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "progress_records_delete_own" on public.progress_records for delete to authenticated using (auth.uid() = user_id);

-- 7. STRICTLY READ-ONLY for users (server/service_role writes only!)
create policy "user_roles_select_own" on public.user_roles for select to authenticated using (auth.uid() = user_id);
create policy "xp_transactions_select_own" on public.xp_transactions for select to authenticated using (auth.uid() = user_id);
create policy "user_streaks_select_own" on public.user_streaks for select to authenticated using (auth.uid() = user_id);
create policy "user_achievements_select_own" on public.user_achievements for select to authenticated using (auth.uid() = user_id);
create policy "penalties_select_own" on public.penalties for select to authenticated using (auth.uid() = user_id);
create policy "daily_quests_select_own" on public.daily_quests for select to authenticated using (auth.uid() = user_id);
create policy "quest_items_select_own" on public.quest_items for select to authenticated using (auth.uid() = user_id);

-- 8. Public/authenticated READ catalogue tables; ADMIN-ONLY writes
create policy "characters_public_read" on public.characters for select to anon, authenticated using (is_active = true or public.is_admin(auth.uid()));
create policy "characters_admin_write" on public.characters for all to authenticated using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

create policy "exercises_read" on public.exercises for select to authenticated using (is_active = true or public.is_admin(auth.uid()));
create policy "exercises_admin_write" on public.exercises for all to authenticated using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

create policy "workout_templates_read" on public.workout_templates for select to authenticated using (is_active = true or public.is_admin(auth.uid()));
create policy "workout_templates_admin_write" on public.workout_templates for all to authenticated using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

create policy "template_exercises_read" on public.template_exercises for select to authenticated using (true);
create policy "template_exercises_admin_write" on public.template_exercises for all to authenticated using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

create policy "foods_read" on public.foods for select to authenticated using (true);
create policy "foods_admin_write" on public.foods for all to authenticated using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

create policy "nutrition_templates_read" on public.nutrition_templates for select to authenticated using (is_active = true or public.is_admin(auth.uid()));
create policy "nutrition_templates_admin_write" on public.nutrition_templates for all to authenticated using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

create policy "achievements_read" on public.achievements for select to anon, authenticated using (true);
create policy "achievements_admin_write" on public.achievements for all to authenticated using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

create policy "game_config_read" on public.game_config for select to anon, authenticated using (true);
create policy "game_config_admin_write" on public.game_config for all to authenticated using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

-- Note: First admin role is assigned manually in Supabase SQL Editor:
-- insert into public.user_roles (user_id, role) values ('<USER_UUID>', 'admin') on conflict do nothing;

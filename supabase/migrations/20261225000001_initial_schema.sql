-- Phase 2: Initial Schema for ARE YOU STRONG? (AYS)
-- Creates all 26 specification tables with FKs, constraints, indexes, and timestamps.

create extension if not exists pgcrypto;

-- 1. User profiles (1:1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique check (username is null or (char_length(username) between 3 and 32 and username ~ '^[a-zA-Z0-9_]+$')),
  display_name text check (display_name is null or char_length(display_name) <= 64),
  avatar_url text,
  onboarding_completed boolean not null default false,
  awakening_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. User roles (server/admin managed only)
create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user', 'admin')),
  created_at timestamptz not null default now(),
  unique (user_id, role)
);

-- 3. User preferences
create table if not exists public.user_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  timezone text not null default 'Asia/Kolkata',
  quest_deadline_time time not null default '23:59:00',
  grace_hours integer not null default 2 check (grace_hours between 0 and 12),
  sound_enabled boolean not null default false,
  health_data_consent boolean not null default false,
  health_data_consent_at timestamptz,
  email_notifications boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Characters catalogue (readable by all, writable by admins)
create table if not exists public.characters (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  code_name text not null,
  name text not null,
  franchise text not null,
  archetype text not null,
  difficulty text not null check (difficulty in ('Beginner friendly', 'Intermediate', 'Hard')),
  programme_difficulty text not null check (programme_difficulty in ('Beginner', 'Intermediate', 'Advanced')),
  difficulty_level integer not null check (difficulty_level between 1 and 5),
  accent_hex text not null,
  accent_rgb text not null,
  image_path text,
  emphasis_summary text not null,
  programme_identity text not null,
  introduction text not null,
  physique_inspiration text not null,
  training_philosophy text not null,
  emphasis jsonb not null default '{}'::jsonb,
  profile_attributes jsonb not null default '[]'::jsonb,
  awakening_lines jsonb not null default '[]'::jsonb,
  awakening_prompt text not null,
  awakening_accept_line text not null,
  quest_title_example text not null,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. User character selections (history preserved; at most 1 active per user)
create table if not exists public.user_characters (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  character_id uuid not null references public.characters(id) on delete restrict,
  is_active boolean not null default true,
  selected_at timestamptz not null default now(),
  ended_at timestamptz,
  created_at timestamptz not null default now()
);

create unique index if not exists idx_user_characters_one_active
  on public.user_characters (user_id)
  where (is_active = true);

create index if not exists idx_user_characters_user_id
  on public.user_characters (user_id);

-- 6. Fitness assessments (onboarding wizard data)
create table if not exists public.fitness_assessments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  age integer check (age is null or age >= 18),
  height_cm numeric(5,2) check (height_cm is null or height_cm between 100 and 260),
  weight_kg numeric(5,2) check (weight_kg is null or weight_kg between 25 and 350),
  gender text,
  experience_level text check (experience_level is null or experience_level in ('beginner', 'intermediate', 'advanced')),
  health_screening jsonb not null default '{}'::jsonb,
  medical_clearance_required boolean not null default false,
  medical_clearance_confirmed boolean not null default false,
  injuries_and_limitations jsonb not null default '{}'::jsonb,
  excluded_exercises text[] not null default '{}',
  occupation text check (occupation is null or occupation in ('student', 'professional', 'self_employed', 'athlete', 'other')),
  equipment text[] not null default '{}',
  minutes_per_day integer check (minutes_per_day is null or minutes_per_day between 10 and 240),
  training_days integer[] not null default '{}',
  rest_days integer[] not null default '{}',
  training_location text,
  primary_goal text,
  diet_type text check (diet_type is null or diet_type in ('vegetarian', 'eggetarian', 'non_vegetarian', 'vegan')),
  allergies text[] not null default '{}',
  diet_restrictions text[] not null default '{}',
  daily_budget_inr numeric(10,2) check (daily_budget_inr is null or daily_budget_inr >= 0),
  available_foods text[] not null default '{}',
  cooking_facilities text,
  living_situation text check (living_situation is null or living_situation in ('hostel', 'mess', 'home', 'other')),
  is_current boolean not null default true,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_fitness_assessments_user_id on public.fitness_assessments (user_id);

-- 7. Exercises catalogue
create table if not exists public.exercises (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  category text not null check (category in ('strength', 'cardio', 'mobility', 'flexibility', 'core', 'recovery')),
  movement_pattern text not null,
  equipment_required text[] not null default '{}',
  difficulty text not null check (difficulty in ('beginner', 'intermediate', 'advanced')),
  primary_muscles text[] not null default '{}',
  secondary_muscles text[] not null default '{}',
  contraindication_tags text[] not null default '{}',
  instructions text not null,
  common_mistakes text[] not null default '{}',
  safety_notes text,
  demo_media_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 8. Workout templates (one+ per character)
create table if not exists public.workout_templates (
  id uuid primary key default gen_random_uuid(),
  character_id uuid not null references public.characters(id) on delete cascade,
  slug text not null unique,
  name text not null,
  description text,
  level text not null check (level in ('beginner', 'intermediate', 'advanced')),
  days_per_week integer not null check (days_per_week between 1 and 7),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 9. Template exercises
create table if not exists public.template_exercises (
  id uuid primary key default gen_random_uuid(),
  template_id uuid not null references public.workout_templates(id) on delete cascade,
  exercise_id uuid not null references public.exercises(id) on delete restrict,
  day_number integer not null check (day_number between 1 and 7),
  slot_order integer not null,
  target_sets integer not null check (target_sets between 1 and 12),
  target_reps_or_duration text not null,
  rest_seconds integer not null check (rest_seconds between 0 and 600),
  notes text,
  created_at timestamptz not null default now()
);

-- 10. Generated user workout plans
create table if not exists public.workout_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  character_id uuid not null references public.characters(id) on delete restrict,
  template_id uuid references public.workout_templates(id) on delete set null,
  name text not null,
  is_active boolean not null default true,
  starts_on date not null default current_date,
  ends_on date,
  dropped_slots jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_workout_plans_user_id on public.workout_plans (user_id);

-- 11. Plan days
create table if not exists public.plan_days (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references public.workout_plans(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  day_of_week integer not null check (day_of_week between 1 and 7),
  title text not null,
  category text not null,
  is_rest_day boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_plan_days_user_id on public.plan_days (user_id);

-- 12. Plan exercises
create table if not exists public.plan_exercises (
  id uuid primary key default gen_random_uuid(),
  plan_day_id uuid not null references public.plan_days(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  exercise_id uuid not null references public.exercises(id) on delete restrict,
  slot_order integer not null,
  target_sets integer not null check (target_sets between 1 and 12),
  target_reps_or_duration text not null,
  rest_seconds integer not null check (rest_seconds between 0 and 600),
  progression_target text,
  substituted_from_exercise_id uuid references public.exercises(id) on delete set null,
  substitution_reason text,
  created_at timestamptz not null default now()
);

create index if not exists idx_plan_exercises_user_id on public.plan_exercises (user_id);

-- 13. Daily quests (status written strictly by server)
create table if not exists public.daily_quests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  plan_day_id uuid references public.plan_days(id) on delete set null,
  quest_date date not null,
  title text not null,
  status text not null default 'not_started' check (status in ('not_started', 'in_progress', 'completed', 'partial', 'unreported', 'missed', 'rest_day')),
  deadline_at timestamptz not null,
  grace_until timestamptz not null,
  timezone_snapshot text not null,
  excuse_reason text check (excuse_reason is null or excuse_reason in ('illness', 'injury', 'rest_day')),
  submitted_at timestamptz,
  closed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, quest_date)
);

create index if not exists idx_daily_quests_user_date on public.daily_quests (user_id, quest_date desc);

-- 14. Quest items (completion status written strictly by server)
create table if not exists public.quest_items (
  id uuid primary key default gen_random_uuid(),
  quest_id uuid not null references public.daily_quests(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  plan_exercise_id uuid references public.plan_exercises(id) on delete set null,
  title text not null,
  instructions text,
  target_text text not null,
  completed boolean not null default false,
  actual_performance jsonb,
  item_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_quest_items_user_id on public.quest_items (user_id);

-- 15. Workout logs (user-submitted raw logs)
create table if not exists public.workout_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  quest_id uuid references public.daily_quests(id) on delete set null,
  exercise_id uuid references public.exercises(id) on delete set null,
  logged_date date not null default current_date,
  sets_completed integer check (sets_completed is null or sets_completed between 0 and 50),
  reps_completed text,
  weight_kg numeric(6,2) check (weight_kg is null or weight_kg >= 0),
  duration_seconds integer check (duration_seconds is null or duration_seconds >= 0),
  difficulty_rating integer check (difficulty_rating is null or difficulty_rating between 1 and 10),
  pain_flag boolean not null default false,
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists idx_workout_logs_user_date on public.workout_logs (user_id, logged_date desc);

-- 16. Foods catalogue (cited values, e.g., IFCT)
create table if not exists public.foods (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  source_citation text not null,
  diet_type text not null check (diet_type in ('vegan', 'vegetarian', 'eggetarian', 'non_vegetarian')),
  allergens text[] not null default '{}',
  serving_grams numeric(6,2) not null default 100,
  kcal numeric(7,2) not null check (kcal >= 0),
  protein_g numeric(6,2) not null check (protein_g >= 0),
  carbs_g numeric(6,2) not null check (carbs_g >= 0),
  fat_g numeric(6,2) not null check (fat_g >= 0),
  estimated_cost_inr numeric(8,2) check (estimated_cost_inr is null or estimated_cost_inr >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 17. Nutrition templates
create table if not exists public.nutrition_templates (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  diet_type text not null check (diet_type in ('vegan', 'vegetarian', 'eggetarian', 'non_vegetarian')),
  meal_slots jsonb not null default '[]'::jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 18. User nutrition plans
create table if not exists public.nutrition_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  template_id uuid references public.nutrition_templates(id) on delete set null,
  daily_target_kcal integer not null check (daily_target_kcal between 1000 and 6000),
  protein_target_g integer,
  carbs_target_g integer,
  fat_target_g integer,
  estimated_daily_cost_inr numeric(8,2),
  meals jsonb not null default '[]'::jsonb,
  affordability_status text check (affordability_status is null or affordability_status in ('yes', 'partially', 'no')),
  notes text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_nutrition_plans_user_id on public.nutrition_plans (user_id);

-- 19. Meal logs
create table if not exists public.meal_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  nutrition_plan_id uuid references public.nutrition_plans(id) on delete set null,
  log_date date not null default current_date,
  meal_slot text not null check (meal_slot in ('breakfast', 'morning_snack', 'lunch', 'evening_snack', 'dinner')),
  completed boolean not null default false,
  notes text,
  created_at timestamptz not null default now(),
  unique (user_id, log_date, meal_slot)
);

-- 20. Progress records
create table if not exists public.progress_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  recorded_on date not null default current_date,
  weight_kg numeric(5,2),
  height_cm numeric(5,2),
  chest_cm numeric(5,2),
  waist_cm numeric(5,2),
  arms_cm numeric(5,2),
  thighs_cm numeric(5,2),
  photo_storage_path text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_progress_records_user_date on public.progress_records (user_id, recorded_on desc);

-- 21. Achievements catalogue
create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text not null,
  xp_bonus integer not null default 0 check (xp_bonus >= 0),
  criteria jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- 22. User achievements (server-written only)
create table if not exists public.user_achievements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  achievement_id uuid not null references public.achievements(id) on delete cascade,
  earned_at timestamptz not null default now(),
  unique (user_id, achievement_id)
);

-- 23. XP transactions (append-only server ledger)
create table if not exists public.xp_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  amount integer not null,
  source_type text not null,
  source_id text not null,
  description text,
  created_at timestamptz not null default now(),
  unique (user_id, source_type, source_id)
);

create index if not exists idx_xp_transactions_user_id on public.xp_transactions (user_id, created_at desc);

-- 24. User streaks (server-written only)
create table if not exists public.user_streaks (
  user_id uuid primary key references auth.users(id) on delete cascade,
  current_streak integer not null default 0 check (current_streak >= 0),
  longest_streak integer not null default 0 check (longest_streak >= 0),
  last_completed_date date,
  updated_at timestamptz not null default now()
);

-- 25. Penalties (server-written only)
create table if not exists public.penalties (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  quest_id uuid references public.daily_quests(id) on delete set null,
  penalty_date date not null,
  penalty_type text not null check (penalty_type in ('streak_bonus_loss', 'xp_deduction', 'reflection_quest', 'reschedule')),
  xp_amount integer not null default 0 check (xp_amount >= 0),
  reason text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_penalties_user_id on public.penalties (user_id, penalty_date desc);

-- 26. Game config (admin-editable, readable by users)
create table if not exists public.game_config (
  key text primary key,
  value jsonb not null,
  description text,
  updated_at timestamptz not null default now()
);

-- Major Feature Update: Female Character Library, Gender-Based Filtering,
-- Optional Menstrual-Health Preferences, Daily Health Check-Ins, and Recovery Days.
-- STRICT PRIVACY: All new health tables allow access ONLY to the owning user (auth.uid() = user_id).
-- Administrators have NO SELECT policy on cycle_preferences, health_check_ins, or recovery_days.

-- 1. Separate male & female character libraries cleanly without touching existing rows
alter table public.characters
  add column if not exists gender_library text not null default 'male'
  check (gender_library in ('male', 'female'));

-- 2. Store user's explicit character library preference safely on profiles
alter table public.profiles
  add column if not exists character_library_preference text
  check (character_library_preference is null or character_library_preference in ('male', 'female', 'all'));

-- 3. Optional private menstrual-cycle preferences (strictly user-owned)
create table if not exists public.cycle_preferences (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  tracking_status text not null default 'prefer_not_to_share'
    check (tracking_status in ('experiences_periods', 'no_periods', 'irregular', 'prefer_not_to_share')),
  tracking_enabled boolean not null default false,
  cycle_regularity text
    check (cycle_regularity is null or cycle_regularity in ('regular', 'irregular', 'unpredictable')),
  average_cycle_length integer
    check (average_cycle_length is null or average_cycle_length between 18 and 60),
  average_period_duration integer
    check (average_period_duration is null or average_period_duration between 1 and 14),
  last_period_start date,
  common_symptoms text[] not null default '{}',
  reminders_enabled boolean not null default false,
  auto_suggest_enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace trigger trg_cycle_preferences_updated_at
  before update on public.cycle_preferences
  for each row execute function public.set_updated_at();

alter table public.cycle_preferences enable row level security;

create policy "cycle_preferences_select_own" on public.cycle_preferences
  for select to authenticated using (auth.uid() = user_id);
create policy "cycle_preferences_insert_own" on public.cycle_preferences
  for insert to authenticated with check (auth.uid() = user_id);
create policy "cycle_preferences_update_own" on public.cycle_preferences
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "cycle_preferences_delete_own" on public.cycle_preferences
  for delete to authenticated using (auth.uid() = user_id);

grant select, insert, update, delete on public.cycle_preferences to authenticated;

-- 4. Private daily health check-ins (strictly user-owned)
create table if not exists public.health_check_ins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  check_in_date date not null default current_date,
  symptoms text[] not null default '{}',
  severity text not null default 'mild'
    check (severity in ('none', 'mild', 'moderate', 'severe')),
  energy_level integer not null default 3 check (energy_level between 1 and 5),
  preferred_adjustment text not null default 'continue'
    check (preferred_adjustment in ('continue', 'reduce_intensity', 'lighter_workout', 'mobility_stretching', 'recovery_day')),
  adaptation_action text not null default 'continue',
  additional_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, check_in_date)
);

create index if not exists idx_health_check_ins_user_date
  on public.health_check_ins (user_id, check_in_date desc);

create or replace trigger trg_health_check_ins_updated_at
  before update on public.health_check_ins
  for each row execute function public.set_updated_at();

alter table public.health_check_ins enable row level security;

create policy "health_check_ins_select_own" on public.health_check_ins
  for select to authenticated using (auth.uid() = user_id);
create policy "health_check_ins_insert_own" on public.health_check_ins
  for insert to authenticated with check (auth.uid() = user_id);
create policy "health_check_ins_update_own" on public.health_check_ins
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "health_check_ins_delete_own" on public.health_check_ins
  for delete to authenticated using (auth.uid() = user_id);

grant select, insert, update, delete on public.health_check_ins to authenticated;

-- 5. Zero-penalty health recovery & rescheduled workouts log (strictly user-owned)
create table if not exists public.recovery_days (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  recovery_date date not null,
  reason_category text not null default 'health_recovery'
    check (reason_category in ('health_recovery', 'symptom_rest', 'fatigue', 'injury_protection', 'personal_rest')),
  rescheduled_to_date date,
  notes text,
  created_at timestamptz not null default now(),
  unique (user_id, recovery_date)
);

create index if not exists idx_recovery_days_user_date
  on public.recovery_days (user_id, recovery_date desc);

alter table public.recovery_days enable row level security;

create policy "recovery_days_select_own" on public.recovery_days
  for select to authenticated using (auth.uid() = user_id);
create policy "recovery_days_insert_own" on public.recovery_days
  for insert to authenticated with check (auth.uid() = user_id);
create policy "recovery_days_update_own" on public.recovery_days
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "recovery_days_delete_own" on public.recovery_days
  for delete to authenticated using (auth.uid() = user_id);

grant select, insert, update, delete on public.recovery_days to authenticated;

-- 6. Seed 8 female characters (leaves all 6 male characters completely intact)
insert into public.characters (
  slug, code_name, name, franchise, archetype, difficulty, programme_difficulty,
  difficulty_level, accent_hex, accent_rgb, image_path, emphasis_summary,
  programme_identity, introduction, physique_inspiration, training_philosophy,
  emphasis, profile_attributes, awakening_lines, awakening_prompt,
  awakening_accept_line, quest_title_example, sort_order, is_active, gender_library
) values
(
  'mikasa-ackerman', 'CRIMSON_SCOUT', 'Mikasa Ackerman', 'Attack on Titan',
  'Functional Conditioning Path', 'Hard', 'Advanced', 4, '#ef4444', '239, 68, 68', null,
  'Functional strength, full-body conditioning, core, agility',
  'Functional strength, cardio, core and agility',
  'Built for calm determination, agile core control, and relentless full-body endurance.',
  'Athletic, lean, strong-shouldered frame with exceptional core stability and aerobic capacity.',
  'Master sharp, controlled full-body movement and repeatable conditioning without ego.',
  '{"strength":84,"endurance":88,"agility":90,"core":92,"mobility":78}'::jsonb,
  '[{"label":"Strength","value":84},{"label":"Core","value":92},{"label":"Endurance","value":88},{"label":"Agility","value":90}]'::jsonb,
  '["SCOUT SIGNAL DETECTED","STAY CALM. STAY SHARP.","YOUR TRAINING JOURNEY BEGINS."]'::jsonb,
  'AWAKENING QUEST: Will you step forward?',
  'CONGRATULATIONS. YOUR TRAINING JOURNEY BEGINS.',
  'DAILY QUEST: CRIMSON SCOUT, DAY 01', 101, true, 'female'
),
(
  'maki-zenin', 'IRON_SPEAR', 'Maki Zenin', 'Jujutsu Kaisen',
  'Explosive Strength Path', 'Hard', 'Advanced', 5, '#10b981', '16, 185, 129', null,
  'Progressive strength, explosive power, mobility, conditioning',
  'Lower/upper power, agility and athletic conditioning',
  'For those forged through pure discipline — progressive resistance, explosive drive, and zero shortcuts.',
  'Powerful, athletic, durable physique built around strong hips, back density, and crisp mobility.',
  'Build strength patiently from the ground up, pairing controlled lifts with explosive movement.',
  '{"strength":92,"endurance":82,"agility":88,"core":86,"mobility":84}'::jsonb,
  '[{"label":"Strength","value":92},{"label":"Power","value":90},{"label":"Agility","value":86},{"label":"Mobility","value":84}]'::jsonb,
  '["DISCIPLINE CONFIRMED","NO SHORTCUTS. ONLY EFFORT.","STRENGTH IS BUILT THROUGH DISCIPLINE."]'::jsonb,
  'AWAKENING QUEST: Ready to forge real strength?',
  'STRENGTH IS BUILT THROUGH DISCIPLINE.',
  'DAILY QUEST: IRON SPEAR, DAY 01', 102, true, 'female'
),
(
  'nobara-kugisaki', 'ROSE_STRIKER', 'Nobara Kugisaki', 'Jujutsu Kaisen',
  'Balanced Fitness Path', 'Beginner friendly', 'Beginner', 2, '#f97316', '249, 115, 22', null,
  'Balanced strength, coordination, cardio, flexibility',
  'Balanced full-body strength, cardio and flexibility',
  'Confident, vibrant, and balanced — ideal for building consistent habits across strength, cardio, and flexibility.',
  'Well-proportioned, energetic athletic build emphasizing coordination and everyday stamina.',
  'Train consistently, stay expressive and confident, and build well-rounded fitness at your own pace.',
  '{"strength":72,"endurance":80,"agility":82,"core":76,"mobility":86}'::jsonb,
  '[{"label":"Strength","value":72},{"label":"Cardio","value":80},{"label":"Coordination","value":84},{"label":"Flexibility","value":86}]'::jsonb,
  '["PLAYER ONLINE","OWN YOUR OWN STYLE.","CONFIDENCE GROWS WITH EVERY SESSION."]'::jsonb,
  'AWAKENING QUEST: Will you claim your pace?',
  'AWESOME. YOUR BALANCED PATH STARTS TODAY.',
  'DAILY QUEST: ROSE STRIKER, DAY 01', 103, true, 'female'
),
(
  'erza-scarlet', 'TITANIA_ARMOR', 'Erza Scarlet', 'Fairy Tail',
  'Progressive Resistance Path', 'Hard', 'Advanced', 5, '#e11d48', '225, 29, 72', null,
  'Progressive resistance, muscle, strength endurance, core',
  'Structured strength splits, core and conditioning',
  'Relentless composure and armour-grade strength. Focused on progressive lifting, muscular endurance, and strong core posture.',
  'Strong, poised, sculpted athletic build with resilient shoulders, legs, and trunk endurance.',
  'Treat every week as a structured campaign — lift cleanly, recover deeply, and stand taller every phase.',
  '{"strength":90,"endurance":86,"agility":78,"core":88,"mobility":76}'::jsonb,
  '[{"label":"Strength","value":90},{"label":"Endurance","value":86},{"label":"Core","value":88},{"label":"Resilience","value":94}]'::jsonb,
  '["ARMOR CALIBRATED","HOLD YOUR GROUND.","ACCEPT YOUR NEXT CHALLENGE."]'::jsonb,
  'AWAKENING QUEST: Accept your next challenge?',
  'CHALLENGE ACCEPTED. RISE STRONGER.',
  'DAILY QUEST: TITANIA, DAY 01', 104, true, 'female'
),
(
  'android-18', 'CYBER_VANGUARD', 'Android 18', 'Dragon Ball',
  'Full-Body Endurance Path', 'Intermediate', 'Intermediate', 3, '#38bdf8', '56, 189, 248', null,
  'Full-body strength, lower body, functional endurance',
  'Full-body strength, lower body and steady conditioning',
  'Effortless efficiency and unstoppable stamina. Clean functional movements built to sustain high output without burnout.',
  'Sleek, strong, balanced athletic build anchored by lower-body power and endless composure.',
  'Efficiency beats chaos — execute crisp full-body reps, stay calm, and maintain unwavering consistency.',
  '{"strength":82,"endurance":92,"agility":84,"core":84,"mobility":80}'::jsonb,
  '[{"label":"Strength","value":82},{"label":"Endurance","value":92},{"label":"Lower Body","value":88},{"label":"Consistency","value":90}]'::jsonb,
  '["SYSTEM SYNCED","EFFICIENCY OVER NOISE.","STEADY OUTPUT WINS EVERY TIME."]'::jsonb,
  'AWAKENING QUEST: Initiate steady training?',
  'CONFIRMED. STEADY POWER ONLINE.',
  'DAILY QUEST: VANGUARD, DAY 01', 105, true, 'female'
),
(
  'yor-forger', 'THORN_AGILITY', 'Yor Forger', 'Spy x Family',
  'Agility & Mobility Path', 'Intermediate', 'Intermediate', 4, '#a855f7', '168, 85, 247', null,
  'Agility, coordination, explosive power, mobility',
  'Agility, explosive lower body, mobility and core',
  'Graceful precision meets explosive power. Built around fluid hip mobility, sharp footwork, and functional strength.',
  'Agile, poised, explosive athletic physique with strong legs, crisp balance, and fluid range of motion.',
  'Move softly, strike crisply, and pair explosive drills with dedicated mobility so every joint thrives.',
  '{"strength":80,"endurance":80,"agility":94,"core":86,"mobility":92}'::jsonb,
  '[{"label":"Agility","value":94},{"label":"Power","value":84},{"label":"Mobility","value":92},{"label":"Strength","value":80}]'::jsonb,
  '["PRECISION DETECTED","MOVE WITH GRACE AND POWER.","BALANCE EVERY EFFORT WITH CONTROL."]'::jsonb,
  'AWAKENING QUEST: Begin agility training?',
  'BEGIN. GRACE AND STRENGTH ALIGNED.',
  'DAILY QUEST: THORN PATH, DAY 01', 106, true, 'female'
),
(
  'tsunade', 'MEDICAL_TITAN', 'Tsunade', 'Naruto',
  'Strength & Recovery Path', 'Intermediate', 'Intermediate', 4, '#eab308', '234, 179, 8', null,
  'Strength, lower-body power, core, recovery mastery',
  'Progressive lower/core strength with smart recovery',
  'True strength respects recovery. Heavy foundational resistance paired with structured rest and intelligent load management.',
  'Strong, grounded, powerful athletic frame centered on lower-body force, core bracing, and joint longevity.',
  'Lift heavy with crisp control, then recover like a specialist so strength grows safely for years.',
  '{"strength":90,"endurance":76,"agility":72,"core":88,"mobility":82}'::jsonb,
  '[{"label":"Strength","value":90},{"label":"Lower Body","value":92},{"label":"Core","value":88},{"label":"Recovery","value":95}]'::jsonb,
  '["VITALITY MONITORED","STRENGTH NEEDS RECOVERY.","BUILD POWER THAT LASTS."]'::jsonb,
  'AWAKENING QUEST: Train with strength and wisdom?',
  'CONFIRMED. POWER AND RECOVERY UNITED.',
  'DAILY QUEST: TITAN PATH, DAY 01', 107, true, 'female'
),
(
  'rukia-kuchiki', 'FROST_BALANCE', 'Rukia Kuchiki', 'Bleach',
  'Endurance & Mobility Path', 'Beginner friendly', 'Beginner', 2, '#06b6d4', '6, 182, 212', null,
  'Cardio endurance, mobility, flexibility, balance, strength',
  'Aerobic base, mobility, flexibility and general strength',
  'Composed, fluid, and resilient. Perfect for developing aerobic stamina, graceful balance, and sustainable everyday strength.',
  'Light, mobile, balanced athletic build prioritizing posture, flexibility, and steady heart health.',
  'Progress with calm patience — build flexibility, balance, and aerobic comfort alongside crisp core strength.',
  '{"strength":68,"endurance":88,"agility":84,"core":80,"mobility":94}'::jsonb,
  '[{"label":"Endurance","value":88},{"label":"Mobility","value":94},{"label":"Balance","value":90},{"label":"Strength","value":68}]'::jsonb,
  '["BREATH STEADIED","FLOW WITH CALM DISCIPLINE.","STRENGTH BEGINS WITH BALANCE."]'::jsonb,
  'AWAKENING QUEST: Walk the path of balance?',
  'CONFIRMED. YOUR BALANCED ARC BEGINS.',
  'DAILY QUEST: FROST BALANCE, DAY 01', 108, true, 'female'
)
on conflict (slug) do nothing;

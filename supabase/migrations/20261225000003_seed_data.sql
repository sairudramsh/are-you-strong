-- Phase 2: Seed Data (characters, game_config, starter achievements)

insert into public.characters (
  slug, code_name, name, franchise, archetype,
  difficulty, programme_difficulty, difficulty_level,
  accent_hex, accent_rgb, image_path,
  emphasis_summary, programme_identity, introduction,
  physique_inspiration, training_philosophy,
  emphasis, profile_attributes, awakening_lines,
  awakening_prompt, awakening_accept_line, quest_title_example,
  sort_order, is_active
) values
(
  'sung-jin-woo', 'SHADOW_HUNTER', 'Sung Jin-Woo', 'Solo Leveling', 'Shadow Monarch Path',
  'Intermediate', 'Intermediate', 3,
  '#a855f7', '168, 85, 247', '/images/characters/sung-jin-woo.png',
  'Lean muscle, functional strength, conditioning', 'Progressive full body and conditioning',
  'Built for those starting from the bottom who refuse to stay there. Steady daily volume, disciplined progression, and calm composure under fatigue.',
  'V-tapered, athletic, lean frame with sharp shoulder definition, functional core density, and high work capacity.',
  'Treat every session like a daily quest you can finish cleanly. Progress in small, earned increments after your targets and form are locked in.',
  '{"strength":78,"endurance":84,"agility":74,"core":82,"mobility":72}'::jsonb,
  '[{"label":"Strength","value":82},{"label":"Endurance","value":86},{"label":"Agility","value":78},{"label":"Discipline","value":92}]'::jsonb,
  '["PLAYER DETECTED","ARE YOU READY?","YOUR JOURNEY TOWARDS BECOMING STRONGER BEGINS HERE."]'::jsonb,
  'AWAKENING QUEST: Will you accept the challenge?',
  'CONGRATULATIONS, PLAYER. YOUR TRAINING JOURNEY HAS BEGUN.',
  'DAILY QUEST: SHADOW HUNTER, DAY 01',
  1, true
),
(
  'baki-hanma', 'APEX_GRAPPLER', 'Baki Hanma', 'Baki', 'Combat Conditioning Path',
  'Hard', 'Advanced', 5,
  '#f43f5e', '244, 63, 94', '/images/characters/baki-hanma.png',
  'Muscle, explosive strength, combat conditioning', 'Strength, power and boxing rounds',
  'For lifters drawn to explosive output, dense musculature, and combat-ready lungs. Heavy focus on power pairing and structured boxing-style round work.',
  'Compact, muscular, coiled athletic build emphasizing explosive hips, thick upper back, and responsive footwork.',
  'Intensity without ego. Pair crisp explosive reps with controlled strength work, then test your composure through timed shadowboxing and conditioning rounds.',
  '{"strength":90,"endurance":78,"agility":80,"core":86,"mobility":68}'::jsonb,
  '[{"label":"Strength","value":92},{"label":"Explosive Power","value":94},{"label":"Combat Conditioning","value":88},{"label":"Endurance","value":80}]'::jsonb,
  '["COMBATANT PROFILE INITIALISED","THE ARENA DOES NOT REWARD HESITATION.","FORGE POWER THAT ANSWERS WHEN CALLED."]'::jsonb,
  'CHALLENGE ACCEPTED: Step into Round 01?',
  'THE BELL HAS RUNG. YOUR CONDITIONING ARC BEGINS.',
  'DAILY QUEST: APEX GRAPPLER, DAY 01',
  2, true
),
(
  'toji-fushiguro', 'ZERO_RESTRICTION', 'Toji Fushiguro', 'Jujutsu Kaisen', 'Physical Dominance Path',
  'Hard', 'Advanced', 4,
  '#6366f1', '99, 102, 241', '/images/characters/toji-fushiguro.png',
  'Power, agility, functional strength', 'Heavy compounds, sprints, agility',
  'Pure physical craft with zero shortcuts. Built around crisp heavy compounds, acceleration mechanics, and rapid change-of-direction conditioning.',
  'Broad-shouldered, dense, athletic sprinter-lifter frame with high upper-back thickness and low wasted motion.',
  'Every movement should feel sharp, deliberate, and athletic. Prioritise quality rest between heavy sets and sprints rather than chasing pointless exhaustion.',
  '{"strength":92,"endurance":72,"agility":92,"core":80,"mobility":70}'::jsonb,
  '[{"label":"Functional Strength","value":92},{"label":"Agility","value":90},{"label":"Speed","value":88},{"label":"Athletic Conditioning","value":84}]'::jsonb,
  '["LIMITERS OFFLINE","NO SHORTCUTS. NO EXCUSES.","PURE PHYSICAL OUTPUT STARTS TODAY."]'::jsonb,
  'PROTOCOL READY: Commit to the heavy path?',
  'RESTRICTIONS LIFTED. EXECUTE YOUR FIRST SESSION.',
  'DAILY QUEST: ZERO RESTRICTION, DAY 01',
  3, true
),
(
  'saitama', 'BROKEN_LIMITER', 'Saitama', 'One Punch Man', 'Unbreakable Consistency Path',
  'Beginner friendly', 'Beginner', 2,
  '#facc15', '250, 204, 21', '/images/characters/saitama.png',
  'Foundation, cardio, consistency', 'Simple bodyweight and running base',
  'Inspired by the power of showing up every single week. Clean, approachable bodyweight fundamentals paired with progressive running and cardio — never extreme or reckless.',
  'Lean, durable everyday athlete built for effortless stamina, clean posture, and bulletproof consistency.',
  'Complexity is optional; consistency is everything. This programme never copies fictional daily punishment routines — volume scales safely to your actual level and recovery.',
  '{"strength":62,"endurance":94,"agility":68,"core":78,"mobility":76}'::jsonb,
  '[{"label":"Foundational Strength","value":72},{"label":"Stamina","value":92},{"label":"Endurance","value":94},{"label":"Consistency","value":98}]'::jsonb,
  '["ORDINARY BEGINNINGS. EXTRAORDINARY DISCIPLINE.","THE SECRET IS NEVER COMPLICATED.","SHOW UP. BUILD THE BASE. REPEAT."]'::jsonb,
  'DAILY HABIT CHECK: Ready to start simple and stay consistent?',
  'SYSTEM LOGGED. YOUR CONSISTENCY STREAK STARTS AT DAY 01.',
  'DAILY QUEST: BROKEN LIMITER, DAY 01',
  4, true
),
(
  'roronoa-zoro', 'IRON_BLADE', 'Roronoa Zoro', 'One Piece', 'Iron Discipline Path',
  'Hard', 'Advanced', 4,
  '#10b981', '16, 185, 129', '/images/characters/roronoa-zoro.png',
  'Strength, grip, core', 'Pulling, carries, rotation and core',
  'Resilience forged through heavy pulling, iron grip endurance, loaded carries, and unshakeable rotational core strength.',
  'Broad, thick-backed, forearm-dominant frame with grounded lower-body stability and anti-rotation core power.',
  'A strong core and grip transfer into every lift you touch. Build patience under heavy loads, respect your recovery, and keep every rep uncompromising.',
  '{"strength":90,"endurance":76,"agility":64,"core":94,"mobility":66}'::jsonb,
  '[{"label":"Strength","value":90},{"label":"Endurance","value":80},{"label":"Core Stability","value":95},{"label":"Resilience","value":94}]'::jsonb,
  '["STANCE VERIFIED","ENDURE THE LOAD. CONTROL THE CORE.","NOTHING IS EARNED WITHOUT DISCIPLINE."]'::jsonb,
  'OATH OF IRON: Will you hold the line every week?',
  'DISCIPLINE ACKNOWLEDGED. YOUR GRIP & CORE ARC BEGINS.',
  'DAILY QUEST: IRON BLADE, DAY 01',
  5, true
),
(
  'izuku-midoriya', 'RISING_VECTOR', 'Izuku Midoriya', 'My Hero Academia', 'Full-Spectrum Athlete Path',
  'Intermediate', 'Intermediate', 3,
  '#06b6d4', '6, 182, 212', '/images/characters/izuku-midoriya.png',
  'All-round athleticism, mobility', 'Skill progressions and mobility',
  'Designed for learners who love measurable skill trees, joint mobility, and resilient all-round athleticism — advancing deliberately so your body stays ready for more.',
  'Well-proportioned, mobile, springy athlete capable of clean bodyweight control, balanced strength, and injury-resilient joints.',
  'Master the basics before adding intensity. Document every step, respect joint feedback, and celebrate small measurable breakthroughs.',
  '{"strength":74,"endurance":80,"agility":84,"core":80,"mobility":95}'::jsonb,
  '[{"label":"Strength","value":76},{"label":"Agility","value":86},{"label":"Endurance","value":82},{"label":"Athletic Performance","value":92}]'::jsonb,
  '["ANALYSIS COMPLETE","EVERY MASTER STARTED AS A BEGINNER.","BUILD YOUR BODY TO HANDLE YOUR AMBITION."]'::jsonb,
  'TRAINING LOG 01: Accept your foundational progression?',
  'LOG INITIALISED. CONTROL, MOBILITY, AND GROWTH START NOW.',
  'DAILY QUEST: RISING VECTOR, DAY 01',
  6, true
)
on conflict (slug) do update set
  name = excluded.name,
  accent_hex = excluded.accent_hex,
  accent_rgb = excluded.accent_rgb,
  image_path = excluded.image_path,
  profile_attributes = excluded.profile_attributes,
  programme_difficulty = excluded.programme_difficulty,
  difficulty_level = excluded.difficulty_level,
  sort_order = excluded.sort_order;

insert into public.game_config (key, value, description) values
  ('xp_workout_completed', '100'::jsonb, 'XP awarded for completing a daily workout'),
  ('xp_all_quest_items_bonus', '50'::jsonb, 'Bonus XP when every quest item is completed'),
  ('xp_weekly_target', '300'::jsonb, 'XP awarded for hitting the weekly training target'),
  ('xp_strength_milestone', '200'::jsonb, 'XP for a validated self-reported strength milestone'),
  ('xp_training_arc_four_weeks', '500'::jsonb, 'XP for completing a 4-week training arc'),
  ('xp_missed_penalty', '20'::jsonb, 'Optional XP penalty for missed/unreported quest (never drops below level floor)'),
  ('quest_grace_hours', '2'::jsonb, 'Default grace window past daily quest deadline in hours'),
  ('default_deadline_time', '"23:59"'::jsonb, 'Default daily quest deadline in user timezone'),
  ('level_xp_formula', '{"base":200,"step":50}'::jsonb, 'Level n to n+1 needs base + step * (n - 1) XP')
on conflict (key) do update set
  value = excluded.value,
  description = excluded.description;

insert into public.achievements (slug, title, description, xp_bonus, criteria) values
  ('first-step', 'First Decision', 'Completed registration and chose your primary character path.', 50, '{"type":"character_selected"}'::jsonb),
  ('awakened', 'Awakened Player', 'Completed safety screening and accepted your Awakening Quest.', 100, '{"type":"awakening_accepted"}'::jsonb),
  ('streak-7', 'Unbroken Week', 'Logged 7 consecutive scheduled training days (rest days protected).', 150, '{"type":"streak","days":7}'::jsonb),
  ('rank-d', 'Rank D: Challenger', 'Reached Level 10 through consistent verified training.', 250, '{"type":"rank","code":"D"}'::jsonb)
on conflict (slug) do nothing;

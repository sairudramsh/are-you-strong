-- Phase 9: Foreign-key covering indexes identified by Supabase Performance Advisor
-- Purely additive, safe, zero-downtime indexes to speed up joins and cascading deletes.

create index if not exists idx_daily_quests_plan_day_id on public.daily_quests (plan_day_id);
create index if not exists idx_meal_logs_nutrition_plan_id on public.meal_logs (nutrition_plan_id);
create index if not exists idx_nutrition_plans_template_id on public.nutrition_plans (template_id);
create index if not exists idx_penalties_quest_id on public.penalties (quest_id);
create index if not exists idx_plan_days_plan_id on public.plan_days (plan_id);
create index if not exists idx_plan_exercises_exercise_id on public.plan_exercises (exercise_id);
create index if not exists idx_plan_exercises_plan_day_id on public.plan_exercises (plan_day_id);
create index if not exists idx_plan_exercises_substituted_from on public.plan_exercises (substituted_from_exercise_id);
create index if not exists idx_quest_items_plan_exercise_id on public.quest_items (plan_exercise_id);
create index if not exists idx_quest_items_quest_id on public.quest_items (quest_id);
create index if not exists idx_template_exercises_exercise_id on public.template_exercises (exercise_id);
create index if not exists idx_template_exercises_template_id on public.template_exercises (template_id);
create index if not exists idx_user_achievements_achievement_id on public.user_achievements (achievement_id);
create index if not exists idx_user_characters_character_id on public.user_characters (character_id);
create index if not exists idx_workout_logs_exercise_id on public.workout_logs (exercise_id);
create index if not exists idx_workout_logs_quest_id on public.workout_logs (quest_id);
create index if not exists idx_workout_plans_character_id on public.workout_plans (character_id);
create index if not exists idx_workout_plans_template_id on public.workout_plans (template_id);
create index if not exists idx_workout_templates_character_id on public.workout_templates (character_id);

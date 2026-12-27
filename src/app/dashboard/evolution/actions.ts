"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getCharacterBySlug, type CharacterSlug } from "@/lib/characters";
import { getCurrentQuestClock } from "@/lib/quests/rules";
import {
  evaluateFitnessBaseline,
  evaluateWeeklyEvolution,
  getTrainingArcsForCharacter,
  type DifficultyTier,
  type HunterRank,
  type SessionDifficultyFeedback,
} from "@/lib/workouts/shadow-progression";

const baselineSchema = z.object({
  pushScore: z.coerce.number().int().min(1).max(5),
  pullScore: z.coerce.number().int().min(1).max(5),
  lowerBodyScore: z.coerce.number().int().min(1).max(5),
  coreScore: z.coerce.number().int().min(1).max(5),
  cardioScore: z.coerce.number().int().min(1).max(5),
  mobilityScore: z.coerce.number().int().min(1).max(5),
  notes: z.string().trim().max(400).optional().default(""),
});

const feedbackSchema = z.object({
  difficultyRating: z.enum([
    "very_easy",
    "easy",
    "moderate",
    "challenging",
    "very_challenging",
    "unable_to_complete",
  ]),
  fatigueLevel: z.coerce.number().int().min(1).max(5),
  sorenessLevel: z.coerce.number().int().min(1).max(5),
  sleepHours: z.coerce.number().min(0).max(24).optional().nullable(),
  notes: z.string().trim().max(400).optional().default(""),
});

export interface ActionResult {
  ok: boolean;
  error?: string;
  message?: string;
}

function getMondayStart(dateStr: string): string {
  const d = new Date(`${dateStr}T12:00:00Z`);
  const day = d.getUTCDay(); // 0=Sun..6=Sat
  const diff = day === 0 ? -6 : 1 - day;
  d.setUTCDate(d.getUTCDate() + diff);
  return d.toISOString().slice(0, 10);
}

async function getActiveCharacterSlug(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
): Promise<CharacterSlug> {
  const { data } = await supabase
    .from("user_characters")
    .select("characters(slug)")
    .eq("user_id", userId)
    .eq("is_active", true)
    .maybeSingle();
  const joined = Array.isArray(data?.characters)
    ? data.characters[0]
    : data?.characters;
  return (joined?.slug ? getCharacterBySlug(joined.slug)?.slug : undefined) ?? "sung-jin-woo";
}

export async function saveFitnessBaselineAction(
  raw: unknown,
): Promise<ActionResult> {
  const parsed = baselineSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid baseline values." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Please sign in first." };

  const [{ data: assessment }, { data: prefs }, slug] = await Promise.all([
    supabase
      .from("fitness_assessments")
      .select("experience_level, injuries_and_limitations")
      .eq("user_id", user.id)
      .eq("is_current", true)
      .maybeSingle(),
    supabase
      .from("user_preferences")
      .select("timezone")
      .eq("user_id", user.id)
      .maybeSingle(),
    getActiveCharacterSlug(supabase, user.id),
  ]);

  const injuries = (assessment?.injuries_and_limitations ?? {}) as {
    injuries?: string;
    disabilities?: string;
    mobility_limits?: string;
  };
  const hasLimitations = Boolean(
    injuries.injuries?.trim() ||
      injuries.disabilities?.trim() ||
      injuries.mobility_limits?.trim(),
  );
  const experienceLevel =
    assessment?.experience_level === "intermediate" ||
    assessment?.experience_level === "advanced"
      ? assessment.experience_level
      : "beginner";

  const evaluated = evaluateFitnessBaseline({
    ...parsed.data,
    experienceLevel,
    hasLimitations,
  });

  const { todayDateStr } = getCurrentQuestClock(prefs?.timezone ?? "Asia/Kolkata");

  const { error } = await supabase.from("fitness_baselines").insert({
    user_id: user.id,
    assessed_on: todayDateStr,
    push_score: parsed.data.pushScore,
    pull_score: parsed.data.pullScore,
    lower_body_score: parsed.data.lowerBodyScore,
    core_score: parsed.data.coreScore,
    cardio_score: parsed.data.cardioScore,
    mobility_score: parsed.data.mobilityScore,
    computed_tier: evaluated.computedTier,
    computed_hunter_rank: evaluated.computedHunterRank,
    notes: parsed.data.notes || null,
  });

  if (error) return { ok: false, error: error.message };

  // Seed initial accepted arc idempotently if user doesn't have one yet
  const arcs = getTrainingArcsForCharacter(slug);
  const startArc =
    arcs.find((a) => a.rank === evaluated.computedHunterRank) ?? arcs[0]!;

  const { data: existingArc } = await supabase
    .from("training_arcs")
    .select("id")
    .eq("user_id", user.id)
    .eq("character_slug", slug)
    .eq("arc_key", startArc.arcKey)
    .maybeSingle();

  if (!existingArc) {
    await supabase.from("training_arcs").insert({
      user_id: user.id,
      character_slug: slug,
      arc_key: startArc.arcKey,
      arc_name: startArc.arcName,
      hunter_rank: startArc.rank,
      difficulty_tier: evaluated.computedTier,
      duration_weeks: startArc.durationWeeks,
      status: "accepted",
      objectives: startArc.objectives,
      progression_criteria: { targetRpe: evaluated.targetRpe },
      recovery_requirements: startArc.recoveryRequirement,
      started_at: new Date().toISOString(),
    });
  }

  revalidatePath("/dashboard/evolution");
  revalidatePath("/dashboard");
  return { ok: true, message: evaluated.summary };
}

export async function saveSessionFeedbackAction(
  raw: unknown,
): Promise<ActionResult> {
  const parsed = feedbackSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid feedback." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Please sign in first." };

  const [{ data: prefs }, slug] = await Promise.all([
    supabase
      .from("user_preferences")
      .select("timezone")
      .eq("user_id", user.id)
      .maybeSingle(),
    getActiveCharacterSlug(supabase, user.id),
  ]);
  const { todayDateStr } = getCurrentQuestClock(prefs?.timezone ?? "Asia/Kolkata");

  const { error } = await supabase.from("session_feedback").upsert(
    {
      user_id: user.id,
      feedback_date: todayDateStr,
      character_slug: slug,
      difficulty_rating: parsed.data.difficultyRating,
      fatigue_level: parsed.data.fatigueLevel,
      soreness_level: parsed.data.sorenessLevel,
      sleep_hours: parsed.data.sleepHours ?? null,
      notes: parsed.data.notes || null,
    },
    { onConflict: "user_id,feedback_date" },
  );

  if (error) return { ok: false, error: error.message };

  revalidatePath("/dashboard/evolution");
  revalidatePath("/dashboard");
  return {
    ok: true,
    message: "Post-session feedback saved. Next workout adapts to your recovery.",
  };
}

export async function runWeeklyEvaluationAction(): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Please sign in first." };

  const [{ data: prefs }, { data: assessment }, slug] = await Promise.all([
    supabase
      .from("user_preferences")
      .select("timezone")
      .eq("user_id", user.id)
      .maybeSingle(),
    supabase
      .from("fitness_assessments")
      .select("training_days")
      .eq("user_id", user.id)
      .eq("is_current", true)
      .maybeSingle(),
    getActiveCharacterSlug(supabase, user.id),
  ]);

  const { todayDateStr } = getCurrentQuestClock(prefs?.timezone ?? "Asia/Kolkata");
  const weekStart = getMondayStart(todayDateStr);

  const [
    { data: latestArc },
    { data: latestBaseline },
    { data: logs },
    { data: feedbackRows },
    { data: healthRows },
    { data: recoveryRows },
    { data: prevEval },
  ] = await Promise.all([
    supabase
      .from("training_arcs")
      .select("hunter_rank, difficulty_tier")
      .eq("user_id", user.id)
      .eq("character_slug", slug)
      .eq("status", "accepted")
      .order("started_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("fitness_baselines")
      .select("computed_hunter_rank, computed_tier")
      .eq("user_id", user.id)
      .order("assessed_on", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("workout_logs")
      .select("logged_date, sets_completed, difficulty_rating, pain_flag, rpe")
      .eq("user_id", user.id)
      .gte("logged_date", weekStart),
    supabase
      .from("session_feedback")
      .select("difficulty_rating, fatigue_level, soreness_level")
      .eq("user_id", user.id)
      .gte("feedback_date", weekStart)
      .order("feedback_date", { ascending: false }),
    supabase
      .from("health_check_ins")
      .select("severity, preferred_adjustment")
      .eq("user_id", user.id)
      .gte("check_in_date", weekStart),
    supabase
      .from("recovery_days")
      .select("recovery_date")
      .eq("user_id", user.id)
      .gte("recovery_date", weekStart),
    supabase
      .from("weekly_evaluations")
      .select("completion_rate, sets_logged")
      .eq("user_id", user.id)
      .lt("week_start_date", weekStart)
      .order("week_start_date", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  const currentRank = (latestArc?.hunter_rank ??
    latestBaseline?.computed_hunter_rank ??
    "E") as HunterRank;
  const currentTier = (latestArc?.difficulty_tier ??
    latestBaseline?.computed_tier ??
    "foundation") as DifficultyTier;

  const scheduledWorkouts =
    Array.isArray(assessment?.training_days) && assessment.training_days.length > 0
      ? assessment.training_days.length
      : 4;

  const distinctWorkoutDays = new Set((logs ?? []).map((l) => l.logged_date)).size;
  const setsLogged = (logs ?? []).reduce(
    (s, l) => s + Number(l.sets_completed ?? 0),
    0,
  );
  const painFlagsCount = (logs ?? []).filter((l) => Boolean(l.pain_flag)).length;
  const rpeValues = (logs ?? [])
    .map((l) => (l.rpe !== null ? Number(l.rpe) : Number(l.difficulty_rating ?? 0)))
    .filter((n) => n > 0);
  const avgRpe =
    rpeValues.length > 0
      ? Math.round((rpeValues.reduce((a, b) => a + b, 0) / rpeValues.length) * 10) / 10
      : null;

  const fatigueVals = (feedbackRows ?? []).map((f) => Number(f.fatigue_level));
  const sorenessVals = (feedbackRows ?? []).map((f) => Number(f.soreness_level));
  const avgFatigue =
    fatigueVals.length > 0
      ? Math.round((fatigueVals.reduce((a, b) => a + b, 0) / fatigueVals.length) * 10) / 10
      : null;
  const avgSoreness =
    sorenessVals.length > 0
      ? Math.round((sorenessVals.reduce((a, b) => a + b, 0) / sorenessVals.length) * 10) / 10
      : null;

  const hasSevereHealthSymptom = (healthRows ?? []).some(
    (h) => h.severity === "severe",
  );
  const healthRecoveryRequested =
    (healthRows ?? []).some(
      (h) =>
        h.preferred_adjustment === "recovery_day" ||
        h.preferred_adjustment === "mobility_only",
    ) || (recoveryRows ?? []).length > 0;

  const strengthImproved = prevEval
    ? setsLogged >= Number(prevEval.sets_logged ?? 0)
    : setsLogged >= 8;
  const enduranceImproved = distinctWorkoutDays >= Math.max(2, scheduledWorkouts - 1);

  const result = evaluateWeeklyEvolution({
    characterSlug: slug,
    currentRank,
    currentTier,
    scheduledWorkouts,
    workoutsCompleted: distinctWorkoutDays,
    setsLogged,
    recoveryDaysTaken: (recoveryRows ?? []).length,
    avgRpe,
    avgFatigue,
    avgSoreness,
    painFlagsCount,
    hasSevereHealthSymptom,
    healthRecoveryRequested,
    recentFeedback:
      (feedbackRows?.[0]?.difficulty_rating as SessionDifficultyFeedback | undefined) ??
      null,
    strengthImproved,
    enduranceImproved,
    previousCompletionRate: prevEval ? Number(prevEval.completion_rate) : null,
  });

  const { error: evalErr } = await supabase.from("weekly_evaluations").upsert(
    {
      user_id: user.id,
      week_start_date: weekStart,
      week_end_date: todayDateStr,
      character_slug: slug,
      completion_rate: result.completionRate,
      sets_logged: setsLogged,
      workouts_completed: distinctWorkoutDays,
      recovery_days_taken: (recoveryRows ?? []).length,
      avg_rpe: avgRpe,
      avg_fatigue: avgFatigue,
      strength_score: result.strengthScore,
      endurance_score: result.enduranceScore,
      consistency_score: result.consistencyScore,
      readiness_verdict: result.readinessVerdict,
      current_hunter_rank: currentRank,
      eligible_hunter_rank: result.eligibleHunterRank,
      summary_message: result.summaryMessage,
    },
    { onConflict: "user_id,week_start_date" },
  );

  if (evalErr) return { ok: false, error: evalErr.message };

  // Create pending unlock arc idempotently — never duplicates or forces upgrade!
  if (result.rankUpgradeAvailable && result.nextArc) {
    const { data: existing } = await supabase
      .from("training_arcs")
      .select("id")
      .eq("user_id", user.id)
      .eq("character_slug", slug)
      .eq("arc_key", result.nextArc.arcKey)
      .maybeSingle();

    if (!existing) {
      await supabase.from("training_arcs").insert({
        user_id: user.id,
        character_slug: slug,
        arc_key: result.nextArc.arcKey,
        arc_name: result.nextArc.arcName,
        hunter_rank: result.nextArc.rank,
        difficulty_tier: result.recommendedTier,
        duration_weeks: result.nextArc.durationWeeks,
        status: "pending_unlock",
        objectives: result.nextArc.objectives,
        progression_criteria: {
          completionRate: result.completionRate,
          avgRpe,
          avgFatigue,
        },
        recovery_requirements: result.nextArc.recoveryRequirement,
      });
    }
  }

  revalidatePath("/dashboard/evolution");
  revalidatePath("/dashboard");
  return { ok: true, message: result.summaryMessage };
}

export async function respondToTrainingArcAction(
  arcId: string,
  decision: "accept" | "decline",
): Promise<ActionResult> {
  if (!arcId) return { ok: false, error: "Invalid challenge ID." };
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Please sign in first." };

  const { data: target } = await supabase
    .from("training_arcs")
    .select("*")
    .eq("id", arcId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!target) return { ok: false, error: "Training arc not found." };

  if (decision === "decline") {
    const { error } = await supabase
      .from("training_arcs")
      .update({ status: "declined", updated_at: new Date().toISOString() })
      .eq("id", arcId)
      .eq("user_id", user.id);
    if (error) return { ok: false, error: error.message };
    revalidatePath("/dashboard/evolution");
    revalidatePath("/dashboard");
    return {
      ok: true,
      message: "Kept at your current difficulty. No penalty — you can accept anytime.",
    };
  }

  // Mark previous active arc completed
  const { data: prevActive } = await supabase
    .from("training_arcs")
    .select("id, hunter_rank, difficulty_tier")
    .eq("user_id", user.id)
    .eq("character_slug", target.character_slug)
    .eq("status", "accepted")
    .maybeSingle();

  if (prevActive && prevActive.id !== target.id) {
    await supabase
      .from("training_arcs")
      .update({
        status: "completed",
        completed_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq("id", prevActive.id)
      .eq("user_id", user.id);
  }

  const { error } = await supabase
    .from("training_arcs")
    .update({
      status: "accepted",
      started_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", arcId)
    .eq("user_id", user.id);
  if (error) return { ok: false, error: error.message };

  await supabase.from("workout_difficulty_history").insert({
    user_id: user.id,
    character_slug: target.character_slug,
    previous_tier: prevActive?.difficulty_tier ?? "foundation",
    new_tier: target.difficulty_tier,
    previous_rank: prevActive?.hunter_rank ?? "E",
    new_rank: target.hunter_rank,
    change_reason: `User accepted ${target.arc_name} (${target.hunter_rank}-Rank) after weekly performance evaluation.`,
    accepted_by_user: true,
  });

  revalidatePath("/dashboard/evolution");
  revalidatePath("/dashboard");
  return {
    ok: true,
    message: `${target.arc_name} accepted! Your Hunter Rank is now ${target.hunter_rank}-Rank.`,
  };
}

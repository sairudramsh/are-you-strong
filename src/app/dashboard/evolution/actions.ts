"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getCharacterBySlug, type CharacterSlug } from "@/lib/characters";
import { getCurrentQuestClock } from "@/lib/quests/rules";
import {
  getCharacterEvolutionConfig,
  TRAINING_ARC_RANKS,
  type TrainingRank,
} from "@/lib/evolution/config";
import {
  evaluateStrictArcEvolution,
  normalizeLegacyArcRank,
} from "@/lib/evolution/engine";
import { evaluateFitnessBaseline } from "@/lib/workouts/shadow-progression";

const baselineSchema = z.object({
  pushScore: z.coerce.number().int().min(1).max(5),
  pullScore: z.coerce.number().int().min(1).max(5),
  lowerBodyScore: z.coerce.number().int().min(1).max(5),
  coreScore: z.coerce.number().int().min(1).max(5),
  cardioScore: z.coerce.number().int().min(1).max(5),
  mobilityScore: z.coerce.number().int().min(1).max(5),
  notes: z.string().trim().max(400).optional().default(""),
});

const benchmarkSchema = z.object({
  checkType: z.enum(["baseline", "retest"]),
  hunterRank: z.enum(["E", "D", "C", "B", "A"]),
  strengthScore: z.coerce.number().min(0).max(500),
  enduranceScore: z.coerce.number().min(0).max(500),
  coreScore: z.coerce.number().min(0).max(600),
  mobilityScore: z.coerce.number().min(0).max(10),
  adaptedForLimitations: z.boolean().default(false),
  formConfirmedSelfReported: z.boolean().default(false),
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
  const day = d.getUTCDay();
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
  const norm = normalizeLegacyArcRank(evaluated.computedHunterRank);
  const cfg = getCharacterEvolutionConfig(slug);
  const arcIdx = TRAINING_ARC_RANKS.indexOf(norm.arcRank);
  const arcName = cfg.arcs[arcIdx >= 0 ? arcIdx : 0]!;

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
    computed_hunter_rank: norm.arcRank,
    notes: parsed.data.notes || null,
  });
  if (error) return { ok: false, error: error.message };

  await supabase.rpc("init_training_arc_for_user", {
    p_character_slug: slug,
    p_arc_key: `${norm.arcRank.toLowerCase()}-arc`,
    p_arc_name: arcName,
    p_hunter_rank: norm.arcRank,
    p_difficulty_tier: evaluated.computedTier,
    p_duration_weeks: norm.arcRank === "E" ? 4 : 6,
    p_objectives: [
      "Complete ≥ 4 weeks & ≥ 8 logged sessions.",
      "Hit ≥ 80% scheduled sessions (health rest excluded) and ≥ 80% target sets.",
      "Pass repeat benchmark check with self-reported good form.",
    ],
    p_recovery_requirements:
      "Minimum 1–2 recovery days/week; zero penalty for valid health rest.",
  });

  revalidatePath("/dashboard/evolution");
  revalidatePath("/dashboard");
  return { ok: true, message: evaluated.summary };
}

export async function saveArcBenchmarkAction(
  raw: unknown,
): Promise<ActionResult> {
  const parsed = benchmarkSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid benchmark values." };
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

  const { error } = await supabase.from("arc_benchmarks").upsert(
    {
      user_id: user.id,
      character_slug: slug,
      hunter_rank: parsed.data.hunterRank,
      check_type: parsed.data.checkType,
      strength_score: parsed.data.strengthScore,
      endurance_score: parsed.data.enduranceScore,
      core_score: parsed.data.coreScore,
      mobility_score: parsed.data.mobilityScore,
      adapted_for_limitations: parsed.data.adaptedForLimitations,
      form_confirmed_self_reported: parsed.data.formConfirmedSelfReported,
      recorded_on: todayDateStr,
      notes: parsed.data.notes || null,
    },
    { onConflict: "user_id,character_slug,hunter_rank,check_type" },
  );
  if (error) return { ok: false, error: error.message };

  revalidatePath("/dashboard/evolution");
  return {
    ok: true,
    message: `Saved ${parsed.data.checkType} benchmark for ${parsed.data.hunterRank}-Rank.`,
  };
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
  return { ok: true, message: "Recovery feedback saved." };
}

export async function runWeeklyEvaluationAction(
  selfReportedGoodForm = false,
): Promise<ActionResult> {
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
      .select("training_days, medical_clearance_required, medical_clearance_confirmed")
      .eq("user_id", user.id)
      .eq("is_current", true)
      .maybeSingle(),
    getActiveCharacterSlug(supabase, user.id),
  ]);

  const { todayDateStr } = getCurrentQuestClock(prefs?.timezone ?? "Asia/Kolkata");
  const weekStart = getMondayStart(todayDateStr);
  const fourteenDaysAgo = new Date(`${todayDateStr}T12:00:00Z`);
  fourteenDaysAgo.setUTCDate(fourteenDaysAgo.getUTCDate() - 14);
  const fourteenStr = fourteenDaysAgo.toISOString().slice(0, 10);

  const [
    { data: arcRows },
    { data: baselineRow },
    { data: logs },
    { data: feedbackRows },
    { data: healthRows },
    { data: recoveryRows },
  ] = await Promise.all([
    supabase
      .from("training_arcs")
      .select("*")
      .eq("user_id", user.id)
      .eq("character_slug", slug)
      .order("started_at", { ascending: false }),
    supabase
      .from("fitness_baselines")
      .select("computed_hunter_rank, computed_tier")
      .eq("user_id", user.id)
      .order("assessed_on", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("workout_logs")
      .select("logged_date, sets_completed, target_sets, difficulty_rating, pain_flag, rpe")
      .eq("user_id", user.id)
      .order("logged_date", { ascending: false }),
    supabase
      .from("session_feedback")
      .select("fatigue_level, soreness_level, difficulty_rating")
      .eq("user_id", user.id)
      .gte("feedback_date", fourteenStr),
    supabase
      .from("health_check_ins")
      .select("severity")
      .eq("user_id", user.id)
      .gte("check_in_date", fourteenStr),
    supabase
      .from("recovery_days")
      .select("recovery_date")
      .eq("user_id", user.id)
      .gte("recovery_date", fourteenStr),
  ]);

  const acceptedArc = (arcRows ?? []).find((a) => a.status === "accepted");
  const normCurrent = normalizeLegacyArcRank(
    acceptedArc?.hunter_rank ?? baselineRow?.computed_hunter_rank ?? "E",
    acceptedArc?.is_mastered,
  );
  const currentRank: TrainingRank = normCurrent.arcRank;

  const { data: benchmarks } = await supabase
    .from("arc_benchmarks")
    .select("*")
    .eq("user_id", user.id)
    .eq("character_slug", slug)
    .eq("hunter_rank", currentRank);

  const bmBaseRow = (benchmarks ?? []).find((b) => b.check_type === "baseline");
  const bmRetestRow = (benchmarks ?? []).find((b) => b.check_type === "retest");

  const arcStartedAt = acceptedArc?.started_at ? new Date(acceptedArc.started_at) : null;
  const nowDate = new Date(`${todayDateStr}T12:00:00Z`);
  const weeksInArc = arcStartedAt
    ? Math.max(0, Math.floor((nowDate.getTime() - arcStartedAt.getTime()) / (7 * 86400_000)))
    : 0;

  const allLogs = logs ?? [];
  const last14Logs = allLogs.filter((l) => l.logged_date >= fourteenStr);
  const distinctArcDays = new Set(allLogs.map((l) => l.logged_date)).size;
  const completed14Days = new Set(last14Logs.map((l) => l.logged_date)).size;
  const latestLogDate = allLogs[0]?.logged_date ?? null;
  const daysInactive = latestLogDate
    ? Math.max(
        0,
        Math.floor(
          (nowDate.getTime() - new Date(`${latestLogDate}T12:00:00Z`).getTime()) /
            86400_000,
        ),
      )
    : 0;

  const scheduledPerWeek =
    Array.isArray(assessment?.training_days) && assessment.training_days.length > 0
      ? assessment.training_days.length
      : 4;
  const approvedHealthRest = (recoveryRows ?? []).length;
  const scheduledExcludingRest = Math.max(
    1,
    scheduledPerWeek * 2 - approvedHealthRest,
  );

  const completedSetsLast2Weeks = last14Logs.reduce(
    (s, l) => s + Number(l.sets_completed ?? 0),
    0,
  );
  const targetSetsLast2Weeks = last14Logs.reduce(
    (s, l) => s + Number(l.target_sets ?? l.sets_completed ?? 0),
    0,
  );

  const effortVals = last14Logs
    .map((l) => (l.rpe !== null ? Number(l.rpe) : Number(l.difficulty_rating ?? 0)))
    .filter((n) => n > 0);
  const averageEffort =
    effortVals.length > 0
      ? Math.round((effortVals.reduce((a, b) => a + b, 0) / effortVals.length) * 10) / 10
      : null;
  const highEffortSessionsCount = last14Logs.filter(
    (l) => Number(l.rpe ?? l.difficulty_rating ?? 0) >= 9,
  ).length;
  const painFlags14 = last14Logs.filter((l) => Boolean(l.pain_flag)).length;
  const severeHealth14 = (healthRows ?? []).filter((h) => h.severity === "severe").length;

  const hasActiveHealthRestriction =
    Boolean(assessment?.medical_clearance_required) &&
    !Boolean(assessment?.medical_clearance_confirmed);

  const result = evaluateStrictArcEvolution({
    characterSlug: slug,
    currentRank,
    isArc5Mastered: normCurrent.isMastered,
    weeksInArc,
    sessionsInArc: distinctArcDays,
    scheduledSessionsExcludingHealthRest: scheduledExcludingRest,
    completedScheduledSessions: completed14Days,
    targetSetsLast2Weeks,
    completedSetsLast2Weeks,
    averageEffort,
    highEffortSessionsCount,
    performanceFalling: false,
    painOrInjuryFlagsLast14Days: painFlags14 + severeHealth14,
    persistentPain: painFlags14 >= 2,
    hasActiveHealthRestriction,
    daysInactive,
    benchmarkBaseline: bmBaseRow
      ? {
          strengthScore: Number(bmBaseRow.strength_score),
          enduranceScore: Number(bmBaseRow.endurance_score),
          coreScore: Number(bmBaseRow.core_score),
          mobilityScore: Number(bmBaseRow.mobility_score),
        }
      : null,
    benchmarkRetest: bmRetestRow
      ? {
          strengthScore: Number(bmRetestRow.strength_score),
          enduranceScore: Number(bmRetestRow.endurance_score),
          coreScore: Number(bmRetestRow.core_score),
          mobilityScore: Number(bmRetestRow.mobility_score),
        }
      : null,
    selfReportedGoodForm:
      selfReportedGoodForm || Boolean(bmRetestRow?.form_confirmed_self_reported),
  });

  const avgFatigue =
    (feedbackRows ?? []).length > 0
      ? Math.round(
          ((feedbackRows ?? []).reduce((s, f) => s + Number(f.fatigue_level), 0) /
            (feedbackRows ?? []).length) *
            10,
        ) / 10
      : null;

  const verdict = result.eligible
    ? "advance"
    : result.difficultyAction === "stop_and_refer_professional"
      ? "recover"
      : result.difficultyAction === "reduce_volume_1_week" ||
          result.difficultyAction === "restart_one_step_lighter"
        ? "deload"
        : "maintain";

  const summaryMessage = result.eligible
    ? result.unlockMessage
    : `${result.recommendedSingleChange} (${result.unmetCriteria.length} unlock criteria unmet.)`;

  const { error: evalErr } = await supabase.rpc("record_weekly_evaluation_rpc", {
    p_week_start_date: weekStart,
    p_week_end_date: todayDateStr,
    p_character_slug: slug,
    p_completion_rate: result.completionRatePercent,
    p_sets_logged: completedSetsLast2Weeks,
    p_workouts_completed: completed14Days,
    p_recovery_days_taken: approvedHealthRest,
    p_avg_rpe: averageEffort,
    p_avg_fatigue: avgFatigue,
    p_strength_score: result.benchmarkImprovedCategories.includes("strength") ? 100 : 50,
    p_endurance_score: result.benchmarkImprovedCategories.includes("endurance") ? 100 : 50,
    p_consistency_score: result.completionRatePercent,
    p_readiness_verdict: verdict,
    p_current_hunter_rank: currentRank,
    p_eligible_hunter_rank: result.nextRank,
    p_summary_message: summaryMessage,
  });

  if (evalErr) return { ok: false, error: evalErr.message };

  if (result.eligible && result.nextArcName) {
    const cfg = getCharacterEvolutionConfig(slug);
    const nextArcRank = result.isMasteryUnlock ? "A" : (result.nextRank as TrainingRank);
    await supabase.rpc("unlock_or_master_training_arc_rpc", {
      p_character_slug: slug,
      p_arc_key: `${nextArcRank.toLowerCase()}-arc`,
      p_arc_name: result.nextArcName,
      p_hunter_rank: nextArcRank,
      p_difficulty_tier:
        nextArcRank === "E"
          ? "foundation"
          : nextArcRank === "D" || nextArcRank === "C"
            ? "developing"
            : nextArcRank === "B"
              ? "challenging"
              : "advanced",
      p_duration_weeks: 4,
      p_objectives: [
        `Complete ${cfg.weightingSummary}.`,
        "Meet ≥ 80% scheduled sessions & target sets at effort ≤ 8/10.",
        "Confirm good form (self-reported) & pass repeat benchmark.",
      ],
      p_recovery_requirements:
        "1–2 recovery days/week; health rest excluded from scheduled targets.",
      p_unlock_evidence: result.evidenceSnapshot,
      p_form_confirmed: selfReportedGoodForm,
      p_is_mastery: result.isMasteryUnlock,
    });
  }

  revalidatePath("/dashboard/evolution");
  revalidatePath("/dashboard");
  return { ok: true, message: summaryMessage };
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

  const { error } = await supabase.rpc("respond_to_training_arc_rpc", {
    p_arc_id: arcId,
    p_decision: decision,
  });
  if (error) return { ok: false, error: error.message };

  revalidatePath("/dashboard/evolution");
  revalidatePath("/dashboard");
  return {
    ok: true,
    message:
      decision === "accept"
        ? "Training Arc accepted! Progress and milestone XP awarded idempotently."
        : "Stayed at your current difficulty. Zero penalty — you can accept anytime.",
  };
}

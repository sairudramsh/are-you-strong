import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCharacterBySlug } from "@/lib/characters";
import { resolveCharacterLibrary } from "@/lib/health/recovery";
import {
  ALL_DASHBOARD_THEMES,
  getCharacterDashboardTheme,
} from "@/lib/themes/character-themes";
import {
  getCharacterEvolutionConfig,
  TRAINING_ARC_RANKS,
  type TrainingRank,
} from "@/lib/evolution/config";
import {
  canSwitchCharacterAtRank,
  composeProgrammeFromPatterns,
  evaluateStrictArcEvolution,
  normalizeLegacyArcRank,
} from "@/lib/evolution/engine";
import {
  TrainingEvolutionView,
  type SavedArcRow,
  type SavedEvaluationRow,
} from "@/components/evolution/TrainingEvolutionView";

export const metadata: Metadata = {
  title: "Training Evolution",
  description:
    "Universal Difficulty Evolution: 5 character Training Arcs (E–A), S-Rank Mastery, strict measured unlock criteria, benchmarks, and weekly evaluations.",
};

export default async function TrainingEvolutionPage({
  searchParams,
}: {
  searchParams: Promise<{ character?: string }>;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/dashboard/evolution");
  }

  const params = await searchParams;

  const [
    { data: profile },
    { data: roleRow },
    { data: assessment },
    { data: activeCharRow },
    { data: baselineRow },
    { data: evalRows },
    { data: allLogs },
    { data: healthRows },
    { data: recoveryRows },
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select("character_library_preference")
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .eq("role", "admin")
      .maybeSingle(),
    supabase
      .from("fitness_assessments")
      .select("*")
      .eq("user_id", user.id)
      .eq("is_current", true)
      .maybeSingle(),
    supabase
      .from("user_characters")
      .select("characters(slug)")
      .eq("user_id", user.id)
      .eq("is_active", true)
      .maybeSingle(),
    supabase
      .from("fitness_baselines")
      .select("*")
      .eq("user_id", user.id)
      .order("assessed_on", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("weekly_evaluations")
      .select("*")
      .eq("user_id", user.id)
      .order("week_start_date", { ascending: false })
      .limit(8),
    supabase
      .from("workout_logs")
      .select("logged_date, sets_completed, target_sets, difficulty_rating, pain_flag, rpe")
      .eq("user_id", user.id)
      .order("logged_date", { ascending: false }),
    supabase
      .from("health_check_ins")
      .select("severity")
      .eq("user_id", user.id)
      .limit(14),
    supabase
      .from("recovery_days")
      .select("recovery_date")
      .eq("user_id", user.id)
      .limit(14),
  ]);

  const joined = Array.isArray(activeCharRow?.characters)
    ? activeCharRow.characters[0]
    : activeCharRow?.characters;
  const activeSlug =
    (joined?.slug ? getCharacterBySlug(joined.slug)?.slug : undefined) ??
    "sung-jin-woo";

  // Gender-locked filtering preserved per owner decision (admins can preview all 14)
  const isAdmin = Boolean(roleRow?.role === "admin");
  const allowedLibrary = isAdmin
    ? "all"
    : resolveCharacterLibrary(
        assessment?.gender,
        profile?.character_library_preference,
      );
  const availableThemes = ALL_DASHBOARD_THEMES.filter((t) =>
    allowedLibrary === "all" ? true : t.gender === allowedLibrary,
  );

  const previewSlug =
    params.character && availableThemes.some((t) => t.slug === params.character)
      ? getCharacterBySlug(params.character)?.slug
      : undefined;
  const characterSlug = previewSlug ?? activeSlug;
  const isPreviewingOther = characterSlug !== activeSlug;
  const evoCfg = getCharacterEvolutionConfig(characterSlug);

  const [{ data: arcRows }, { data: benchmarkRows }] = await Promise.all([
    supabase
      .from("training_arcs")
      .select("*")
      .eq("user_id", user.id)
      .eq("character_slug", characterSlug)
      .order("created_at", { ascending: true }),
    supabase
      .from("arc_benchmarks")
      .select("*")
      .eq("user_id", user.id)
      .eq("character_slug", characterSlug),
  ]);

  const savedArcs: SavedArcRow[] = (arcRows ?? []).map((r) => {
    const norm = normalizeLegacyArcRank(r.hunter_rank, r.is_mastered);
    return {
      id: r.id,
      arc_key: r.arc_key,
      arc_name: r.arc_name,
      hunter_rank: norm.arcRank,
      is_mastered: norm.isMastered,
      difficulty_tier: r.difficulty_tier,
      duration_weeks: Number(r.duration_weeks ?? 4),
      status: r.status as SavedArcRow["status"],
      objectives: Array.isArray(r.objectives) ? (r.objectives as string[]) : [],
      recovery_requirements: r.recovery_requirements ?? null,
      started_at: r.started_at ?? null,
    };
  });

  const acceptedArc = savedArcs.filter((a) => a.status === "accepted").slice(-1)[0];
  const normCurrent = normalizeLegacyArcRank(
    acceptedArc?.hunter_rank ?? baselineRow?.computed_hunter_rank ?? "E",
    acceptedArc?.is_mastered,
  );
  const currentRank: TrainingRank = normCurrent.arcRank;

  const bmBase = (benchmarkRows ?? []).find(
    (b) => b.hunter_rank === currentRank && b.check_type === "baseline",
  );
  const bmRetest = (benchmarkRows ?? []).find(
    (b) => b.hunter_rank === currentRank && b.check_type === "retest",
  );

  // Build live unmet-criteria readout
  const todayStr = new Date().toISOString().slice(0, 10);
  const nowAnchorMs = new Date(`${todayStr}T12:00:00Z`).getTime();
  const fourteenAgo = new Date(nowAnchorMs);
  fourteenAgo.setUTCDate(fourteenAgo.getUTCDate() - 14);
  const fourteenStr = fourteenAgo.toISOString().slice(0, 10);
  const logsArr = allLogs ?? [];
  const last14 = logsArr.filter((l) => l.logged_date >= fourteenStr);
  const arcStartedAt = acceptedArc?.started_at ? new Date(acceptedArc.started_at) : null;
  const weeksInArc = arcStartedAt
    ? Math.max(0, Math.floor((nowAnchorMs - arcStartedAt.getTime()) / (7 * 86400_000)))
    : 0;
  const effortVals = last14
    .map((l) => (l.rpe !== null ? Number(l.rpe) : Number(l.difficulty_rating ?? 0)))
    .filter((n) => n > 0);
  const avgEffort =
    effortVals.length > 0
      ? Math.round((effortVals.reduce((a, b) => a + b, 0) / effortVals.length) * 10) / 10
      : null;

  const liveEval = evaluateStrictArcEvolution({
    characterSlug,
    currentRank,
    isArc5Mastered: normCurrent.isMastered,
    weeksInArc,
    sessionsInArc: new Set(logsArr.map((l) => l.logged_date)).size,
    scheduledSessionsExcludingHealthRest: Math.max(
      1,
      (Array.isArray(assessment?.training_days) ? assessment.training_days.length : 4) * 2 -
        (recoveryRows ?? []).length,
    ),
    completedScheduledSessions: new Set(last14.map((l) => l.logged_date)).size,
    targetSetsLast2Weeks: last14.reduce((s, l) => s + Number(l.target_sets ?? l.sets_completed ?? 0), 0),
    completedSetsLast2Weeks: last14.reduce((s, l) => s + Number(l.sets_completed ?? 0), 0),
    averageEffort: avgEffort,
    highEffortSessionsCount: last14.filter((l) => Number(l.rpe ?? l.difficulty_rating ?? 0) >= 9).length,
    performanceFalling: false,
    painOrInjuryFlagsLast14Days:
      last14.filter((l) => Boolean(l.pain_flag)).length +
      (healthRows ?? []).filter((h) => h.severity === "severe").length,
    persistentPain: false,
    hasActiveHealthRestriction:
      Boolean(assessment?.medical_clearance_required) &&
      !Boolean(assessment?.medical_clearance_confirmed),
    daysInactive: 0,
    benchmarkBaseline: bmBase
      ? {
          strengthScore: Number(bmBase.strength_score),
          enduranceScore: Number(bmBase.endurance_score),
          coreScore: Number(bmBase.core_score),
          mobilityScore: Number(bmBase.mobility_score),
        }
      : null,
    benchmarkRetest: bmRetest
      ? {
          strengthScore: Number(bmRetest.strength_score),
          enduranceScore: Number(bmRetest.endurance_score),
          coreScore: Number(bmRetest.core_score),
          mobilityScore: Number(bmRetest.mobility_score),
        }
      : null,
    selfReportedGoodForm: Boolean(bmRetest?.form_confirmed_self_reported),
  });

  const sharedProgramme = composeProgrammeFromPatterns({
    characterSlug,
    experienceLevel:
      assessment?.experience_level === "intermediate" ||
      assessment?.experience_level === "advanced"
        ? assessment.experience_level
        : "beginner",
    equipmentPrimary:
      Array.isArray(assessment?.equipment) && assessment.equipment.length > 0
        ? assessment.equipment
        : ["none"],
    minutesPerDay: assessment?.minutes_per_day ?? 45,
  });

  const evaluations: SavedEvaluationRow[] = (evalRows ?? []).map((e) => ({
    id: e.id,
    week_start_date: e.week_start_date,
    completion_rate: Number(e.completion_rate ?? 0),
    sets_logged: Number(e.sets_logged ?? 0),
    workouts_completed: Number(e.workouts_completed ?? 0),
    recovery_days_taken: Number(e.recovery_days_taken ?? 0),
    avg_rpe: e.avg_rpe !== null ? Number(e.avg_rpe) : null,
    avg_fatigue: e.avg_fatigue !== null ? Number(e.avg_fatigue) : null,
    readiness_verdict: e.readiness_verdict,
    current_hunter_rank: e.current_hunter_rank,
    eligible_hunter_rank: e.eligible_hunter_rank,
    summary_message: e.summary_message,
  }));

  const fiveArcs = TRAINING_ARC_RANKS.map((rank, idx) => ({
    rank,
    arcKey: `${rank.toLowerCase()}-arc`,
    arcName: evoCfg.arcs[idx]!,
    weighting: evoCfg.weightingSummary,
  }));

  return (
    <TrainingEvolutionView
      theme={getCharacterDashboardTheme(characterSlug)}
      evoConfig={evoCfg}
      availableCharacters={availableThemes.map((t) => ({
        slug: t.slug,
        name: t.name,
        primaryHex: t.primaryHex,
      }))}
      activeCharacterSlug={activeSlug}
      isPreviewingOther={isPreviewingOther}
      fiveArcs={fiveArcs}
      savedArcs={savedArcs}
      currentRank={currentRank}
      effectiveRank={normCurrent.effectiveRank}
      canSwitchCharacter={canSwitchCharacterAtRank(normCurrent.effectiveRank)}
      criteriaList={liveEval.allCriteria}
      recommendedAction={liveEval.recommendedSingleChange}
      hasBaseline={Boolean(baselineRow)}
      latestBaselineSummary={
        baselineRow
          ? `${baselineRow.computed_hunter_rank}-Rank (${baselineRow.computed_tier}) on ${baselineRow.assessed_on}`
          : null
      }
      evaluations={evaluations}
      weightingSummary={sharedProgramme.weightingSummary}
    />
  );
}

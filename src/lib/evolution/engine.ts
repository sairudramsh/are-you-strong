import type { CharacterSlug } from "@/lib/characters";
import {
  EXERCISE_LIBRARY,
  extractContraindicationsSafe,
  type ExerciseDifficulty,
  type ExerciseItem,
} from "./patterns";
import {
  EFFECTIVE_RANK_ORDER,
  getCharacterEvolutionConfig,
  getEffectiveCriteria,
  TRAINING_ARC_RANKS,
  type EffectiveTrainingRank,
  type TrainingRank,
} from "./config";

/**
 * RANK B CHARACTER-SWITCHING REQUIREMENT (explicit owner rule):
 * Once a user selects a character, switching to another character is LOCKED until
 * they reach Training Rank B (or higher: B, A, or S Mastery) with their current character.
 */
export function canSwitchCharacterAtRank(
  currentRank: EffectiveTrainingRank | null | undefined,
): boolean {
  if (!currentRank) return false;
  return currentRank === "B" || currentRank === "A" || currentRank === "S";
}

export interface BenchmarkSnapshot {
  strengthScore: number;
  enduranceScore: number;
  coreScore: number;
  mobilityScore: number;
}

export interface StrictEvolutionEvaluationInput {
  characterSlug: CharacterSlug;
  currentRank: TrainingRank;
  isArc5Mastered?: boolean;
  /** Time spent in current arc (in weeks) */
  weeksInArc: number;
  /** Total logged sessions in current arc */
  sessionsInArc: number;
  /** Scheduled sessions (EXCLUDING approved health rest days!) */
  scheduledSessionsExcludingHealthRest: number;
  completedScheduledSessions: number;
  /** Target sets vs completed sets over the last 2 weeks */
  targetSetsLast2Weeks: number;
  completedSetsLast2Weeks: number;
  /** Average reported effort (1..10) */
  averageEffort: number | null;
  /** Number of sessions in recent window with effort >= 9 */
  highEffortSessionsCount: number;
  /** True when performance is falling week-over-week */
  performanceFalling: boolean;
  /** Pain or injury flags in the LAST 14 DAYS */
  painOrInjuryFlagsLast14Days: number;
  /** True when persistent pain warrants professional referral */
  persistentPain: boolean;
  /** True when user has an active health restriction halting progression */
  hasActiveHealthRestriction: boolean;
  /** Days since last logged workout */
  daysInactive: number;
  /** Starting & repeated benchmark checks for the current arc */
  benchmarkBaseline: BenchmarkSnapshot | null;
  benchmarkRetest: BenchmarkSnapshot | null;
  /** App cannot see technique: explicit user self-report */
  selfReportedGoodForm: boolean;
  /** XP is explicitly ignored for Training Rank unlocks */
  totalXpIgnored?: number;
}

export interface UnmetCriterion {
  key: string;
  label: string;
  met: boolean;
  detail: string;
}

export type DifficultyAction =
  | "advance_next_arc"
  | "master_arc_5"
  | "maintain"
  | "reduce_volume_1_week"
  | "restart_one_step_lighter"
  | "reassess_required"
  | "stop_and_refer_professional";

export interface StrictEvolutionEvaluationResult {
  eligible: boolean;
  isMasteryUnlock: boolean;
  nextRank: EffectiveTrainingRank;
  nextArcName: string | null;
  completionRatePercent: number;
  targetSetsRatePercent: number;
  benchmarkPassed: boolean;
  benchmarkImprovedCategories: string[];
  difficultyAction: DifficultyAction;
  recommendedSingleChange: string;
  suggestedLoadIncreaseMaxPercent: number;
  earnedRankPreserved: EffectiveTrainingRank;
  unmetCriteria: UnmetCriterion[];
  allCriteria: UnmetCriterion[];
  evidenceSnapshot: Record<string, unknown>;
  unlockMessage: string;
}

function compareBenchmarks(
  base: BenchmarkSnapshot | null,
  retest: BenchmarkSnapshot | null,
  rank: TrainingRank,
): { passed: boolean; improved: string[]; detail: string } {
  if (!base || !retest) {
    return {
      passed: false,
      improved: [],
      detail: "Record both baseline and repeat benchmark check for this arc.",
    };
  }
  const pairs: [string, number, number][] = [
    ["strength", base.strengthScore, retest.strengthScore],
    ["endurance", base.enduranceScore, retest.enduranceScore],
    ["core", base.coreScore, retest.coreScore],
    ["mobility", base.mobilityScore, retest.mobilityScore],
  ];
  const improved = pairs.filter(([, b, r]) => r > b).map(([k]) => k);
  const heldOrBetter = pairs.every(([, b, r]) => r >= b);

  // Lower arcs (E, D, C) require improvement; B and A may hold steady
  if (rank === "B" || rank === "A") {
    return {
      passed: heldOrBetter,
      improved,
      detail: heldOrBetter
        ? improved.length > 0
          ? `Passed (improved: ${improved.join(", ")}).`
          : "Passed (held steady at arc standard)."
        : "Repeat benchmark declined below arc baseline.",
    };
  }

  return {
    passed: improved.length > 0 && heldOrBetter,
    improved,
    detail:
      improved.length > 0 && heldOrBetter
        ? `Passed (improved: ${improved.join(", ")}).`
        : "Lower arcs require measurable improvement without regressions.",
  };
}

export function evaluateStrictArcEvolution(
  input: StrictEvolutionEvaluationInput,
): StrictEvolutionEvaluationResult {
  const cfg = getCharacterEvolutionConfig(input.characterSlug);
  const crit = getEffectiveCriteria(cfg);

  const scheduled = Math.max(0, input.scheduledSessionsExcludingHealthRest);
  const completionRatePercent =
    scheduled > 0
      ? Math.min(100, Math.round((input.completedScheduledSessions / scheduled) * 1000) / 10)
      : 0;
  const targetSetsRatePercent =
    input.targetSetsLast2Weeks > 0
      ? Math.min(
          100,
          Math.round((input.completedSetsLast2Weeks / input.targetSetsLast2Weeks) * 1000) / 10,
        )
      : 0;

  const bm = compareBenchmarks(
    input.benchmarkBaseline,
    input.benchmarkRetest,
    input.currentRank,
  );

  const weeksOk = input.weeksInArc >= crit.minWeeksInArc;
  const sessionsOk = input.sessionsInArc >= crit.minSessionsLogged;
  const completionOk = scheduled > 0 && completionRatePercent >= crit.minCompletionRatePercent;
  const targetSetsOk =
    input.targetSetsLast2Weeks > 0 && targetSetsRatePercent >= crit.minTargetSetsRatePercent;
  const effortOk =
    input.averageEffort !== null && input.averageEffort <= crit.maxAverageEffort;
  const painFreeOk = input.painOrInjuryFlagsLast14Days === 0;
  const noRestrictionOk = !input.hasActiveHealthRestriction;
  const formOk = input.selfReportedGoodForm === true;

  const allCriteria: UnmetCriterion[] = [
    {
      key: "weeks_and_sessions",
      label: `≥ ${crit.minWeeksInArc} weeks & ≥ ${crit.minSessionsLogged} sessions in arc`,
      met: weeksOk && sessionsOk,
      detail: `${input.weeksInArc} wks, ${input.sessionsInArc} sessions logged`,
    },
    {
      key: "completion_rate",
      label: `≥ ${crit.minCompletionRatePercent}% scheduled sessions (health rest excluded)`,
      met: completionOk,
      detail: `${completionRatePercent}% (${input.completedScheduledSessions}/${scheduled})`,
    },
    {
      key: "target_sets",
      label: `≥ ${crit.minTargetSetsRatePercent}% target sets met (last 2 weeks)`,
      met: targetSetsOk,
      detail: `${targetSetsRatePercent}% (${input.completedSetsLast2Weeks}/${input.targetSetsLast2Weeks})`,
    },
    {
      key: "average_effort",
      label: `Average effort ≤ ${crit.maxAverageEffort}/10`,
      met: effortOk,
      detail:
        input.averageEffort !== null ? `${input.averageEffort}/10` : "No effort logged yet",
    },
    {
      key: "pain_free",
      label: `No pain or injury flag in last ${crit.minPainFreeDays} days`,
      met: painFreeOk,
      detail: painFreeOk
        ? "Clear"
        : `${input.painOrInjuryFlagsLast14Days} flag(s) in last ${crit.minPainFreeDays} days`,
    },
    {
      key: "benchmark",
      label:
        input.currentRank === "B" || input.currentRank === "A"
          ? "Repeat benchmark passed (may hold steady)"
          : "Repeat benchmark passed (improvement required)",
      met: bm.passed,
      detail: bm.detail,
    },
    {
      key: "health_restriction",
      label: "No active health restriction",
      met: noRestrictionOk,
      detail: noRestrictionOk ? "Clear" : "Active health restriction",
    },
    {
      key: "self_reported_form",
      label: "Self-reported good form confirmed",
      met: formOk,
      detail: formOk ? "Confirmed (self-reported)" : "Confirmation required",
    },
  ];

  const unmetCriteria = allCriteria.filter((c) => !c.met);
  const rankIdx = TRAINING_ARC_RANKS.indexOf(input.currentRank);
  const isArc5 = input.currentRank === "A";
  const currentEarned: EffectiveTrainingRank =
    input.isArc5Mastered && isArc5 ? "S" : input.currentRank;

  // Difficulty adjustments (§4) — earned ranks are NEVER removed!
  let difficultyAction: DifficultyAction = "maintain";
  let recommendedSingleChange = "Keep current load and focus on crisp reps.";
  if (input.persistentPain) {
    difficultyAction = "stop_and_refer_professional";
    recommendedSingleChange =
      "Persistent pain detected. Stop progression and consult a qualified healthcare professional.";
  } else if (input.daysInactive >= 42) {
    difficultyAction = "reassess_required";
    recommendedSingleChange =
      "6+ weeks inactive. Complete a gentle reassessment before ramping training back up.";
  } else if (input.daysInactive >= 14) {
    difficultyAction = "restart_one_step_lighter";
    recommendedSingleChange =
      "14+ days inactive. Restart one step lighter this week (earned rank preserved).";
  } else if (input.highEffortSessionsCount >= 2 || input.performanceFalling) {
    difficultyAction = "reduce_volume_1_week";
    recommendedSingleChange =
      "High effort (≥ 9/10) or falling output detected. Reduce weekly volume for 1 week.";
  } else if (unmetCriteria.length === 0) {
    if (isArc5) {
      difficultyAction = "master_arc_5";
      recommendedSingleChange =
        "Arc 5 Mastery eligible! Celebrate S-Rank Mastery while maintaining sustainable volume.";
    } else {
      difficultyAction = "advance_next_arc";
      recommendedSingleChange =
        "Change one variable only (add 1–2 reps, or +1 set, or ≤ 10% load increase).";
    }
  }

  const eligible =
    difficultyAction === "advance_next_arc" || difficultyAction === "master_arc_5";
  const nextRank: EffectiveTrainingRank = isArc5
    ? eligible
      ? "S"
      : currentEarned
    : eligible && rankIdx < 4
      ? TRAINING_ARC_RANKS[rankIdx + 1]!
      : input.currentRank;
  const nextArcName = isArc5
    ? `${cfg.arcs[4]} (Mastery)`
    : rankIdx < 4
      ? cfg.arcs[rankIdx + 1]!
      : null;

  // Evidence-matched wording (§6): never claim endurance/strength/agility if not measured!
  let unlockMessage = cfg.unlockMessage;
  if (eligible) {
    const gains = bm.improved;
    if (gains.length === 0) {
      unlockMessage = `[${cfg.notificationTag}] You met every consistency, effort, and recovery target while holding your benchmark steady. Next stage unlocked.`;
    } else {
      unlockMessage = `${cfg.unlockMessage} (Measured benchmark improvement: ${gains.join(", ")}.)`;
    }
  }

  return {
    eligible,
    isMasteryUnlock: difficultyAction === "master_arc_5",
    nextRank,
    nextArcName: eligible ? nextArcName : null,
    completionRatePercent,
    targetSetsRatePercent,
    benchmarkPassed: bm.passed,
    benchmarkImprovedCategories: bm.improved,
    difficultyAction,
    recommendedSingleChange,
    suggestedLoadIncreaseMaxPercent: eligible ? 10 : 0,
    earnedRankPreserved: currentEarned,
    unmetCriteria,
    allCriteria,
    evidenceSnapshot: {
      weeksInArc: input.weeksInArc,
      sessionsInArc: input.sessionsInArc,
      completionRatePercent,
      targetSetsRatePercent,
      averageEffort: input.averageEffort,
      painOrInjuryFlagsLast14Days: input.painOrInjuryFlagsLast14Days,
      benchmarkImprovedCategories: bm.improved,
      selfReportedGoodForm: input.selfReportedGoodForm,
      evaluatedAtIso: new Date().toISOString(),
    },
    unlockMessage,
  };
}

/**
 * Character-switching placement (§8):
 * Places user into a new character using last 4 weeks of logs + assessment, capped at C-Rank max.
 * Returning to a previous character restores its stored arc!
 */
export function resolveCharacterSwitchPlacement(params: {
  returningArcRank?: TrainingRank | null;
  last4WeeksSessions: number;
  assessmentExperience: ExerciseDifficulty;
  hasLimitations: boolean;
  daysInactive?: number;
}): {
  rank: TrainingRank;
  restoredExistingArc: boolean;
  workloadStepLighter: boolean;
  reason: string;
} {
  const inactive = (params.daysInactive ?? 0) >= 14;
  if (params.returningArcRank) {
    return {
      rank: params.returningArcRank,
      restoredExistingArc: true,
      workloadStepLighter: inactive || params.hasLimitations,
      reason: inactive
        ? `Restored your ${params.returningArcRank}-Rank arc one step lighter after 14+ days away.`
        : `Restored your previous ${params.returningArcRank}-Rank arc with workload matched to current ability.`,
    };
  }

  if (params.hasLimitations || params.assessmentExperience === "beginner" || params.last4WeeksSessions < 4) {
    return {
      rank: "E",
      restoredExistingArc: false,
      workloadStepLighter: inactive,
      reason: "Started safely at E-Rank Foundation based on recent logs and limitations.",
    };
  }

  // Cap strictly at C-Rank on entry to a new character
  const computed: TrainingRank =
    params.assessmentExperience === "advanced" && params.last4WeeksSessions >= 10
      ? "C"
      : "D";

  return {
    rank: computed,
    restoredExistingArc: false,
    workloadStepLighter: inactive,
    reason: `Placed at ${computed}-Rank from your last 4 weeks (${params.last4WeeksSessions} sessions) — capped at C-Rank max.`,
  };
}

/**
 * Maps legacy Sung Jin-Woo 'S' arc rows safely to Mastery of Arc 5 ('A').
 */
export function normalizeLegacyArcRank(
  hunterRank: string,
  isMastered?: boolean,
): { arcRank: TrainingRank; isMastered: boolean; effectiveRank: EffectiveTrainingRank } {
  if (hunterRank === "S") {
    return { arcRank: "A", isMastered: true, effectiveRank: "S" };
  }
  const safeRank = (TRAINING_ARC_RANKS as readonly string[]).includes(hunterRank)
    ? (hunterRank as TrainingRank)
    : "E";
  const mastered = safeRank === "A" && Boolean(isMastered);
  return {
    arcRank: safeRank,
    isMastered: mastered,
    effectiveRank: mastered ? "S" : safeRank,
  };
}

// =========================================================================
// SHARED MOVEMENT-PATTERN PROGRAMME COMPOSER (§5)
// =========================================================================

export interface SharedProgrammeInput {
  characterSlug: CharacterSlug;
  experienceLevel: ExerciseDifficulty;
  equipmentPrimary: string[];
  minutesPerDay: number;
  limitationsText?: string;
}

export interface ComposedDay {
  dayOfWeek: number;
  focus: string;
  isRestDay: boolean;
  exercises: {
    exercise: ExerciseItem;
    sets: number;
    repsOrDuration: string;
    restSeconds: number;
  }[];
}

export interface ComposedProgramme {
  characterSlug: CharacterSlug;
  weightingSummary: string;
  signature: string;
  days: ComposedDay[];
}

export function composeProgrammeFromPatterns(
  input: SharedProgrammeInput,
): ComposedProgramme {
  const cfg = getCharacterEvolutionConfig(input.characterSlug);
  const blockedTags = extractContraindicationsSafe(input.limitationsText ?? "");
  const hasGym = input.equipmentPrimary.includes("gym");
  const hasHome = input.equipmentPrimary.includes("home_equipment");
  const maxSlots = input.minutesPerDay <= 25 ? 2 : input.minutesPerDay <= 40 ? 3 : 4;
  const rankCap =
    input.experienceLevel === "beginner"
      ? 1
      : input.experienceLevel === "intermediate"
        ? 2
        : 3;

  const diffNum = (d: ExerciseDifficulty) =>
    d === "beginner" ? 1 : d === "intermediate" ? 2 : 3;

  const eligiblePool = EXERCISE_LIBRARY.filter((ex) => {
    if (diffNum(ex.difficulty) > rankCap) return false;
    // Explosive work requires suitable base + no high-impact / joint limitations (§5)
    if (
      ex.movementPattern === "power" &&
      cfg.requiresBaseForExplosive &&
      (input.experienceLevel === "beginner" ||
        blockedTags.has("high_impact") ||
        blockedTags.has("knee") ||
        blockedTags.has("ankle"))
    ) {
      return false;
    }
    if (ex.contraindicationTags.some((tag) => blockedTags.has(tag))) return false;
    if (hasGym) return true;
    if (hasHome) {
      return ex.equipmentRequired.every((e) => e !== "barbell_plates" && e !== "gym");
    }
    return ex.equipmentRequired.every((e) => e === "none" || e === "yoga_mat");
  });

  const days: ComposedDay[] = cfg.weeklySplit.map((slot) => {
    if (slot.isRestDay) {
      return {
        dayOfWeek: slot.dayOfWeek,
        focus: slot.focus,
        isRestDay: true,
        exercises: [],
      };
    }

    const picked: ComposedDay["exercises"] = [];
    const usedSlugs = new Set<string>();
    for (const pattern of slot.primaryPatterns) {
      if (picked.length >= maxSlots) break;
      const candidates = eligiblePool
        .filter((e) => e.movementPattern === pattern && !usedSlugs.has(e.slug))
        .sort((a, b) => {
          const wa = cfg.patternWeights[a.movementPattern] ?? 1;
          const wb = cfg.patternWeights[b.movementPattern] ?? 1;
          return wb - wa;
        });
      const chosen = candidates[0];
      if (chosen) {
        usedSlugs.add(chosen.slug);
        picked.push({
          exercise: chosen,
          sets: input.experienceLevel === "beginner" ? 2 : 3,
          repsOrDuration:
            chosen.category === "cardio" || chosen.category === "mobility"
              ? "2–5 min"
              : "8–12 reps",
          restSeconds: input.experienceLevel === "beginner" ? 75 : 60,
        });
      }
    }

    // Backfill gently with safe general items if filtering left a training day empty
    if (picked.length === 0) {
      const safe = eligiblePool.find((e) => e.category === "mobility" || e.category === "recovery");
      if (safe) {
        picked.push({
          exercise: safe,
          sets: 2,
          repsOrDuration: "5 min easy",
          restSeconds: 30,
        });
      }
    }

    return {
      dayOfWeek: slot.dayOfWeek,
      focus: slot.focus,
      isRestDay: false,
      exercises: picked,
    };
  });

  const signature = days
    .map(
      (d) =>
        `${d.dayOfWeek}:${d.isRestDay ? "R" : d.exercises.map((e) => e.exercise.slug).join(",")}`,
    )
    .join("|");

  return {
    characterSlug: cfg.id,
    weightingSummary: cfg.weightingSummary,
    signature,
    days,
  };
}

export { EFFECTIVE_RANK_ORDER };

import type { CharacterSlug } from "@/lib/characters";
import {
  generateWorkoutPlan,
  type GeneratedWorkoutPlan,
  type PlanPhaseNumber,
} from "./engine";
import type { ExerciseDifficulty } from "./exercises";

export type HunterRank = "E" | "D" | "C" | "B" | "A" | "S";
export type DifficultyTier =
  | "foundation"
  | "developing"
  | "challenging"
  | "advanced";
export type SessionDifficultyFeedback =
  | "very_easy"
  | "easy"
  | "moderate"
  | "challenging"
  | "very_challenging"
  | "unable_to_complete";
export type ReadinessVerdict = "advance" | "maintain" | "deload" | "recover";

export const HUNTER_RANK_ORDER: readonly HunterRank[] = [
  "E",
  "D",
  "C",
  "B",
  "A",
  "S",
];

export const HUNTER_RANK_STAGES: Record<
  HunterRank,
  {
    rank: HunterRank;
    stageLabel: string;
    tier: DifficultyTier;
    phaseNumber: PlanPhaseNumber;
    targetRpe: string;
    description: string;
    minWeeksRecommended: number;
  }
> = {
  E: {
    rank: "E",
    stageLabel: "Awakening",
    tier: "foundation",
    phaseNumber: 1,
    targetRpe: "RPE 6–7 (3–4 RIR)",
    description:
      "Foundation exercises, technique mastery, basic strength, and consistent weekly habits.",
    minWeeksRecommended: 2,
  },
  D: {
    rank: "D",
    stageLabel: "Development",
    tier: "developing",
    phaseNumber: 2,
    targetRpe: "RPE 6.5–7.5 (2–3 RIR)",
    description:
      "Progressive resistance training, improved endurance targets, and structured weekly rhythm.",
    minWeeksRecommended: 4,
  },
  C: {
    rank: "C",
    stageLabel: "Advanced Hunter",
    tier: "developing",
    phaseNumber: 2,
    targetRpe: "RPE 7–8 (2 RIR)",
    description:
      "Increased training complexity, more demanding variations, and stronger aerobic conditioning.",
    minWeeksRecommended: 6,
  },
  B: {
    rank: "B",
    stageLabel: "Elite Hunter",
    tier: "challenging",
    phaseNumber: 3,
    targetRpe: "RPE 7–8 (2 RIR)",
    description:
      "Advanced resistance blocks, structured conditioning intervals, and measurable targets.",
    minWeeksRecommended: 8,
  },
  A: {
    rank: "A",
    stageLabel: "Master Hunter",
    tier: "challenging",
    phaseNumber: 3,
    targetRpe: "RPE 7.5–8.5 (1–2 RIR)",
    description:
      "High-level athletic development, strength and endurance benchmarks, and recovery discipline.",
    minWeeksRecommended: 10,
  },
  S: {
    rank: "S",
    stageLabel: "Shadow Elite",
    tier: "advanced",
    phaseNumber: 4,
    targetRpe: "RPE 7–8.5 (periodized)",
    description:
      "Individualized long-term programming balancing peak performance, sustainability, and deloads.",
    minWeeksRecommended: 12,
  },
};

export interface CharacterArcDefinition {
  rank: HunterRank;
  arcKey: string;
  arcName: string;
  durationWeeks: number;
  objectives: string[];
  recoveryRequirement: string;
}

const ARC_NAMES_BY_CHARACTER: Record<CharacterSlug, readonly [string, string, string, string, string, string]> = {
  "sung-jin-woo": [
    "Awakening Arc",
    "Shadow Soldier Arc",
    "Shadow Conditioning Arc",
    "Shadow Monarch Arc",
    "Monarch Evolution Arc",
    "Shadow Sovereign Arc",
  ],
  "baki-hanma": [
    "Foundation Fighter Arc",
    "Combat Strength Arc",
    "Beast Conditioning Arc",
    "Ultimate Warrior Arc",
    "Unbreakable Fighter Arc",
    "Apex Combat Elite",
  ],
  "toji-fushiguro": [
    "Predator Awakening",
    "Functional Strength Arc",
    "Hunter Conditioning Arc",
    "Physical Dominance Arc",
    "Elite Predator Arc",
    "Peak Physical Mastery",
  ],
  saitama: [
    "Hero Foundation Arc",
    "Consistency Arc",
    "Endurance Development",
    "Limit Breaker Arc",
    "Heroic Conditioning Arc",
    "Unbreakable Routine",
  ],
  "roronoa-zoro": [
    "Warrior Foundation",
    "Sword Warrior Conditioning",
    "Strength Mastery",
    "Endurance Training Arc",
    "Master Swordsman Arc",
    "Unwavering Steel",
  ],
  "izuku-midoriya": [
    "Hero Foundation",
    "Power Development",
    "Full Body Evolution",
    "Explosive Conditioning",
    "Hero Mastery Arc",
    "Full Potential Arc",
  ],
  "mikasa-ackerman": [
    "Soldier Foundation",
    "Tactical Strength",
    "Endurance Development",
    "Elite Soldier Arc",
    "Advanced Conditioning",
    "Vanguard Resolve",
  ],
  "maki-zenin": [
    "Warrior Awakening",
    "Functional Strength",
    "Explosive Power",
    "Combat Conditioning",
    "Physical Mastery",
    "Zero-Limit Elite",
  ],
  "nobara-kugisaki": [
    "Foundation Arc",
    "Balanced Strength",
    "Coordination Development",
    "Conditioning Mastery",
    "Resolute Evolution",
    "Own-Terms Mastery",
  ],
  "erza-scarlet": [
    "Knight Foundation",
    "Warrior Strength",
    "Armour Conditioning",
    "Advanced Strength",
    "Legendary Knight Arc",
    "Scarlet Sovereign",
  ],
  "android-18": [
    "System Initialization",
    "Precision Strength",
    "Performance Optimization",
    "Advanced Conditioning",
    "Perfect Control Arc",
    "Optimal Precision",
  ],
  "yor-forger": [
    "Assassin Foundation",
    "Agility Development",
    "Functional Power",
    "Elite Conditioning",
    "Silent Predator Arc",
    "Composed Mastery",
  ],
  tsunade: [
    "Strength Awakening",
    "Progressive Resistance",
    "Power Development",
    "Advanced Strength",
    "Legendary Strength Arc",
    "Grand Master Resilience",
  ],
  "rukia-kuchiki": [
    "Ice Foundation",
    "Mobility Development",
    "Endurance Evolution",
    "Advanced Conditioning",
    "Ice Warrior Mastery",
    "Frost Discipline Elite",
  ],
};

export interface CharacterNotificationProfile {
  tag: string;
  unlockHeadline: string;
  unlockSubline: string;
  dailyQuestPrefix: string;
}

export const CHARACTER_NOTIFICATION_PROFILES: Record<
  CharacterSlug,
  CharacterNotificationProfile
> = {
  "sung-jin-woo": {
    tag: "SYSTEM NOTIFICATION",
    unlockHeadline: "YOUR PHYSICAL CAPABILITIES HAVE IMPROVED.",
    unlockSubline: "THE NEXT SHADOW TRAINING ARC IS UNLOCKED.",
    dailyQuestPrefix: "Shadow Quest",
  },
  "baki-hanma": {
    tag: "COMBAT SYSTEM",
    unlockHeadline: "YOUR COMBAT STRENGTH HAS EVOLVED.",
    unlockSubline: "THE NEXT FIGHTER CHALLENGE IS READY.",
    dailyQuestPrefix: "Combat Mission",
  },
  "toji-fushiguro": {
    tag: "PREDATOR PROTOCOL",
    unlockHeadline: "YOUR PHYSICAL PERFORMANCE HAS IMPROVED.",
    unlockSubline: "NEW PREDATOR TRAINING UNLOCKED.",
    dailyQuestPrefix: "Predator Hunt",
  },
  saitama: {
    tag: "LIMIT BREAKER LOG",
    unlockHeadline: "CONSISTENCY DETECTED.",
    unlockSubline: "YOUR NEXT LIMIT BREAKER CHALLENGE IS AVAILABLE.",
    dailyQuestPrefix: "Hero Routine",
  },
  "roronoa-zoro": {
    tag: "WARRIOR DISCIPLINE",
    unlockHeadline: "YOUR ENDURANCE HAS IMPROVED.",
    unlockSubline: "THE NEXT WARRIOR TRAINING ARC IS READY.",
    dailyQuestPrefix: "Blade Trial",
  },
  "izuku-midoriya": {
    tag: "HERO TELEMETRY",
    unlockHeadline: "YOUR TRAINING DATA SHOWS IMPROVEMENT.",
    unlockSubline: "NEW HERO EVOLUTION STAGE UNLOCKED.",
    dailyQuestPrefix: "Hero Drill",
  },
  "mikasa-ackerman": {
    tag: "SCOUT DISPATCH",
    unlockHeadline: "YOUR PERFORMANCE HAS REACHED A NEW LEVEL.",
    unlockSubline: "THE ELITE SOLDIER CHALLENGE IS AVAILABLE.",
    dailyQuestPrefix: "Soldier Mission",
  },
  "maki-zenin": {
    tag: "WARRIOR ASSESSMENT",
    unlockHeadline: "STRENGTH DEVELOPMENT CONFIRMED.",
    unlockSubline: "NEW WARRIOR TRAINING UNLOCKED.",
    dailyQuestPrefix: "Warrior Trial",
  },
  "nobara-kugisaki": {
    tag: "RESOLUTE SYSTEM",
    unlockHeadline: "YOUR CONSISTENCY HAS IMPROVED.",
    unlockSubline: "THE NEXT RESOLUTE CHALLENGE IS READY.",
    dailyQuestPrefix: "Resolute Mission",
  },
  "erza-scarlet": {
    tag: "KNIGHT COMMAND",
    unlockHeadline: "YOUR STRENGTH HAS EVOLVED.",
    unlockSubline: "THE NEXT KNIGHT TRAINING ARC IS AVAILABLE.",
    dailyQuestPrefix: "Knight Quest",
  },
  "android-18": {
    tag: "SYSTEM DIAGNOSTIC",
    unlockHeadline: "PERFORMANCE OPTIMIZATION COMPLETE.",
    unlockSubline: "NEW CONDITIONING STAGE UNLOCKED.",
    dailyQuestPrefix: "Precision Protocol",
  },
  "yor-forger": {
    tag: "SHADOW PROTOCOL",
    unlockHeadline: "AGILITY DEVELOPMENT CONFIRMED.",
    unlockSubline: "NEW ASSASSIN CONDITIONING IS AVAILABLE.",
    dailyQuestPrefix: "Agility Mission",
  },
  tsunade: {
    tag: "STRENGTH ARCHIVE",
    unlockHeadline: "STRENGTH MILESTONE ACHIEVED.",
    unlockSubline: "THE NEXT LEGENDARY TRAINING ARC IS READY.",
    dailyQuestPrefix: "Legendary Session",
  },
  "rukia-kuchiki": {
    tag: "FROST SYSTEM",
    unlockHeadline: "ENDURANCE DEVELOPMENT CONFIRMED.",
    unlockSubline: "THE NEXT ICE WARRIOR CHALLENGE IS AVAILABLE.",
    dailyQuestPrefix: "Ice Warrior Trial",
  },
};

export function getCharacterNotificationProfile(
  slug: CharacterSlug,
): CharacterNotificationProfile {
  return (
    CHARACTER_NOTIFICATION_PROFILES[slug] ??
    CHARACTER_NOTIFICATION_PROFILES["sung-jin-woo"]
  );
}

/**
 * Character-switching safety rule:
 * Switching away from an S-Rank character must NEVER auto-grant S-Rank on a new character.
 * Entry rank is computed from the user's actual latest verified baseline (capped safely at C).
 */
export function computeInitialRankForCharacterSwitch(params: {
  latestBaselineRank?: HunterRank | null;
  latestBaselineTier?: DifficultyTier | null;
  hasLimitations?: boolean;
}): { rank: HunterRank; tier: DifficultyTier } {
  if (params.hasLimitations || !params.latestBaselineRank) {
    return { rank: "E", tier: "foundation" };
  }
  const idx = HUNTER_RANK_ORDER.indexOf(params.latestBaselineRank);
  // Safe cap: max C-Rank on entry to a newly selected character
  const safeRank: HunterRank = idx >= 2 ? "C" : idx === 1 ? "D" : "E";
  return {
    rank: safeRank,
    tier:
      safeRank === "E"
        ? "foundation"
        : params.latestBaselineTier === "developing"
          ? "developing"
          : "foundation",
  };
}

export function getTrainingArcsForCharacter(
  slug: CharacterSlug,
): CharacterArcDefinition[] {
  const names = ARC_NAMES_BY_CHARACTER[slug] ?? ARC_NAMES_BY_CHARACTER["sung-jin-woo"];
  return HUNTER_RANK_ORDER.map((rank, index) => {
    const stage = HUNTER_RANK_STAGES[rank];
    return {
      rank,
      arcKey: `${rank.toLowerCase()}-arc`,
      arcName: names[index] ?? `${stage.stageLabel} Arc`,
      durationWeeks: index === 0 ? 3 : index <= 2 ? 4 : 6,
      objectives: [
        `Complete planned sessions at ${stage.targetRpe}.`,
        index === 0
          ? "Prioritize clean technique and 75%+ weekly consistency."
          : "Progress reps first within target range before modest load increases.",
        "Honor all scheduled recovery and health-adjusted days without guilt.",
      ],
      recoveryRequirement:
        index >= 3
          ? "Minimum 2 recovery/mobility days per week + Week-4 lighter deload."
          : "Minimum 1–2 rest days per week and check-in before heavy sessions.",
    };
  });
}

// =========================================================================
// 1. NON-MAXIMAL INITIAL FITNESS BASELINE EVALUATOR
// =========================================================================

export interface FitnessBaselineInput {
  pushScore: number; // 1..5 (no max effort / failure required)
  pullScore: number; // 1..5
  lowerBodyScore: number; // 1..5
  coreScore: number; // 1..5
  cardioScore: number; // 1..5
  mobilityScore: number; // 1..5
  experienceLevel: ExerciseDifficulty;
  hasLimitations?: boolean;
}

export interface FitnessBaselineResult {
  averageScore: number;
  computedTier: DifficultyTier;
  computedHunterRank: HunterRank;
  targetRpe: string;
  weakestCategory: string;
  summary: string;
}

export function evaluateFitnessBaseline(
  input: FitnessBaselineInput,
): FitnessBaselineResult {
  const scores: [string, number][] = [
    ["Push strength", input.pushScore],
    ["Pull strength", input.pullScore],
    ["Lower-body strength", input.lowerBodyScore],
    ["Core endurance", input.coreScore],
    ["Cardiovascular endurance", input.cardioScore],
    ["Mobility", input.mobilityScore],
  ];
  const avg = scores.reduce((s, [, v]) => s + v, 0) / scores.length;
  const weakest = scores.reduce((min, cur) => (cur[1] < min[1] ? cur : min), scores[0]!);

  let tier: DifficultyTier = "foundation";
  let rank: HunterRank = "E";

  if (input.hasLimitations || input.experienceLevel === "beginner" || avg < 2.5) {
    tier = "foundation";
    rank = "E";
  } else if (avg < 3.6 || input.experienceLevel === "intermediate") {
    tier = avg >= 3.2 ? "developing" : "foundation";
    rank = avg >= 3.2 ? "D" : "E";
  } else {
    // Cap baseline entry safely at C-Rank so B/A/S must be earned via real logged consistency
    tier = "developing";
    rank = "C";
  }

  const stage = HUNTER_RANK_STAGES[rank];
  return {
    averageScore: Math.round(avg * 10) / 10,
    computedTier: tier,
    computedHunterRank: rank,
    targetRpe: stage.targetRpe,
    weakestCategory: weakest[0],
    summary: input.hasLimitations
      ? `Starting safely at ${rank}-Rank (${stage.stageLabel}) with mobility/limitation adaptations. Focus area: ${weakest[0]}.`
      : `Baseline places you at ${rank}-Rank (${stage.stageLabel}) · ${stage.targetRpe}. Top priority to build first: ${weakest[0]}.`,
  };
}

// =========================================================================
// 2. WEEKLY PERFORMANCE & DIFFICULTY EVOLUTION EVALUATOR (NEVER XP-ONLY!)
// =========================================================================

export interface WeeklyEvaluationInput {
  characterSlug: CharacterSlug;
  currentRank: HunterRank;
  currentTier: DifficultyTier;
  scheduledWorkouts: number;
  workoutsCompleted: number;
  setsLogged: number;
  recoveryDaysTaken: number;
  avgRpe: number | null; // 1..10
  avgFatigue: number | null; // 1..5 (5 = exhausted)
  avgSoreness: number | null; // 1..5 (5 = very sore)
  painFlagsCount: number;
  hasSevereHealthSymptom: boolean;
  healthRecoveryRequested: boolean;
  recentFeedback: SessionDifficultyFeedback | null;
  strengthImproved: boolean;
  enduranceImproved: boolean;
  previousCompletionRate: number | null;
  /** XP is intentionally ignored for rank advancement checks. */
  totalXpIgnored?: number;
}

export interface SystemNotificationBanner {
  tag: string;
  headline: string;
  lines: string[];
  tone: "info" | "unlock" | "warning" | "recovery";
}

export interface WeeklyEvaluationResult {
  completionRate: number;
  strengthScore: number;
  enduranceScore: number;
  consistencyScore: number;
  readinessVerdict: ReadinessVerdict;
  eligibleHunterRank: HunterRank;
  recommendedTier: DifficultyTier;
  volumeAdjustmentFactor: number; // 0.75 deload, 1.0 maintain/recover, 1.08 gradual safe bump
  rankUpgradeAvailable: boolean;
  nextArc: CharacterArcDefinition | null;
  summaryMessage: string;
  criteriaChecklist: { label: string; met: boolean }[];
  notification: SystemNotificationBanner;
}

export function evaluateWeeklyEvolution(
  input: WeeklyEvaluationInput,
): WeeklyEvaluationResult {
  const scheduled = Math.max(1, input.scheduledWorkouts);
  const completionRate = Math.min(
    100,
    Math.round((input.workoutsCompleted / scheduled) * 1000) / 10,
  );
  const consistencyScore = Math.min(100, Math.round(completionRate));
  const strengthScore = Math.min(
    100,
    Math.round(
      Math.min(60, input.setsLogged * 2.5) + (input.strengthImproved ? 35 : 15),
    ),
  );
  const enduranceScore = Math.min(
    100,
    Math.round(
      Math.min(55, input.workoutsCompleted * 12) +
        (input.enduranceImproved ? 40 : 15),
    ),
  );

  const curIdx = HUNTER_RANK_ORDER.indexOf(input.currentRank);
  const nextRank =
    curIdx >= 0 && curIdx < HUNTER_RANK_ORDER.length - 1
      ? HUNTER_RANK_ORDER[curIdx + 1]!
      : input.currentRank;

  const arcs = getTrainingArcsForCharacter(input.characterSlug);
  const nextArcDef =
    nextRank !== input.currentRank
      ? arcs.find((a) => a.rank === nextRank) ?? null
      : null;

  const noPain = input.painFlagsCount === 0 && !input.hasSevereHealthSymptom;
  const goodRecovery =
    !input.healthRecoveryRequested &&
    (input.avgFatigue === null || input.avgFatigue <= 3.3) &&
    (input.avgSoreness === null || input.avgSoreness <= 3.6);
  const consistentEnough = completionRate >= 75 && input.workoutsCompleted >= 2;
  const effortManageable =
    input.avgRpe === null
      ? input.recentFeedback !== "very_challenging" &&
        input.recentFeedback !== "unable_to_complete"
      : input.avgRpe <= 8.2;
  const performanceReady =
    input.strengthImproved ||
    input.enduranceImproved ||
    input.recentFeedback === "very_easy" ||
    input.recentFeedback === "easy" ||
    (input.recentFeedback === "moderate" && consistentEnough);

  const criteriaChecklist = [
    { label: "Zero pain flags & no severe symptoms", met: noPain },
    { label: "Adequate recovery (fatigue ≤ 3.3/5)", met: goodRecovery },
    { label: "Consistency ≥ 75% (min 2 workouts)", met: consistentEnough },
    { label: "Manageable effort (RPE ≤ 8.2)", met: effortManageable },
    {
      label: "Measurable improvement or comfortable mastery",
      met: performanceReady,
    },
  ];

  // SAFETY HALT: pain or severe symptoms always prioritize recovery
  if (!noPain) {
    return {
      completionRate,
      strengthScore,
      enduranceScore,
      consistencyScore,
      readinessVerdict: "recover",
      eligibleHunterRank: input.currentRank,
      recommendedTier: input.currentTier,
      volumeAdjustmentFactor: 0.7,
      rankUpgradeAvailable: false,
      nextArc: null,
      summaryMessage:
        "Pain flag or severe symptom recorded. Progression is paused — prioritize recovery and seek medical advice if symptoms persist.",
      criteriaChecklist,
      notification: {
        tag: "RECOVERY WARNING",
        headline: "Today's mission has been adjusted for safety.",
        lines: [
          "Pain or severe symptoms were reported during this training window.",
          "Difficulty increases are paused with zero penalty or streak loss.",
        ],
        tone: "recovery",
      },
    };
  }

  // HEALTH-RELATED RECOVERY REQUEST: zero penalty, gentle option, no forced progression
  if (input.healthRecoveryRequested) {
    return {
      completionRate,
      strengthScore,
      enduranceScore,
      consistencyScore,
      readinessVerdict: "recover",
      eligibleHunterRank: input.currentRank,
      recommendedTier: input.currentTier,
      volumeAdjustmentFactor: 0.75,
      rankUpgradeAvailable: false,
      nextArc: null,
      summaryMessage:
        "Health-related recovery adjustment honored. Current rank preserved with zero XP penalty — resume normally whenever you feel ready.",
      criteriaChecklist,
      notification: {
        tag: "RECOVERY ACTIVE",
        headline: "Your recovery is respected.",
        lines: [
          "Training difficulty will not increase during a health-adjusted week.",
          "No XP penalty and no streak loss applied.",
        ],
        tone: "recovery",
      },
    };
  }

  // EXCESSIVE FATIGUE / SORENESS / UNABLE TO COMPLETE -> DELOAD
  if (
    (input.avgFatigue !== null && input.avgFatigue >= 4) ||
    (input.avgSoreness !== null && input.avgSoreness >= 4.2) ||
    input.recentFeedback === "unable_to_complete"
  ) {
    return {
      completionRate,
      strengthScore,
      enduranceScore,
      consistencyScore,
      readinessVerdict: "deload",
      eligibleHunterRank: input.currentRank,
      recommendedTier: input.currentTier,
      volumeAdjustmentFactor: 0.75,
      rankUpgradeAvailable: false,
      nextArc: null,
      summaryMessage:
        "Fatigue is elevated. We recommend a lighter deload week (~25% lower volume) so you bounce back stronger.",
      criteriaChecklist,
      notification: {
        tag: "RECOVERY WARNING",
        headline: "Fatigue detected — deload recommended.",
        lines: [
          "Volume trimmed safely by ~25% while keeping movement crisp.",
          "No punishment workouts — recovery builds long-term strength.",
        ],
        tone: "warning",
      },
    };
  }

  // QUALIFIED FOR NEXT RANK (single-step advance, user must confirm — NEVER forced!)
  if (
    noPain &&
    goodRecovery &&
    consistentEnough &&
    effortManageable &&
    performanceReady &&
    nextRank !== input.currentRank
  ) {
    const charNotif = getCharacterNotificationProfile(input.characterSlug);
    return {
      completionRate,
      strengthScore,
      enduranceScore,
      consistencyScore,
      readinessVerdict: "advance",
      eligibleHunterRank: nextRank,
      recommendedTier: HUNTER_RANK_STAGES[nextRank].tier,
      volumeAdjustmentFactor: 1.08,
      rankUpgradeAvailable: true,
      nextArc: nextArcDef,
      summaryMessage: `${charNotif.unlockHeadline} ${completionRate}% consistency with strong recovery. Eligible for ${nextRank}-Rank (${nextArcDef?.arcName ?? HUNTER_RANK_STAGES[nextRank].stageLabel}).`,
      criteriaChecklist,
      notification: {
        tag: charNotif.tag,
        headline: charNotif.unlockHeadline,
        lines: [
          charNotif.unlockSubline,
          `Eligible for ${nextRank}-Rank: ${nextArcDef?.arcName ?? HUNTER_RANK_STAGES[nextRank].stageLabel}. Review before accepting.`,
        ],
        tone: "unlock",
      },
    };
  }

  // DEFAULT: PLATEAU / MISSED WORKOUTS -> MAINTAIN SAFELY (never double next workout!)
  const missedSeveral = completionRate < 50;
  return {
    completionRate,
    strengthScore,
    enduranceScore,
    consistencyScore,
    readinessVerdict: "maintain",
    eligibleHunterRank: input.currentRank,
    recommendedTier: input.currentTier,
    volumeAdjustmentFactor: 1.0,
    rankUpgradeAvailable: false,
    nextArc: null,
    summaryMessage: missedSeveral
      ? "Several sessions were missed this week. Your schedule is reset cleanly at the current level — missed workouts are never doubled."
      : "Maintain current difficulty while building steady reps and recovery before advancing.",
    criteriaChecklist,
    notification: {
      tag: "DAILY QUEST UPDATED",
      headline: missedSeveral
        ? "Schedule realigned cleanly."
        : "Solid work — hold the line.",
      lines: missedSeveral
        ? [
            "Next week resumes at normal manageable volume (no double workouts).",
            "Consistency unlocks the next Training Arc.",
          ]
        : [
            "Complete clean reps within target RPE before raising resistance.",
            "Keep logging workouts and check-ins to qualify for advancement.",
          ],
      tone: "info",
    },
  };
}

// =========================================================================
// 3. DAILY SHADOW QUEST LABELING & SAFE VOLUME ADAPTATION
// =========================================================================

const SHADOW_QUEST_TITLES: Record<number, { title: string; subtitle: string }> = {
  1: {
    title: "Shadow Strength Quest",
    subtitle: "Upper-body & compound foundation",
  },
  2: {
    title: "Endurance Hunter Quest",
    subtitle: "Aerobic base, conditioning & mobility",
  },
  3: {
    title: "Recovery & Rebuild Quest",
    subtitle: "Focused pull/mobility balance",
  },
  4: {
    title: "Power Development Quest",
    subtitle: "Lower-body strength & core control",
  },
  5: {
    title: "Shadow Conditioning Quest",
    subtitle: "Full-body resistance & carry",
  },
  6: {
    title: "Hunter Challenge",
    subtitle: "Capability-matched endurance & skill test",
  },
  7: {
    title: "Protected Recovery Day",
    subtitle: "Rest or gentle mobility — zero penalty",
  },
};

export interface AdaptiveDailyQuestInput {
  characterSlug: CharacterSlug;
  dayOfWeek: number; // 1..7
  experienceLevel: ExerciseDifficulty;
  currentRank: HunterRank;
  equipmentPrimary: string[];
  homeEquipmentDetails?: string[];
  minutesPerDay: number;
  trainingDays: number[];
  injuriesAndLimitationsText?: string;
  excludedExercises?: string[];
  medicalClearanceRequired?: boolean;
  medicalClearanceConfirmed?: boolean;
  bodyTendency?: "hard_gainer" | "easy_gainer" | "fluctuating" | null;
  volumeFactor?: number;
}

export interface AdaptiveDailyQuestResult {
  questLabel: string;
  questSubtitle: string;
  rank: HunterRank;
  difficultyStatus: DifficultyTier;
  targetRpe: string;
  plan: GeneratedWorkoutPlan;
  appliedVolumeFactor: number;
  progressionGuidance: string;
  systemBanner: string;
}

export function buildAdaptiveDailyMission(
  input: AdaptiveDailyQuestInput,
): AdaptiveDailyQuestResult {
  const stage = HUNTER_RANK_STAGES[input.currentRank];
  const factor = Math.max(0.7, Math.min(1.1, input.volumeFactor ?? 1.0));
  const questMeta =
    SHADOW_QUEST_TITLES[input.dayOfWeek] ?? SHADOW_QUEST_TITLES[1]!;

  const plan = generateWorkoutPlan({
    characterSlug: input.characterSlug,
    experienceLevel: input.experienceLevel,
    phaseNumber: stage.phaseNumber,
    isPhasePreview: false,
    equipmentPrimary: input.equipmentPrimary,
    homeEquipmentDetails: input.homeEquipmentDetails,
    minutesPerDay: input.minutesPerDay,
    trainingDays: input.trainingDays,
    injuriesAndLimitationsText: input.injuriesAndLimitationsText,
    excludedExercises: input.excludedExercises,
    medicalClearanceRequired: input.medicalClearanceRequired,
    medicalClearanceConfirmed: input.medicalClearanceConfirmed,
    bodyTendency: input.bodyTendency,
  });

  // Gently scale sets when deloading (never drops below 1 set; never doubles volume!)
  const adaptedPlan: GeneratedWorkoutPlan =
    factor < 1
      ? {
          ...plan,
          days: plan.days.map((day) => ({
            ...day,
            exercises: day.exercises.map((slot) => ({
              ...slot,
              sets: Math.max(1, Math.round(slot.sets * factor)),
              restSeconds: slot.restSeconds > 0 ? slot.restSeconds + 15 : 0,
            })),
          })),
        }
      : plan;

  const isShadow = input.characterSlug === "sung-jin-woo";
  const charNotif = getCharacterNotificationProfile(input.characterSlug);
  return {
    questLabel: isShadow
      ? questMeta.title
      : `${charNotif.dailyQuestPrefix}: ${stage.stageLabel}`,
    questSubtitle: questMeta.subtitle,
    rank: input.currentRank,
    difficultyStatus: stage.tier,
    targetRpe: stage.targetRpe,
    plan: adaptedPlan,
    appliedVolumeFactor: factor,
    progressionGuidance:
      factor < 1
        ? "Volume reduced for recovery. Keep reps crisp and stop well shy of failure."
        : "Increase reps cleanly within your target range first before making a modest load increase.",
    systemBanner:
      factor < 1
        ? `[ ${charNotif.tag} ] Mission volume reduced safely to support recovery.`
        : `[ ${charNotif.tag} ] ${input.currentRank}-Rank mission ready · Target ${stage.targetRpe}.`,
  };
}

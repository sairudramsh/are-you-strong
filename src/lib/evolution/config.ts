import { z } from "zod";
import type { CharacterSlug } from "@/lib/characters";
import type { MovementPattern } from "@/lib/workouts/exercises";

export type TrainingRank = "E" | "D" | "C" | "B" | "A";
export type EffectiveTrainingRank = TrainingRank | "S";

export const TRAINING_ARC_RANKS: readonly TrainingRank[] = ["E", "D", "C", "B", "A"];
export const EFFECTIVE_RANK_ORDER: readonly EffectiveTrainingRank[] = [
  "E",
  "D",
  "C",
  "B",
  "A",
  "S",
];

/** Default unlock criteria (§3) — overrides may ONLY be stricter. */
export const DEFAULT_UNLOCK_CRITERIA = {
  minWeeksInArc: 4,
  minSessionsLogged: 8,
  minCompletionRatePercent: 80,
  minTargetSetsRatePercent: 80,
  maxAverageEffort: 8,
  minPainFreeDays: 14,
} as const;

const criteriaOverrideSchema = z
  .object({
    minWeeksInArc: z.number().int().min(DEFAULT_UNLOCK_CRITERIA.minWeeksInArc).optional(),
    minSessionsLogged: z.number().int().min(DEFAULT_UNLOCK_CRITERIA.minSessionsLogged).optional(),
    minCompletionRatePercent: z
      .number()
      .min(DEFAULT_UNLOCK_CRITERIA.minCompletionRatePercent)
      .max(100)
      .optional(),
    minTargetSetsRatePercent: z
      .number()
      .min(DEFAULT_UNLOCK_CRITERIA.minTargetSetsRatePercent)
      .max(100)
      .optional(),
    maxAverageEffort: z
      .number()
      .min(5)
      .max(DEFAULT_UNLOCK_CRITERIA.maxAverageEffort)
      .optional(),
    minPainFreeDays: z.number().int().min(DEFAULT_UNLOCK_CRITERIA.minPainFreeDays).optional(),
  })
  .strict();

const splitSlotSchema = z.object({
  dayOfWeek: z.number().int().min(1).max(7),
  focus: z.string().min(2),
  isRestDay: z.boolean(),
  primaryPatterns: z.array(z.string()).min(0),
});

const evolutionEntrySchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  genderLibrary: z.enum(["male", "female"]),
  arcs: z.tuple([
    z.string().min(2),
    z.string().min(2),
    z.string().min(2),
    z.string().min(2),
    z.string().min(2),
  ]),
  themeColors: z.object({
    primaryHex: z.string().regex(/^#[0-9a-f]{6}$/i),
    secondaryHex: z.string().regex(/^#[0-9a-f]{6}$/i),
  }),
  animation: z.string().min(2),
  notificationTag: z.string().min(2),
  questTitles: z.tuple([
    z.string().min(2),
    z.string().min(2),
    z.string().min(2),
    z.string().min(2),
    z.string().min(2),
    z.string().min(2),
    z.string().min(2),
  ]),
  unlockMessage: z.string().min(10),
  weightingSummary: z.string().min(4),
  patternWeights: z.record(z.string(), z.number().min(0).max(5)),
  weeklySplit: z.array(splitSlotSchema).length(7),
  requiresBaseForExplosive: z.boolean(),
  criteriaOverrides: criteriaOverrideSchema.optional(),
});

export interface CharacterEvolutionConfig {
  id: CharacterSlug;
  name: string;
  genderLibrary: "male" | "female";
  /** Exactly 5 arcs: indices 0..4 correspond to E, D, C, B, A. S = Mastery of Arc 5 (A). */
  arcs: readonly [string, string, string, string, string];
  themeColors: { primaryHex: string; secondaryHex: string };
  animation: string;
  notificationTag: string;
  questTitles: readonly [string, string, string, string, string, string, string];
  unlockMessage: string;
  weightingSummary: string;
  patternWeights: Partial<Record<MovementPattern, number>>;
  weeklySplit: readonly {
    dayOfWeek: number;
    focus: string;
    isRestDay: boolean;
    primaryPatterns: readonly MovementPattern[];
  }[];
  requiresBaseForExplosive: boolean;
  criteriaOverrides?: z.infer<typeof criteriaOverrideSchema>;
}

const RAW_CONFIGS: readonly CharacterEvolutionConfig[] = [
  {
    id: "sung-jin-woo",
    name: "Sung Jin-Woo",
    genderLibrary: "male",
    arcs: [
      "Awakening Arc",
      "Shadow Soldier Arc",
      "Shadow Conditioning Arc",
      "Shadow Monarch Arc",
      "Monarch Evolution Arc",
    ],
    themeColors: { primaryHex: "#a855f7", secondaryHex: "#38bdf8" },
    animation: "shadow-wisps",
    notificationTag: "SYSTEM NOTIFICATION",
    questTitles: [
      "Shadow Strength Quest",
      "Endurance Hunter Quest",
      "Shadow Pull & Hinge",
      "Protected Recovery Day",
      "Shadow Conditioning Quest",
      "Hunter Challenge",
      "Protected Rest Day",
    ],
    unlockMessage: "Your physical capabilities have improved. The next shadow training arc is unlocked.",
    weightingSummary: "Progressive full body, core armor, balanced conditioning",
    patternWeights: {
      squat: 2.2,
      horizontal_push: 2.2,
      horizontal_pull: 2.2,
      vertical_pull: 2.0,
      hinge: 2.0,
      core: 2.4,
      cardio: 2.0,
      mobility: 1.5,
      carry: 1.4,
      power: 1.4,
    },
    weeklySplit: [
      { dayOfWeek: 1, focus: "Full Body A — Push, Squat & Core", isRestDay: false, primaryPatterns: ["squat", "horizontal_push", "horizontal_pull", "core"] },
      { dayOfWeek: 2, focus: "Zone-2 Conditioning + Core", isRestDay: false, primaryPatterns: ["cardio", "core", "mobility"] },
      { dayOfWeek: 3, focus: "Full Body B — Pull & Hinge", isRestDay: false, primaryPatterns: ["hinge", "vertical_pull", "vertical_push", "core"] },
      { dayOfWeek: 4, focus: "Active Recovery", isRestDay: true, primaryPatterns: ["recovery", "mobility"] },
      { dayOfWeek: 5, focus: "Full Body C — Hypertrophy & Carry", isRestDay: false, primaryPatterns: ["lunge", "horizontal_push", "vertical_pull", "carry"] },
      { dayOfWeek: 6, focus: "Metabolic Conditioning", isRestDay: false, primaryPatterns: ["cardio", "lunge", "mobility"] },
      { dayOfWeek: 7, focus: "Protected Rest Day", isRestDay: true, primaryPatterns: ["recovery"] },
    ],
    requiresBaseForExplosive: true,
  },
  {
    id: "baki-hanma",
    name: "Baki Hanma",
    genderLibrary: "male",
    arcs: [
      "Foundation Fighter",
      "Combat Strength",
      "Beast Conditioning",
      "Ultimate Warrior",
      "Unbreakable Fighter",
    ],
    themeColors: { primaryHex: "#ef4444", secondaryHex: "#f97316" },
    animation: "arena-embers",
    notificationTag: "COMBAT SYSTEM",
    questTitles: [
      "Upper Combat Power",
      "Boxing Rounds",
      "Lower Fighter Power",
      "Active Recovery",
      "Grappler Conditioning",
      "Round Intervals",
      "Protected Rest Day",
    ],
    unlockMessage: "Your combat strength has evolved. The next fighter challenge is ready.",
    weightingSummary: "Muscle, power, boxing conditioning",
    patternWeights: {
      horizontal_push: 3.0,
      horizontal_pull: 2.8,
      power: 3.0,
      cardio: 2.4,
      squat: 2.2,
      hinge: 2.2,
      core: 2.2,
      carry: 1.8,
    },
    weeklySplit: [
      { dayOfWeek: 1, focus: "Upper Combat Strength", isRestDay: false, primaryPatterns: ["horizontal_push", "horizontal_pull", "vertical_pull", "rotation"] },
      { dayOfWeek: 2, focus: "Boxing Conditioning & Footwork", isRestDay: false, primaryPatterns: ["power", "cardio", "core"] },
      { dayOfWeek: 3, focus: "Lower Power & Hinge", isRestDay: false, primaryPatterns: ["power", "squat", "lunge", "hinge"] },
      { dayOfWeek: 4, focus: "Arena Recovery", isRestDay: true, primaryPatterns: ["recovery", "mobility"] },
      { dayOfWeek: 5, focus: "Full-Body Fighter Muscle", isRestDay: false, primaryPatterns: ["vertical_pull", "horizontal_push", "carry", "core"] },
      { dayOfWeek: 6, focus: "High-Output Rounds", isRestDay: false, primaryPatterns: ["power", "cardio", "mobility"] },
      { dayOfWeek: 7, focus: "Protected Rest Day", isRestDay: true, primaryPatterns: ["recovery"] },
    ],
    requiresBaseForExplosive: true,
    criteriaOverrides: { minSessionsLogged: 8 },
  },
  {
    id: "toji-fushiguro",
    name: "Toji Fushiguro",
    genderLibrary: "male",
    arcs: [
      "Predator Awakening",
      "Functional Strength",
      "Hunter Conditioning",
      "Physical Dominance",
      "Elite Predator",
    ],
    themeColors: { primaryHex: "#38bdf8", secondaryHex: "#94a3b8" },
    animation: "urban-rain",
    notificationTag: "PREDATOR PROTOCOL",
    questTitles: [
      "Heavy Lower Dominance",
      "Heavy Upper Compound",
      "Sprint & Agility",
      "Active Recovery",
      "Heavy Hinge & Carry",
      "Explosive Conditioning",
      "Protected Rest Day",
    ],
    unlockMessage: "Your physical performance has improved. New predator training unlocked.",
    weightingSummary: "Sprints, agility, heavy compounds",
    patternWeights: {
      squat: 3.0,
      hinge: 3.0,
      horizontal_push: 2.6,
      vertical_pull: 2.8,
      cardio: 2.6,
      power: 2.6,
      lunge: 2.0,
      carry: 2.2,
    },
    weeklySplit: [
      { dayOfWeek: 1, focus: "Heavy Lower Compound", isRestDay: false, primaryPatterns: ["squat", "hinge", "lunge", "core"] },
      { dayOfWeek: 2, focus: "Heavy Upper Push / Pull", isRestDay: false, primaryPatterns: ["horizontal_push", "vertical_pull", "horizontal_pull"] },
      { dayOfWeek: 3, focus: "Agility & Hip Drive", isRestDay: false, primaryPatterns: ["cardio", "lunge", "power", "mobility"] },
      { dayOfWeek: 4, focus: "Active Recovery", isRestDay: true, primaryPatterns: ["recovery"] },
      { dayOfWeek: 5, focus: "Heavy Hinge & Carries", isRestDay: false, primaryPatterns: ["hinge", "vertical_push", "carry"] },
      { dayOfWeek: 6, focus: "Sprint Strides & Core", isRestDay: false, primaryPatterns: ["cardio", "core", "mobility"] },
      { dayOfWeek: 7, focus: "Protected Rest Day", isRestDay: true, primaryPatterns: ["recovery"] },
    ],
    requiresBaseForExplosive: true,
    criteriaOverrides: { minCompletionRatePercent: 80 },
  },
  {
    id: "saitama",
    name: "Saitama",
    genderLibrary: "male",
    arcs: [
      "Hero Foundation",
      "Consistency",
      "Endurance Development",
      "Limit Breaker",
      "Heroic Conditioning",
    ],
    themeColors: { primaryHex: "#facc15", secondaryHex: "#fb923c" },
    animation: "kinetic-gold",
    notificationTag: "LIMIT BREAKER LOG",
    questTitles: [
      "Bodyweight Base A",
      "Steady Running Base",
      "Bodyweight Base B",
      "Protected Rest",
      "Endurance Circuit",
      "Long Easy Run",
      "Protected Rest Day",
    ],
    unlockMessage: "Consistency detected. Your next limit breaker challenge is available.",
    weightingSummary: "Bodyweight basics, running",
    patternWeights: {
      horizontal_push: 3.0,
      squat: 3.2,
      cardio: 3.5,
      core: 2.8,
      horizontal_pull: 1.8,
      lunge: 1.6,
      hinge: 1.5,
    },
    weeklySplit: [
      { dayOfWeek: 1, focus: "Bodyweight Basics A", isRestDay: false, primaryPatterns: ["horizontal_push", "squat", "horizontal_pull", "core"] },
      { dayOfWeek: 2, focus: "Steady Running Base", isRestDay: false, primaryPatterns: ["cardio", "core"] },
      { dayOfWeek: 3, focus: "Bodyweight Basics B", isRestDay: false, primaryPatterns: ["lunge", "horizontal_push", "hinge", "core"] },
      { dayOfWeek: 4, focus: "Rest & Mobility", isRestDay: true, primaryPatterns: ["recovery", "mobility"] },
      { dayOfWeek: 5, focus: "Volume Bodyweight Circuit", isRestDay: false, primaryPatterns: ["horizontal_push", "squat", "lunge", "rotation"] },
      { dayOfWeek: 6, focus: "Progressive Cardio Run", isRestDay: false, primaryPatterns: ["cardio", "core"] },
      { dayOfWeek: 7, focus: "Protected Rest Day", isRestDay: true, primaryPatterns: ["recovery"] },
    ],
    requiresBaseForExplosive: true,
    criteriaOverrides: { minCompletionRatePercent: 85 },
  },
  {
    id: "roronoa-zoro",
    name: "Roronoa Zoro",
    genderLibrary: "male",
    arcs: [
      "Warrior Foundation",
      "Sword Warrior Conditioning",
      "Strength Mastery",
      "Endurance Training",
      "Master Swordsman",
    ],
    themeColors: { primaryHex: "#10b981", secondaryHex: "#2dd4bf" },
    animation: "blade-slashes",
    notificationTag: "WARRIOR DISCIPLINE",
    questTitles: [
      "Pull & Grip Endurance",
      "Rooted Lower & Carries",
      "Rotational Core Blade",
      "Thoracic Recovery",
      "Posterior Pull Power",
      "Carry & Grip Capacity",
      "Protected Rest Day",
    ],
    unlockMessage: "Your endurance has improved. The next warrior arc is ready.",
    weightingSummary: "Pulling, grip, carries, core",
    patternWeights: {
      vertical_pull: 3.4,
      horizontal_pull: 3.2,
      carry: 3.5,
      rotation: 3.0,
      core: 3.0,
      hinge: 2.2,
      squat: 1.8,
      vertical_push: 1.5,
    },
    weeklySplit: [
      { dayOfWeek: 1, focus: "Pulling & Grip Endurance", isRestDay: false, primaryPatterns: ["vertical_pull", "horizontal_pull", "carry"] },
      { dayOfWeek: 2, focus: "Lower Rooted Strength & Carries", isRestDay: false, primaryPatterns: ["squat", "lunge", "carry"] },
      { dayOfWeek: 3, focus: "Rotational Core & Press", isRestDay: false, primaryPatterns: ["rotation", "vertical_push", "core"] },
      { dayOfWeek: 4, focus: "Forearm & Thoracic Mobility", isRestDay: true, primaryPatterns: ["mobility", "recovery"] },
      { dayOfWeek: 5, focus: "Posterior Chain & Row", isRestDay: false, primaryPatterns: ["hinge", "vertical_pull", "horizontal_pull", "core"] },
      { dayOfWeek: 6, focus: "Loaded Carry Work Capacity", isRestDay: false, primaryPatterns: ["carry", "cardio"] },
      { dayOfWeek: 7, focus: "Protected Rest Day", isRestDay: true, primaryPatterns: ["recovery"] },
    ],
    requiresBaseForExplosive: true,
  },
  {
    id: "izuku-midoriya",
    name: "Izuku Midoriya",
    genderLibrary: "male",
    arcs: [
      "Hero Foundation",
      "Power Development",
      "Full Body Evolution",
      "Explosive Conditioning",
      "Hero Mastery",
    ],
    themeColors: { primaryHex: "#22d3ee", secondaryHex: "#34d399" },
    animation: "lightning-arcs",
    notificationTag: "HERO TELEMETRY",
    questTitles: [
      "Lower Control & Drive",
      "Upper Skill Progression",
      "Mobility & Core Flow",
      "Active Recovery",
      "All-Round Athletic Session",
      "Jump & Cardio Engine",
      "Protected Rest Day",
    ],
    unlockMessage: "Your training data shows improvement. New hero stage unlocked.",
    weightingSummary: "Full body, jumps, mobility",
    patternWeights: {
      lunge: 2.8,
      squat: 2.4,
      mobility: 3.2,
      power: 2.6,
      vertical_push: 2.2,
      horizontal_pull: 2.2,
      core: 2.4,
      cardio: 2.4,
    },
    weeklySplit: [
      { dayOfWeek: 1, focus: "Lower Control & Jumps", isRestDay: false, primaryPatterns: ["lunge", "squat", "power", "mobility"] },
      { dayOfWeek: 2, focus: "Upper Skill & Shoulders", isRestDay: false, primaryPatterns: ["vertical_push", "vertical_pull", "horizontal_push", "core"] },
      { dayOfWeek: 3, focus: "Dedicated Mobility & Flow", isRestDay: false, primaryPatterns: ["mobility", "core", "rotation"] },
      { dayOfWeek: 4, focus: "Active Recovery", isRestDay: true, primaryPatterns: ["recovery"] },
      { dayOfWeek: 5, focus: "Full-Body Athletic Flow", isRestDay: false, primaryPatterns: ["horizontal_push", "horizontal_pull", "hinge", "power"] },
      { dayOfWeek: 6, focus: "Cardio & Agility", isRestDay: false, primaryPatterns: ["cardio", "core", "mobility"] },
      { dayOfWeek: 7, focus: "Protected Rest Day", isRestDay: true, primaryPatterns: ["recovery"] },
    ],
    requiresBaseForExplosive: true,
  },
  {
    id: "mikasa-ackerman",
    name: "Mikasa Ackerman",
    genderLibrary: "female",
    arcs: [
      "Soldier Foundation",
      "Tactical Strength",
      "Endurance Development",
      "Elite Soldier",
      "Advanced Conditioning",
    ],
    themeColors: { primaryHex: "#a855f7", secondaryHex: "#cbd5e1" },
    animation: "tactical-wings",
    notificationTag: "SCOUT DISPATCH",
    questTitles: [
      "Full-Body Strength",
      "Core & Intervals",
      "Mobility & Recovery",
      "Upper Tactical Strength",
      "Lower Power & Agility",
      "Endurance & Core",
      "Protected Rest Day",
    ],
    unlockMessage: "Your performance has reached a new level. The elite soldier challenge is available.",
    weightingSummary: "Core, intervals, agility",
    patternWeights: {
      core: 3.4,
      cardio: 3.0,
      rotation: 2.6,
      lunge: 2.6,
      horizontal_pull: 2.4,
      horizontal_push: 2.2,
      mobility: 2.2,
      squat: 2.0,
    },
    weeklySplit: [
      { dayOfWeek: 1, focus: "Full-Body Tactical Strength", isRestDay: false, primaryPatterns: ["squat", "horizontal_push", "horizontal_pull", "core"] },
      { dayOfWeek: 2, focus: "Intervals & Core Engine", isRestDay: false, primaryPatterns: ["cardio", "rotation", "core"] },
      { dayOfWeek: 3, focus: "Mobility & Recovery", isRestDay: true, primaryPatterns: ["mobility", "recovery"] },
      { dayOfWeek: 4, focus: "Upper-Body Strength", isRestDay: false, primaryPatterns: ["vertical_pull", "vertical_push", "horizontal_pull"] },
      { dayOfWeek: 5, focus: "Lower-Body Agility", isRestDay: false, primaryPatterns: ["lunge", "hinge", "core"] },
      { dayOfWeek: 6, focus: "Endurance & Core", isRestDay: false, primaryPatterns: ["cardio", "core", "mobility"] },
      { dayOfWeek: 7, focus: "Protected Rest Day", isRestDay: true, primaryPatterns: ["recovery"] },
    ],
    requiresBaseForExplosive: true,
  },
  {
    id: "maki-zenin",
    name: "Maki Zenin",
    genderLibrary: "female",
    arcs: [
      "Warrior Awakening",
      "Functional Strength",
      "Explosive Power",
      "Combat Conditioning",
      "Physical Mastery",
    ],
    themeColors: { primaryHex: "#3b82f6", secondaryHex: "#60a5fa" },
    animation: "cobalt-blades",
    notificationTag: "WARRIOR ASSESSMENT",
    questTitles: [
      "Unilateral Lower Strength",
      "Upper Strength & Rotation",
      "Active Recovery",
      "Explosive Agility",
      "Full-Body Power",
      "Combat Conditioning",
      "Protected Rest Day",
    ],
    unlockMessage: "Strength development confirmed. New warrior training unlocked.",
    weightingSummary: "Power, unilateral strength, staff-style rotation",
    patternWeights: {
      power: 3.2,
      lunge: 3.4,
      rotation: 3.2,
      hinge: 2.6,
      horizontal_pull: 2.4,
      vertical_push: 2.0,
      mobility: 2.0,
    },
    weeklySplit: [
      { dayOfWeek: 1, focus: "Unilateral Lower Strength", isRestDay: false, primaryPatterns: ["lunge", "hinge", "core"] },
      { dayOfWeek: 2, focus: "Upper Power & Staff Rotation", isRestDay: false, primaryPatterns: ["horizontal_push", "horizontal_pull", "rotation"] },
      { dayOfWeek: 3, focus: "Active Recovery", isRestDay: true, primaryPatterns: ["recovery", "mobility"] },
      { dayOfWeek: 4, focus: "Agility & Explosive Power", isRestDay: false, primaryPatterns: ["power", "lunge", "rotation"] },
      { dayOfWeek: 5, focus: "Full-Body Strength", isRestDay: false, primaryPatterns: ["squat", "vertical_pull", "vertical_push"] },
      { dayOfWeek: 6, focus: "Athletic Conditioning", isRestDay: false, primaryPatterns: ["power", "cardio", "core"] },
      { dayOfWeek: 7, focus: "Protected Rest Day", isRestDay: true, primaryPatterns: ["recovery"] },
    ],
    requiresBaseForExplosive: true,
  },
  {
    id: "nobara-kugisaki",
    name: "Nobara Kugisaki",
    genderLibrary: "female",
    arcs: [
      "Foundation",
      "Balanced Strength",
      "Coordination Development",
      "Conditioning Mastery",
      "Resolute Evolution",
    ],
    themeColors: { primaryHex: "#f43f5e", secondaryHex: "#f472b6" },
    animation: "rose-petals",
    notificationTag: "RESOLUTE SYSTEM",
    questTitles: [
      "Balanced Lower Strength",
      "Coordination & Cardio",
      "Mobility Reset",
      "Upper Balanced Strength",
      "Full-Body Conditioning",
      "Confidence Circuit",
      "Protected Rest Day",
    ],
    unlockMessage: "Your consistency has improved. The next resolute challenge is ready.",
    weightingSummary: "Balance, coordination, general fitness",
    patternWeights: {
      lunge: 2.6,
      rotation: 2.8,
      mobility: 2.8,
      cardio: 2.4,
      core: 2.4,
      horizontal_push: 2.0,
      horizontal_pull: 2.0,
      squat: 2.0,
    },
    weeklySplit: [
      { dayOfWeek: 1, focus: "Balanced Strength A", isRestDay: false, primaryPatterns: ["squat", "horizontal_push", "core"] },
      { dayOfWeek: 2, focus: "Coordination & Cardio", isRestDay: false, primaryPatterns: ["rotation", "cardio", "lunge"] },
      { dayOfWeek: 3, focus: "Mobility & Flexibility", isRestDay: false, primaryPatterns: ["mobility", "core"] },
      { dayOfWeek: 4, focus: "Balanced Upper Strength", isRestDay: false, primaryPatterns: ["horizontal_pull", "vertical_push", "rotation"] },
      { dayOfWeek: 5, focus: "Full-Body General Fitness", isRestDay: false, primaryPatterns: ["lunge", "hinge", "cardio"] },
      { dayOfWeek: 6, focus: "Active Recovery", isRestDay: true, primaryPatterns: ["recovery", "mobility"] },
      { dayOfWeek: 7, focus: "Protected Rest Day", isRestDay: true, primaryPatterns: ["recovery"] },
    ],
    requiresBaseForExplosive: true,
  },
  {
    id: "erza-scarlet",
    name: "Erza Scarlet",
    genderLibrary: "female",
    arcs: [
      "Knight Foundation",
      "Warrior Strength",
      "Armour Conditioning",
      "Advanced Strength",
      "Legendary Knight",
    ],
    themeColors: { primaryHex: "#ef4444", secondaryHex: "#fb923c" },
    animation: "forge-armor",
    notificationTag: "KNIGHT COMMAND",
    questTitles: [
      "Armor Resistance Strength",
      "Cardiovascular Conditioning",
      "Mobility & Recovery",
      "Lower Strength & Carries",
      "Upper Resistance & Grip",
      "Full-Body Conditioning",
      "Protected Rest Day",
    ],
    unlockMessage: "Your strength has evolved. The next knight arc is available.",
    weightingSummary: "Loaded carries, muscular endurance",
    patternWeights: {
      carry: 3.5,
      squat: 2.6,
      hinge: 2.6,
      horizontal_push: 2.6,
      horizontal_pull: 2.6,
      core: 2.6,
      cardio: 2.2,
    },
    weeklySplit: [
      { dayOfWeek: 1, focus: "Progressive Strength", isRestDay: false, primaryPatterns: ["squat", "horizontal_push", "horizontal_pull"] },
      { dayOfWeek: 2, focus: "Strength Endurance & Cardio", isRestDay: false, primaryPatterns: ["cardio", "carry", "core"] },
      { dayOfWeek: 3, focus: "Mobility & Recovery", isRestDay: true, primaryPatterns: ["mobility", "recovery"] },
      { dayOfWeek: 4, focus: "Lower Strength & Carries", isRestDay: false, primaryPatterns: ["hinge", "lunge", "carry"] },
      { dayOfWeek: 5, focus: "Upper Muscular Endurance", isRestDay: false, primaryPatterns: ["vertical_push", "vertical_pull", "horizontal_push"] },
      { dayOfWeek: 6, focus: "Full-Body Knight Conditioning", isRestDay: false, primaryPatterns: ["carry", "squat", "core"] },
      { dayOfWeek: 7, focus: "Protected Rest Day", isRestDay: true, primaryPatterns: ["recovery"] },
    ],
    requiresBaseForExplosive: true,
  },
  {
    id: "android-18",
    name: "Android 18",
    genderLibrary: "female",
    arcs: [
      "System Initialization",
      "Precision Strength",
      "Performance Optimization",
      "Advanced Conditioning",
      "Perfect Control",
    ],
    themeColors: { primaryHex: "#38bdf8", secondaryHex: "#e2e8f0" },
    animation: "hud-telemetry",
    notificationTag: "SYSTEM DIAGNOSTIC",
    questTitles: [
      "Tempo Full-Body A",
      "Stability & Core Control",
      "Lower Control & Endurance",
      "Active Recovery",
      "Tempo Full-Body B",
      "Precision Conditioning",
      "Protected Rest Day",
    ],
    unlockMessage: "Performance optimization complete. New conditioning stage unlocked.",
    weightingSummary: "Tempo control, stability, full body",
    patternWeights: {
      core: 3.2,
      squat: 2.8,
      hinge: 2.6,
      lunge: 2.4,
      horizontal_push: 2.4,
      horizontal_pull: 2.4,
      cardio: 2.4,
      mobility: 2.2,
    },
    weeklySplit: [
      { dayOfWeek: 1, focus: "Tempo Full-Body Control", isRestDay: false, primaryPatterns: ["squat", "horizontal_push", "core"] },
      { dayOfWeek: 2, focus: "Stability & Endurance", isRestDay: false, primaryPatterns: ["lunge", "rotation", "cardio"] },
      { dayOfWeek: 3, focus: "Lower-Body Precision", isRestDay: false, primaryPatterns: ["hinge", "squat", "core"] },
      { dayOfWeek: 4, focus: "System Recovery", isRestDay: true, primaryPatterns: ["recovery", "mobility"] },
      { dayOfWeek: 5, focus: "Controlled Upper & Pull", isRestDay: false, primaryPatterns: ["horizontal_pull", "vertical_push", "core"] },
      { dayOfWeek: 6, focus: "Steady Conditioning Output", isRestDay: false, primaryPatterns: ["cardio", "mobility"] },
      { dayOfWeek: 7, focus: "Protected Rest Day", isRestDay: true, primaryPatterns: ["recovery"] },
    ],
    requiresBaseForExplosive: true,
  },
  {
    id: "yor-forger",
    name: "Yor Forger",
    genderLibrary: "female",
    arcs: [
      "Assassin Foundation",
      "Agility Development",
      "Functional Power",
      "Elite Conditioning",
      "Silent Predator",
    ],
    themeColors: { primaryHex: "#e11d48", secondaryHex: "#fda4af" },
    animation: "crimson-petals",
    notificationTag: "SHADOW PROTOCOL",
    questTitles: [
      "Footwork & Agility",
      "Graceful Upper Control",
      "Mobility & Balance",
      "Explosive Lower Flow",
      "Coordination Conditioning",
      "Active Recovery",
      "Protected Rest Day",
    ],
    unlockMessage: "Agility development confirmed. New conditioning is available.",
    weightingSummary: "Footwork, coordination, mobility",
    patternWeights: {
      lunge: 3.0,
      mobility: 3.4,
      rotation: 3.0,
      cardio: 2.8,
      power: 2.4,
      core: 2.6,
      hinge: 1.8,
    },
    weeklySplit: [
      { dayOfWeek: 1, focus: "Footwork & Lower Agility", isRestDay: false, primaryPatterns: ["lunge", "cardio", "mobility"] },
      { dayOfWeek: 2, focus: "Upper Coordination & Rotation", isRestDay: false, primaryPatterns: ["rotation", "horizontal_push", "horizontal_pull"] },
      { dayOfWeek: 3, focus: "Joint Mobility & Balance", isRestDay: false, primaryPatterns: ["mobility", "core"] },
      { dayOfWeek: 4, focus: "Functional Lower Power", isRestDay: false, primaryPatterns: ["hinge", "lunge", "power"] },
      { dayOfWeek: 5, focus: "Cardio Flow & Core", isRestDay: false, primaryPatterns: ["cardio", "rotation", "core"] },
      { dayOfWeek: 6, focus: "Active Recovery", isRestDay: true, primaryPatterns: ["recovery", "mobility"] },
      { dayOfWeek: 7, focus: "Protected Rest Day", isRestDay: true, primaryPatterns: ["recovery"] },
    ],
    requiresBaseForExplosive: true,
  },
  {
    id: "tsunade",
    name: "Tsunade",
    genderLibrary: "female",
    arcs: [
      "Strength Awakening",
      "Progressive Resistance",
      "Power Development",
      "Advanced Strength",
      "Legendary Strength",
    ],
    themeColors: { primaryHex: "#eab308", secondaryHex: "#10b981" },
    animation: "chakra-diamonds",
    notificationTag: "STRENGTH ARCHIVE",
    questTitles: [
      "Heavy Lower Foundation",
      "Core & Recovery Resilience",
      "Upper Resistance",
      "Recovery Walk & Mobility",
      "Progressive Hinge & Carry",
      "Full-Body Power Base",
      "Protected Rest Day",
    ],
    unlockMessage: "Strength milestone achieved. The next legendary arc is ready.",
    weightingSummary: "Heavy progressive resistance, core",
    patternWeights: {
      squat: 3.4,
      hinge: 3.4,
      core: 3.2,
      carry: 2.6,
      horizontal_push: 2.4,
      horizontal_pull: 2.4,
      recovery: 2.6,
    },
    weeklySplit: [
      { dayOfWeek: 1, focus: "Heavy Lower Resistance", isRestDay: false, primaryPatterns: ["squat", "hinge", "core"] },
      { dayOfWeek: 2, focus: "Upper Strength & Core", isRestDay: false, primaryPatterns: ["horizontal_push", "horizontal_pull", "core"] },
      { dayOfWeek: 3, focus: "Recovery Management", isRestDay: true, primaryPatterns: ["recovery", "mobility"] },
      { dayOfWeek: 4, focus: "Lower Power & Carries", isRestDay: false, primaryPatterns: ["hinge", "lunge", "carry"] },
      { dayOfWeek: 5, focus: "Full-Body Resistance", isRestDay: false, primaryPatterns: ["squat", "vertical_push", "vertical_pull"] },
      { dayOfWeek: 6, focus: "Core Armor & Mobility", isRestDay: false, primaryPatterns: ["core", "mobility", "recovery"] },
      { dayOfWeek: 7, focus: "Protected Rest Day", isRestDay: true, primaryPatterns: ["recovery"] },
    ],
    requiresBaseForExplosive: true,
  },
  {
    id: "rukia-kuchiki",
    name: "Rukia Kuchiki",
    genderLibrary: "female",
    arcs: [
      "Ice Foundation",
      "Mobility Development",
      "Endurance Evolution",
      "Advanced Conditioning",
      "Ice Warrior Mastery",
    ],
    themeColors: { primaryHex: "#7dd3fc", secondaryHex: "#e0f2fe" },
    animation: "ice-crystals",
    notificationTag: "FROST SYSTEM",
    questTitles: [
      "Steady Cardio & Balance",
      "Mobility & Flexibility",
      "Controlled General Strength",
      "Active Recovery",
      "Endurance Flow",
      "Balance & Core Grace",
      "Protected Rest Day",
    ],
    unlockMessage: "Endurance development confirmed. The next ice warrior challenge is available.",
    weightingSummary: "Balance, mobility, steady cardio",
    patternWeights: {
      mobility: 3.6,
      cardio: 3.4,
      core: 2.8,
      lunge: 2.4,
      rotation: 2.2,
      recovery: 2.6,
      horizontal_push: 1.6,
      horizontal_pull: 1.6,
    },
    weeklySplit: [
      { dayOfWeek: 1, focus: "Steady Cardio Base", isRestDay: false, primaryPatterns: ["cardio", "core", "mobility"] },
      { dayOfWeek: 2, focus: "Mobility & Flexibility", isRestDay: false, primaryPatterns: ["mobility", "rotation", "core"] },
      { dayOfWeek: 3, focus: "Balance & General Strength", isRestDay: false, primaryPatterns: ["lunge", "horizontal_push", "horizontal_pull"] },
      { dayOfWeek: 4, focus: "Restorative Recovery", isRestDay: true, primaryPatterns: ["recovery", "mobility"] },
      { dayOfWeek: 5, focus: "Endurance & Breath Control", isRestDay: false, primaryPatterns: ["cardio", "mobility"] },
      { dayOfWeek: 6, focus: "Core & Posture Balance", isRestDay: false, primaryPatterns: ["core", "lunge", "mobility"] },
      { dayOfWeek: 7, focus: "Protected Rest Day", isRestDay: true, primaryPatterns: ["recovery"] },
    ],
    requiresBaseForExplosive: true,
  },
];

// Startup Zod validation (throws immediately if any entry is malformed or loosens criteria)
for (const cfg of RAW_CONFIGS) {
  evolutionEntrySchema.parse(cfg);
}

// Startup uniqueness check: no two characters may share the same split + weighting signature
const signatures = new Set<string>();
for (const cfg of RAW_CONFIGS) {
  const splitSig = cfg.weeklySplit
    .map((d) => `${d.dayOfWeek}:${d.isRestDay ? "R" : d.primaryPatterns.join("+")}`)
    .join("|");
  const weightSig = Object.entries(cfg.patternWeights)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${v}`)
    .join(",");
  const combined = `${splitSig}#${weightSig}`;
  if (signatures.has(combined)) {
    throw new Error(`Duplicate split & weighting detected for character: ${cfg.id}`);
  }
  signatures.add(combined);
}

export const CHARACTER_EVOLUTION_CONFIGS: readonly CharacterEvolutionConfig[] =
  RAW_CONFIGS;

export const EVOLUTION_CONFIG_MAP: Record<CharacterSlug, CharacterEvolutionConfig> =
  Object.fromEntries(RAW_CONFIGS.map((c) => [c.id, c])) as Record<
    CharacterSlug,
    CharacterEvolutionConfig
  >;

export function getCharacterEvolutionConfig(
  slug: CharacterSlug | string | null | undefined,
): CharacterEvolutionConfig {
  if (slug && slug in EVOLUTION_CONFIG_MAP) {
    return EVOLUTION_CONFIG_MAP[slug as CharacterSlug];
  }
  return EVOLUTION_CONFIG_MAP["sung-jin-woo"];
}

export function getEffectiveCriteria(config: CharacterEvolutionConfig) {
  const o = config.criteriaOverrides ?? {};
  return {
    minWeeksInArc: o.minWeeksInArc ?? DEFAULT_UNLOCK_CRITERIA.minWeeksInArc,
    minSessionsLogged: o.minSessionsLogged ?? DEFAULT_UNLOCK_CRITERIA.minSessionsLogged,
    minCompletionRatePercent:
      o.minCompletionRatePercent ?? DEFAULT_UNLOCK_CRITERIA.minCompletionRatePercent,
    minTargetSetsRatePercent:
      o.minTargetSetsRatePercent ?? DEFAULT_UNLOCK_CRITERIA.minTargetSetsRatePercent,
    maxAverageEffort: o.maxAverageEffort ?? DEFAULT_UNLOCK_CRITERIA.maxAverageEffort,
    minPainFreeDays: o.minPainFreeDays ?? DEFAULT_UNLOCK_CRITERIA.minPainFreeDays,
  };
}

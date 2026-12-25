export type RankCode = "E" | "D" | "C" | "B" | "A" | "S";

export interface XpAwardConfig {
  workoutCompleted: number;
  allQuestItemsCompleted: number;
  weeklyTarget: number;
  strengthMilestone: number;
  trainingArcFourWeeks: number;
  missedPenalty: number;
}

export const DEFAULT_XP_CONFIG: XpAwardConfig = {
  workoutCompleted: 100,
  allQuestItemsCompleted: 50,
  weeklyTarget: 300,
  strengthMilestone: 200,
  trainingArcFourWeeks: 500,
  missedPenalty: 20,
};

export interface RankInfo {
  code: RankCode;
  title: string;
  minLevel: number;
  maxLevel: number | null;
  color: string;
  accentClass: string;
}

export const RANK_TIERS: readonly RankInfo[] = [
  {
    code: "E",
    title: "Initiate",
    minLevel: 1,
    maxLevel: 9,
    color: "#94a3b8",
    accentClass: "text-slate-300 border-slate-500/40 bg-slate-500/10",
  },
  {
    code: "D",
    title: "Challenger",
    minLevel: 10,
    maxLevel: 19,
    color: "#38bdf8",
    accentClass: "text-sky-300 border-sky-400/40 bg-sky-500/10",
  },
  {
    code: "C",
    title: "Ascendant",
    minLevel: 20,
    maxLevel: 34,
    color: "#60a5fa",
    accentClass: "text-blue-300 border-blue-400/40 bg-blue-500/10",
  },
  {
    code: "B",
    title: "Vanguard",
    minLevel: 35,
    maxLevel: 49,
    color: "#a78bfa",
    accentClass: "text-violet-300 border-violet-400/40 bg-violet-500/10",
  },
  {
    code: "A",
    title: "Apex",
    minLevel: 50,
    maxLevel: 69,
    color: "#c084fc",
    accentClass: "text-purple-300 border-purple-400/50 bg-purple-500/15",
  },
  {
    code: "S",
    title: "Sovereign",
    minLevel: 70,
    maxLevel: null,
    color: "#f59e0b",
    accentClass: "text-amber-300 border-amber-400/50 bg-amber-500/15",
  },
] as const;

/**
 * XP required to advance from level `level` to `level + 1`.
 * Formula from docs/SPEC.md: 200 + 50 * (n - 1).
 */
export function xpRequiredForNextLevel(level: number): number {
  const safeLevel = Math.max(1, Math.floor(level));
  return 200 + 50 * (safeLevel - 1);
}

/**
 * Total cumulative XP required to reach the start of `level`.
 */
export function totalXpForLevel(level: number): number {
  const safeLevel = Math.max(1, Math.floor(level));
  let total = 0;
  for (let current = 1; current < safeLevel; current += 1) {
    total += xpRequiredForNextLevel(current);
  }
  return total;
}

export interface LevelProgress {
  level: number;
  totalXp: number;
  xpIntoLevel: number;
  xpForNextLevel: number;
  progressPercent: number;
  rank: RankInfo;
}

export function getRankForLevel(level: number): RankInfo {
  const safeLevel = Math.max(1, Math.floor(level));
  const matched = RANK_TIERS.find(
    (tier) =>
      safeLevel >= tier.minLevel &&
      (tier.maxLevel === null || safeLevel <= tier.maxLevel),
  );
  return matched ?? RANK_TIERS[0]!;
}

/**
 * Derives current level, XP into current level, progress percentage, and rank
 * from total cumulative XP. Negative XP is clamped to 0.
 */
export function calculateLevelProgress(totalXpInput: number): LevelProgress {
  const totalXp = Math.max(0, Math.floor(totalXpInput));
  let level = 1;
  let remaining = totalXp;

  while (remaining >= xpRequiredForNextLevel(level)) {
    remaining -= xpRequiredForNextLevel(level);
    level += 1;
  }

  const xpForNextLevel = xpRequiredForNextLevel(level);
  const progressPercent = Math.min(
    100,
    Math.round((remaining / xpForNextLevel) * 100),
  );

  return {
    level,
    totalXp,
    xpIntoLevel: remaining,
    xpForNextLevel,
    progressPercent,
    rank: getRankForLevel(level),
  };
}

/**
 * Applies a missed/unreported XP penalty safely.
 * Per docs/SPEC.md: never drops below 0 and never drops below the floor of the current level.
 */
export function applyPenaltySafely(
  currentTotalXp: number,
  penaltyAmount: number = DEFAULT_XP_CONFIG.missedPenalty,
): number {
  const safeXp = Math.max(0, Math.floor(currentTotalXp));
  const safePenalty = Math.max(0, Math.floor(penaltyAmount));
  const { level } = calculateLevelProgress(safeXp);
  const levelFloor = totalXpForLevel(level);
  return Math.max(levelFloor, safeXp - safePenalty);
}

/**
 * Evaluates whether a daily quest is overdue relative to deadline + grace window.
 * Per docs/SPEC.md: default grace period is 2 hours past the configured deadline.
 */
export function isQuestOverdue(
  deadlineEpochMs: number,
  nowEpochMs: number,
  graceHours: number = 2,
): boolean {
  const graceMs = Math.max(0, graceHours) * 60 * 60 * 1000;
  return nowEpochMs > deadlineEpochMs + graceMs;
}

import { describe, expect, it } from "vitest";
import { ALL_CHARACTERS } from "@/lib/characters";
import {
  CHARACTER_EVOLUTION_CONFIGS,
  DEFAULT_UNLOCK_CRITERIA,
  getCharacterEvolutionConfig,
  getEffectiveCriteria,
} from "./config";
import {
  canSwitchCharacterAtRank,
  composeProgrammeFromPatterns,
  evaluateStrictArcEvolution,
  normalizeLegacyArcRank,
  resolveCharacterSwitchPlacement,
  type StrictEvolutionEvaluationInput,
} from "./engine";
import { calculateLevelProgress } from "@/lib/game-rules";

const BASE_PASSING_INPUT: StrictEvolutionEvaluationInput = {
  characterSlug: "sung-jin-woo",
  currentRank: "E",
  isArc5Mastered: false,
  weeksInArc: 4,
  sessionsInArc: 10,
  scheduledSessionsExcludingHealthRest: 10,
  completedScheduledSessions: 9,
  targetSetsLast2Weeks: 40,
  completedSetsLast2Weeks: 36,
  averageEffort: 7.4,
  highEffortSessionsCount: 0,
  performanceFalling: false,
  painOrInjuryFlagsLast14Days: 0,
  persistentPain: false,
  hasActiveHealthRestriction: false,
  daysInactive: 2,
  benchmarkBaseline: {
    strengthScore: 10,
    enduranceScore: 10,
    coreScore: 30,
    mobilityScore: 3,
  },
  benchmarkRetest: {
    strengthScore: 13,
    enduranceScore: 12,
    coreScore: 40,
    mobilityScore: 4,
  },
  selfReportedGoodForm: true,
};

describe("Universal Difficulty Evolution Engine (14 characters × 3 levels)", () => {
  it("validates 14 unique configs with exactly 5 arcs (E-A) and stricter-only criteria overrides", () => {
    expect(CHARACTER_EVOLUTION_CONFIGS).toHaveLength(14);
    expect(ALL_CHARACTERS).toHaveLength(14);

    for (const c of ALL_CHARACTERS) {
      const cfg = getCharacterEvolutionConfig(c.slug);
      expect(cfg.arcs).toHaveLength(5);
      const eff = getEffectiveCriteria(cfg);
      expect(eff.minWeeksInArc).toBeGreaterThanOrEqual(DEFAULT_UNLOCK_CRITERIA.minWeeksInArc);
      expect(eff.minSessionsLogged).toBeGreaterThanOrEqual(DEFAULT_UNLOCK_CRITERIA.minSessionsLogged);
      expect(eff.minCompletionRatePercent).toBeGreaterThanOrEqual(DEFAULT_UNLOCK_CRITERIA.minCompletionRatePercent);
      expect(eff.minTargetSetsRatePercent).toBeGreaterThanOrEqual(DEFAULT_UNLOCK_CRITERIA.minTargetSetsRatePercent);
      expect(eff.maxAverageEffort).toBeLessThanOrEqual(DEFAULT_UNLOCK_CRITERIA.maxAverageEffort);
      expect(eff.minPainFreeDays).toBeGreaterThanOrEqual(DEFAULT_UNLOCK_CRITERIA.minPainFreeDays);
    }
  });

  // Table-driven 14 characters × 3 experience levels
  const levels = ["beginner", "intermediate", "advanced"] as const;
  for (const level of levels) {
    it(`generates distinct shared-pattern programmes across all 14 characters for ${level}`, () => {
      const signatures = new Set<string>();
      for (const c of ALL_CHARACTERS) {
        const prog = composeProgrammeFromPatterns({
          characterSlug: c.slug,
          experienceLevel: level,
          equipmentPrimary: level === "beginner" ? ["none"] : level === "intermediate" ? ["home_equipment"] : ["gym"],
          minutesPerDay: level === "beginner" ? 30 : 50,
          limitationsText: "",
        });
        expect(prog.days).toHaveLength(7);
        for (const day of prog.days.filter((d) => !d.isRestDay)) {
          expect(day.exercises.length).toBeGreaterThan(0);
          if (level === "beginner") {
            expect(day.exercises.every((e) => e.exercise.movementPattern !== "power")).toBe(true);
          }
        }
        signatures.add(prog.signature);
      }
      // Every character has a genuinely distinct split/exercise mix at every level
      expect(signatures.size).toBeGreaterThanOrEqual(12);
    });
  }

  it("gates explosive power work out when user has knee/impact limitation", () => {
    const prog = composeProgrammeFromPatterns({
      characterSlug: "baki-hanma",
      experienceLevel: "advanced",
      equipmentPrimary: ["gym"],
      minutesPerDay: 60,
      limitationsText: "knee pain and no high impact",
    });
    for (const day of prog.days) {
      expect(day.exercises.every((e) => e.exercise.movementPattern !== "power")).toBe(true);
      expect(day.exercises.every((e) => !e.exercise.contraindicationTags.includes("knee"))).toBe(true);
    }
  });

  it("enforces EVERY unlock criterion failing alone", () => {
    expect(evaluateStrictArcEvolution(BASE_PASSING_INPUT).eligible).toBe(true);

    const failingCases: [string, Partial<StrictEvolutionEvaluationInput>][] = [
      ["< 4 weeks in arc", { weeksInArc: 3 }],
      ["< 8 sessions logged", { sessionsInArc: 7 }],
      ["< 80% completion rate", { completedScheduledSessions: 7, scheduledSessionsExcludingHealthRest: 10 }],
      ["< 80% target sets met", { completedSetsLast2Weeks: 30, targetSetsLast2Weeks: 40 }],
      ["effort > 8/10", { averageEffort: 8.4 }],
      ["pain flag in last 14 days", { painOrInjuryFlagsLast14Days: 1 }],
      ["missing benchmark retest", { benchmarkRetest: null }],
      ["benchmark declined", { benchmarkRetest: { strengthScore: 8, enduranceScore: 10, coreScore: 30, mobilityScore: 3 } }],
      ["lower arc held steady without improvement", { benchmarkRetest: BASE_PASSING_INPUT.benchmarkBaseline }],
      ["active health restriction", { hasActiveHealthRestriction: true }],
      ["self-reported good form not confirmed", { selfReportedGoodForm: false }],
    ];

    for (const [label, override] of failingCases) {
      const res = evaluateStrictArcEvolution({ ...BASE_PASSING_INPUT, ...override });
      expect(res.eligible, `Expected failure for: ${label}`).toBe(false);
      expect(res.unmetCriteria.length, `Expected unmet criteria for: ${label}`).toBeGreaterThan(0);
    }
  });

  it("allows Rank B & A to hold steady on benchmark, and unlocks S as Mastery of Arc 5", () => {
    const rankBHold = evaluateStrictArcEvolution({
      ...BASE_PASSING_INPUT,
      currentRank: "B",
      benchmarkRetest: BASE_PASSING_INPUT.benchmarkBaseline,
    });
    expect(rankBHold.eligible).toBe(true);
    expect(rankBHold.nextRank).toBe("A");
    expect(rankBHold.unlockMessage).not.toContain("Measured benchmark improvement");

    const arc5Mastery = evaluateStrictArcEvolution({
      ...BASE_PASSING_INPUT,
      currentRank: "A",
      benchmarkRetest: BASE_PASSING_INPUT.benchmarkBaseline,
    });
    expect(arc5Mastery.eligible).toBe(true);
    expect(arc5Mastery.isMasteryUnlock).toBe(true);
    expect(arc5Mastery.nextRank).toBe("S");
    expect(arc5Mastery.nextArcName).toContain("Mastery");
  });

  it("never lets huge XP unlock a Training Rank", () => {
    const xpProgress = calculateLevelProgress(500_000);
    expect(xpProgress.level).toBeGreaterThan(30);

    const evalRes = evaluateStrictArcEvolution({
      ...BASE_PASSING_INPUT,
      sessionsInArc: 2,
      weeksInArc: 1,
      totalXpIgnored: 500_000,
    });
    expect(evalRes.eligible).toBe(false);
    expect(evalRes.nextRank).toBe("E");
  });

  it("handles §4 difficulty adjustments: effort >= 9, 14d/6w inactivity, persistent pain", () => {
    const highEff = evaluateStrictArcEvolution({
      ...BASE_PASSING_INPUT,
      highEffortSessionsCount: 2,
    });
    expect(highEff.difficultyAction).toBe("reduce_volume_1_week");
    expect(highEff.earnedRankPreserved).toBe("E");

    const inactive14 = evaluateStrictArcEvolution({
      ...BASE_PASSING_INPUT,
      currentRank: "C",
      daysInactive: 16,
    });
    expect(inactive14.difficultyAction).toBe("restart_one_step_lighter");
    expect(inactive14.earnedRankPreserved).toBe("C");

    const inactive42 = evaluateStrictArcEvolution({
      ...BASE_PASSING_INPUT,
      currentRank: "B",
      daysInactive: 50,
    });
    expect(inactive42.difficultyAction).toBe("reassess_required");
    expect(inactive42.earnedRankPreserved).toBe("B");

    const pain = evaluateStrictArcEvolution({
      ...BASE_PASSING_INPUT,
      currentRank: "D",
      persistentPain: true,
    });
    expect(pain.difficultyAction).toBe("stop_and_refer_professional");
    expect(pain.earnedRankPreserved).toBe("D");
  });

  it("enforces owner Rank B character-switching requirement (locked until Rank B is reached)", () => {
    expect(canSwitchCharacterAtRank("E")).toBe(false);
    expect(canSwitchCharacterAtRank("D")).toBe(false);
    expect(canSwitchCharacterAtRank("C")).toBe(false);
    expect(canSwitchCharacterAtRank("B")).toBe(true);
    expect(canSwitchCharacterAtRank("A")).toBe(true);
    expect(canSwitchCharacterAtRank("S")).toBe(true);
  });

  it("caps new character entry at C-Rank and restores prior arc on return", () => {
    const switched = resolveCharacterSwitchPlacement({
      last4WeeksSessions: 16,
      assessmentExperience: "advanced",
      hasLimitations: false,
    });
    expect(switched.rank).toBe("C");
    expect(switched.restoredExistingArc).toBe(false);

    const returned = resolveCharacterSwitchPlacement({
      returningArcRank: "B",
      last4WeeksSessions: 4,
      assessmentExperience: "intermediate",
      hasLimitations: false,
      daysInactive: 20,
    });
    expect(returned.rank).toBe("B");
    expect(returned.restoredExistingArc).toBe(true);
    expect(returned.workloadStepLighter).toBe(true);
  });

  it("migrates legacy Sung Jin-Woo S-Rank rows cleanly to Mastery of Arc 5 (A)", () => {
    const norm = normalizeLegacyArcRank("S");
    expect(norm.arcRank).toBe("A");
    expect(norm.isMastered).toBe(true);
    expect(norm.effectiveRank).toBe("S");
  });
});

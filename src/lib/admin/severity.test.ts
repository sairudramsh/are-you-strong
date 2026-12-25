import { describe, expect, it } from "vitest";
import { buildCharacterSeverityReports } from "./severity";

describe("admin character severity reports", () => {
  it("generates complete severity metrics and last-day breakdowns for all 14 characters", () => {
    const reports = buildCharacterSeverityReports();
    expect(reports).toHaveLength(14);
    expect(reports.filter((r) => r.genderLibrary === "male")).toHaveLength(6);
    expect(reports.filter((r) => r.genderLibrary === "female")).toHaveLength(8);

    for (const r of reports) {
      expect(r.trainingDaysCount + r.restDaysCount).toBe(7);
      expect(r.totalExerciseSlots).toBeGreaterThan(0);
      expect(r.totalSetsPerWeek).toBeGreaterThan(0);
      expect(r.averageSeverityScore).toBeGreaterThanOrEqual(1);
      expect(r.averageSeverityScore).toBeLessThanOrEqual(3);
      expect(r.lastTrainingDay.exercises.length).toBeGreaterThan(0);
      expect(r.lastPlanDay.dayNumber).toBe(7);
      expect(r.roadmap.phases).toHaveLength(4);
      expect(r.roadmap.monthsByLevel.beginner).toBeGreaterThan(
        r.roadmap.monthsByLevel.advanced,
      );
      expect(r.roadmap.finalDayByLevel.intermediate).toBe(
        r.roadmap.monthsByLevel.intermediate * 30,
      );
      // Complexity ramps up from Phase 1 starter to Phase 3 peak
      expect(r.roadmap.phases[0]!.complexityScore).toBeLessThanOrEqual(
        r.roadmap.phases[2]!.complexityScore,
      );
    }

    const toji = reports.find((r) => r.characterSlug === "toji-fushiguro")!;
    const saitama = reports.find((r) => r.characterSlug === "saitama")!;
    expect(toji.averageSeverityScore).toBeGreaterThan(
      saitama.averageSeverityScore,
    );
  });
});

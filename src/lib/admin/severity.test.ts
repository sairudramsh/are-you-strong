import { describe, expect, it } from "vitest";
import { buildCharacterSeverityReports } from "./severity";

describe("admin character severity reports", () => {
  it("generates complete severity metrics and last-day breakdowns for all 6 characters", () => {
    const reports = buildCharacterSeverityReports();
    expect(reports).toHaveLength(6);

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
    }

    const toji = reports.find((r) => r.characterSlug === "toji-fushiguro")!;
    const saitama = reports.find((r) => r.characterSlug === "saitama")!;
    expect(toji.averageSeverityScore).toBeGreaterThan(
      saitama.averageSeverityScore,
    );
  });
});

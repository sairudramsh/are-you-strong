import { describe, expect, it } from "vitest";
import { CHARACTERS, FEMALE_CHARACTERS, getCharactersByLibrary } from "../characters";
import { generateWorkoutPlan } from "../workouts/engine";
import {
  adaptWorkoutForHealthCheckIn,
  estimateOptionalCycleDay,
  resolveCharacterLibrary,
} from "./recovery";

describe("gender-based character filtering & female library", () => {
  it("keeps male (6) and female (8) character libraries cleanly separated", () => {
    expect(CHARACTERS).toHaveLength(6);
    expect(FEMALE_CHARACTERS).toHaveLength(8);
    expect(getCharactersByLibrary("male")).toHaveLength(6);
    expect(getCharactersByLibrary("female")).toHaveLength(8);
    expect(getCharactersByLibrary("all")).toHaveLength(14);
  });

  it("filters strictly by user gender or explicit inclusive preference", () => {
    expect(resolveCharacterLibrary("male", null)).toBe("male");
    expect(resolveCharacterLibrary("female", null)).toBe("female");
    expect(resolveCharacterLibrary("non_binary", "female")).toBe("female");
    expect(resolveCharacterLibrary("prefer_not_to_say", "male")).toBe("male");
    expect(resolveCharacterLibrary("other", null)).toBe("all");
  });

  it("generates Mikasa Ackerman's dedicated workout programme", () => {
    const plan = generateWorkoutPlan({
      characterSlug: "mikasa-ackerman",
      experienceLevel: "intermediate",
      phaseNumber: 2,
      equipmentPrimary: ["gym"],
      minutesPerDay: 60,
      trainingDays: [1, 2, 3, 4, 5, 6],
    });
    expect(plan.planName).toContain("Crimson Scout");
    expect(plan.days[0]!.title).toBe("Full-Body Strength");
    expect(plan.days[1]!.title).toContain("Cardio");
  });
});

describe("health-aware workout adaptation engine", () => {
  it("allows normal workout when feeling normal", () => {
    const res = adaptWorkoutForHealthCheckIn({
      symptoms: ["feeling_normal"],
      severity: "none",
      energyLevel: 4,
      preferredAdjustment: "continue",
    });
    expect(res.action).toBe("continue");
    expect(res.prescribeExercises).toBe(true);
    expect(res.penaltyFreeRest).toBe(false);
  });

  it("offers normal or slightly reduced options for mild discomfort", () => {
    const keepGoing = adaptWorkoutForHealthCheckIn({
      symptoms: ["mild_cramps"],
      severity: "mild",
      energyLevel: 3,
      preferredAdjustment: "continue",
    });
    expect(keepGoing.action).toBe("continue");

    const lighter = adaptWorkoutForHealthCheckIn({
      symptoms: ["mild_cramps"],
      severity: "mild",
      energyLevel: 3,
      preferredAdjustment: "reduce_intensity",
    });
    expect(lighter.action).toBe("reduced");
    expect(lighter.setReduction).toBe(1);
  });

  it("schedules zero-penalty recovery when user reports moderate cramps and requests rest", () => {
    const res = adaptWorkoutForHealthCheckIn({
      symptoms: ["moderate_cramps"],
      severity: "moderate",
      energyLevel: 2,
      preferredAdjustment: "recovery_day",
    });
    expect(res.action).toBe("recovery_day");
    expect(res.penaltyFreeRest).toBe(true);
    expect(res.prescribeExercises).toBe(false);
  });

  it("stops strenuous exercise and shows medical notice on severe pain or dizziness", () => {
    const severe = adaptWorkoutForHealthCheckIn({
      symptoms: ["severe_cramps"],
      severity: "severe",
      energyLevel: 1,
      preferredAdjustment: "continue",
    });
    expect(severe.action).toBe("stop_and_seek_care");
    expect(severe.prescribeExercises).toBe(false);
    expect(severe.penaltyFreeRest).toBe(true);
    expect(severe.medicalNotice).toBeTruthy();

    const dizzy = adaptWorkoutForHealthCheckIn({
      symptoms: ["dizziness_weakness"],
      severity: "moderate",
      energyLevel: 2,
      preferredAdjustment: "continue",
    });
    expect(dizzy.action).toBe("stop_and_seek_care");
    expect(dizzy.prescribeExercises).toBe(false);
  });

  it("offers low-stimulation mobility/rest option for migraine or headache", () => {
    const res = adaptWorkoutForHealthCheckIn({
      symptoms: ["headache_migraine"],
      severity: "moderate",
      energyLevel: 2,
      preferredAdjustment: "reduce_intensity",
    });
    expect(res.action).toBe("mobility_only");
    expect(res.penaltyFreeRest).toBe(true);
    expect(res.suggestedExercises.length).toBeGreaterThan(0);
  });

  it("returns null cycle estimate when tracking is disabled or opted out", () => {
    expect(
      estimateOptionalCycleDay({
        trackingEnabled: false,
        trackingStatus: "prefer_not_to_share",
      }),
    ).toBeNull();

    const est = estimateOptionalCycleDay({
      trackingEnabled: true,
      trackingStatus: "experiences_periods",
      lastPeriodStart: "2026-12-01",
      averageCycleLength: 28,
      referenceDateStr: "2026-12-10",
    });
    expect(est?.dayNumber).toBe(10);
    expect(est?.disclaimer.toLowerCase()).toContain("not a confirmed date");
  });
});

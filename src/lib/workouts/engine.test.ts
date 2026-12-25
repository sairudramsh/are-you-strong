import { describe, expect, it } from "vitest";
import { CHARACTER_WORKOUT_TEMPLATES } from "./templates";
import {
  evaluateProgression,
  generateWorkoutPlan,
} from "./engine";

describe("workout engine", () => {
  it("ensures all 6 character templates differ in weekly structure and exercise selection", () => {
    expect(CHARACTER_WORKOUT_TEMPLATES).toHaveLength(6);
    const signatures = new Set(
      CHARACTER_WORKOUT_TEMPLATES.map((t) =>
        t.days
          .map(
            (d) =>
              `${d.title}:${d.slots.map((s) => s.preferredExerciseSlug).join(",")}`,
          )
          .join("|"),
      ),
    );
    expect(signatures.size).toBe(6);
  });

  it("substitutes equipment automatically for no-equipment users", () => {
    const plan = generateWorkoutPlan({
      characterSlug: "toji-fushiguro",
      experienceLevel: "intermediate",
      equipmentPrimary: ["none"],
      minutesPerDay: 60,
      trainingDays: [1, 2, 3, 5, 6],
    });

    const allExercises = plan.days.flatMap((d) => d.exercises.map((e) => e.exercise));
    expect(allExercises.length).toBeGreaterThan(0);
    for (const ex of allExercises) {
      expect(ex.equipmentRequired).toEqual(["none"]);
    }
  });

  it("supports conditional home equipment details (e.g., dumbbells + pull_up_bar)", () => {
    const plan = generateWorkoutPlan({
      characterSlug: "roronoa-zoro",
      experienceLevel: "intermediate",
      equipmentPrimary: ["home_equipment"],
      homeEquipmentDetails: ["dumbbells", "pull_up_bar"],
      minutesPerDay: 60,
      trainingDays: [1, 2, 3, 5, 6],
    });

    const slugs = plan.days.flatMap((d) => d.exercises.map((e) => e.exercise.slug));
    expect(slugs).toContain("pull-up");
    expect(slugs).toContain("dumbbell-row");
  });

  it("filters contraindicated and excluded exercises and reports dropped slots honestly", () => {
    const plan = generateWorkoutPlan({
      characterSlug: "baki-hanma",
      experienceLevel: "beginner",
      equipmentPrimary: ["none"],
      minutesPerDay: 45,
      trainingDays: [1, 2, 3, 5],
      injuriesAndLimitationsText: "shoulder pain and knee injury",
      excludedExercises: ["brisk-walk"],
    });

    const active = plan.days.flatMap((d) => d.exercises.map((e) => e.exercise));
    for (const ex of active) {
      expect(ex.contraindicationTags).not.toContain("shoulder");
      expect(ex.contraindicationTags).not.toContain("knee");
      expect(ex.slug).not.toBe("brisk-walk");
    }
    expect(plan.droppedSlots.length).toBeGreaterThan(0);
  });

  it("enforces gentle activity only when medical clearance is required but unconfirmed", () => {
    const plan = generateWorkoutPlan({
      characterSlug: "baki-hanma",
      experienceLevel: "advanced",
      equipmentPrimary: ["gym"],
      minutesPerDay: 60,
      trainingDays: [1, 3, 5],
      medicalClearanceRequired: true,
      medicalClearanceConfirmed: false,
    });

    expect(plan.gentleActivityOnly).toBe(true);
    expect(plan.experienceApplied).toBe("beginner");
    for (const ex of plan.days.flatMap((d) => d.exercises.map((e) => e.exercise))) {
      expect(ex.isGentleSafe).toBe(true);
    }
  });

  it("never lets character difficulty override a beginner user's level", () => {
    const plan = generateWorkoutPlan({
      characterSlug: "toji-fushiguro", // Hard character
      experienceLevel: "beginner",
      equipmentPrimary: ["gym"],
      minutesPerDay: 60,
      trainingDays: [1, 2, 3, 5],
    });

    expect(plan.experienceApplied).toBe("beginner");
    for (const ex of plan.days.flatMap((d) => d.exercises.map((e) => e.exercise))) {
      expect(ex.difficulty).toBe("beginner");
    }
  });

  it("fits workout slots inside tight daily time budgets", () => {
    const plan = generateWorkoutPlan({
      characterSlug: "sung-jin-woo",
      experienceLevel: "intermediate",
      equipmentPrimary: ["gym"],
      minutesPerDay: 20,
      trainingDays: [1, 2, 3, 5, 6],
    });

    for (const day of plan.days) {
      if (!day.isRestDay) {
        expect(day.estimatedMinutes).toBeLessThanOrEqual(20);
      }
    }
    expect(plan.droppedSlots.length).toBeGreaterThan(0);
  });

  it("stops progression immediately on pain flags and holds/reduces on high difficulty", () => {
    expect(
      evaluateProgression({
        targetsMet: true,
        difficultyRating: 5,
        painFlag: true,
      }).action,
    ).toBe("stop_and_check");

    expect(
      evaluateProgression({
        targetsMet: true,
        difficultyRating: 9,
        painFlag: false,
      }).action,
    ).toBe("reduce");

    expect(
      evaluateProgression({
        targetsMet: true,
        difficultyRating: 6,
        painFlag: false,
      }).action,
    ).toBe("progress");

    expect(
      evaluateProgression({
        targetsMet: false,
        difficultyRating: 7,
        painFlag: false,
      }).action,
    ).toBe("hold");
  });

  it("ramps exercise complexity progressively from Phase 1 starter to Phase 3 peak", () => {
    const phase1 = generateWorkoutPlan({
      characterSlug: "toji-fushiguro",
      experienceLevel: "beginner",
      phaseNumber: 1,
      isPhasePreview: true,
      equipmentPrimary: ["gym"],
      minutesPerDay: 60,
      trainingDays: [1, 2, 3, 5, 6],
    });
    const phase2 = generateWorkoutPlan({
      characterSlug: "toji-fushiguro",
      experienceLevel: "beginner",
      phaseNumber: 2,
      isPhasePreview: true,
      equipmentPrimary: ["gym"],
      minutesPerDay: 60,
      trainingDays: [1, 2, 3, 5, 6],
    });
    const phase3 = generateWorkoutPlan({
      characterSlug: "toji-fushiguro",
      experienceLevel: "beginner",
      phaseNumber: 3,
      isPhasePreview: true,
      equipmentPrimary: ["gym"],
      minutesPerDay: 60,
      trainingDays: [1, 2, 3, 5, 6],
    });

    expect(phase1.complexityScore).toBeLessThan(phase2.complexityScore);
    expect(phase2.complexityScore).toBeLessThan(phase3.complexityScore);
    // Phase 1 must start strictly with beginner movements
    for (const ex of phase1.days.flatMap((d) => d.exercises.map((e) => e.exercise))) {
      expect(ex.difficulty).toBe("beginner");
    }
    // Phase 3 unlocks advanced compound lifts
    const p3Slugs = phase3.days.flatMap((d) => d.exercises.map((e) => e.exercise.slug));
    expect(p3Slugs).toContain("barbell-back-squat");
    expect(p3Slugs).toContain("weighted-pull-up");
  });
});

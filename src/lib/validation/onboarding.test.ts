import { describe, expect, it } from "vitest";
import {
  normalizeCommaList,
  requiresMedicalClearance,
  step1BodySchema,
  step3HealthSchema,
  step5EquipmentSchema,
  step8NutritionSchema,
} from "./onboarding";

describe("onboarding validation & safety rules", () => {
  it("enforces 18+ age and realistic body measurements", () => {
    expect(
      step1BodySchema.safeParse({ age: 17, height_cm: 175, weight_kg: 70 })
        .success,
    ).toBe(false);
    expect(
      step1BodySchema.safeParse({ age: 22, height_cm: 175, weight_kg: 70 })
        .success,
    ).toBe(true);
    expect(
      step1BodySchema.safeParse({ age: 22, height_cm: 60, weight_kg: 70 })
        .success,
    ).toBe(false);
  });

  it("flags medical clearance whenever any health screening item is positive", () => {
    expect(
      requiresMedicalClearance({
        chestPain: false,
        fainting: false,
        heartOrBloodPressure: false,
        pregnancy: false,
        doctorAdvisedAgainstExercise: false,
      }),
    ).toBe(false);

    expect(
      requiresMedicalClearance({
        chestPain: false,
        fainting: true,
        heartOrBloodPressure: false,
        pregnancy: false,
        doctorAdvisedAgainstExercise: false,
      }),
    ).toBe(true);

    expect(requiresMedicalClearance({ pregnancy: true })).toBe(true);
  });

  it("requires explicit health data consent before saving step 3", () => {
    expect(
      step3HealthSchema.safeParse({
        health_data_consent: false,
        health_screening: {
          chestPain: false,
          fainting: false,
          heartOrBloodPressure: false,
          pregnancy: false,
          doctorAdvisedAgainstExercise: false,
        },
      }).success,
    ).toBe(false);
  });

  it("requires at least one equipment choice and non-negative INR budget", () => {
    expect(step5EquipmentSchema.safeParse({ equipment: [] }).success).toBe(false);
    expect(step5EquipmentSchema.safeParse({ equipment: ["none"] }).success).toBe(true);
    expect(
      step8NutritionSchema.safeParse({
        diet_type: "vegetarian",
        daily_budget_inr: -50,
        cooking_facilities: "stove",
        living_situation: "home",
      }).success,
    ).toBe(false);
  });

  it("normalizes comma-separated lists safely", () => {
    expect(normalizeCommaList(" peanuts , dairy,,  soy  ")).toEqual([
      "peanuts",
      "dairy",
      "soy",
    ]);
  });
});

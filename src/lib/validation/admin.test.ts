import { describe, expect, it } from "vitest";
import {
  achievementCreateSchema,
  characterUpdateSchema,
  exerciseCreateSchema,
  foodCreateSchema,
  parseCsvTags,
} from "./admin";

describe("admin validation schemas", () => {
  it("accepts valid exercise creation input and rejects bad slugs", () => {
    const valid = exerciseCreateSchema.safeParse({
      slug: "incline-db-row",
      name: "Incline Dumbbell Row",
      category: "strength",
      movement_pattern: "horizontal_pull",
      difficulty: "intermediate",
      equipment_required: "dumbbells, bench",
      primary_muscles: "lats, mid back",
      contraindication_tags: "lower_back",
      instructions: "Chest supported on bench, row dumbbells smoothly to ribs.",
    });
    expect(valid.success).toBe(true);

    const invalid = exerciseCreateSchema.safeParse({
      slug: "Bad Slug!",
      name: "X",
      category: "strength",
      movement_pattern: "push",
      difficulty: "beginner",
      primary_muscles: "chest",
      instructions: "short",
    });
    expect(invalid.success).toBe(false);
  });

  it("validates character difficulty ranges and food macros safely", () => {
    const badChar = characterUpdateSchema.safeParse({
      id: "123e4567-e89b-12d3-a456-426614174000",
      name: "Saitama",
      programme_difficulty: "Beginner",
      difficulty_level: 9, // max 5
      emphasis_summary: "Bodyweight base",
      is_active: true,
    });
    expect(badChar.success).toBe(false);

    const badFood = foodCreateSchema.safeParse({
      name: "Oats",
      source_citation: "IFCT 2017",
      diet_type: "vegan",
      serving_grams: 100,
      kcal: -50, // negative blocked
      protein_g: 12,
      carbs_g: 60,
      fat_g: 7,
      estimated_cost_inr: 15,
    });
    expect(badFood.success).toBe(false);
  });

  it("caps achievement XP bonuses and normalizes CSV tags", () => {
    const badAch = achievementCreateSchema.safeParse({
      slug: "huge-xp",
      title: "Too Much XP",
      description: "Testing cap",
      xp_bonus: 99999,
    });
    expect(badAch.success).toBe(false);

    expect(parseCsvTags(" Dumbbells , Bench , , Yoga_Mat ")).toEqual([
      "dumbbells",
      "bench",
      "yoga_mat",
    ]);
  });
});

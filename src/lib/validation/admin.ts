import { z } from "zod";

export const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const characterUpdateSchema = z.object({
  id: z.string().uuid(),
  name: z.string().trim().min(2).max(60),
  programme_difficulty: z.enum(["Beginner", "Intermediate", "Advanced"]),
  difficulty_level: z.coerce.number().int().min(1).max(5),
  emphasis_summary: z.string().trim().min(4).max(160),
  is_active: z.boolean(),
});

export const exerciseCreateSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(3)
    .max(64)
    .regex(SLUG_REGEX, "Slug must be lowercase letters, numbers, and hyphens."),
  name: z.string().trim().min(3).max(80),
  category: z.enum([
    "strength",
    "cardio",
    "mobility",
    "flexibility",
    "core",
    "recovery",
  ]),
  movement_pattern: z.string().trim().min(2).max(40),
  difficulty: z.enum(["beginner", "intermediate", "advanced"]),
  equipment_required: z.string().trim().default("none"),
  primary_muscles: z.string().trim().min(2).max(120),
  contraindication_tags: z.string().trim().default(""),
  instructions: z.string().trim().min(8).max(400),
});

export const exerciseQuickUpdateSchema = z.object({
  id: z.string().uuid(),
  difficulty: z.enum(["beginner", "intermediate", "advanced"]),
  is_active: z.boolean(),
});

export const foodCreateSchema = z.object({
  name: z.string().trim().min(2).max(80),
  source_citation: z.string().trim().min(3).max(120),
  diet_type: z.enum(["vegan", "vegetarian", "eggetarian", "non_vegetarian"]),
  serving_grams: z.coerce.number().positive().max(2000),
  kcal: z.coerce.number().min(0).max(5000),
  protein_g: z.coerce.number().min(0).max(500),
  carbs_g: z.coerce.number().min(0).max(500),
  fat_g: z.coerce.number().min(0).max(500),
  estimated_cost_inr: z.coerce.number().min(0).max(5000),
  allergens: z.string().trim().default(""),
});

export const foodUpdateSchema = z.object({
  id: z.string().uuid(),
  kcal: z.coerce.number().min(0).max(5000),
  estimated_cost_inr: z.coerce.number().min(0).max(5000),
});

export const achievementCreateSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(3)
    .max(64)
    .regex(SLUG_REGEX, "Slug must be lowercase letters, numbers, and hyphens."),
  title: z.string().trim().min(3).max(80),
  description: z.string().trim().min(6).max(200),
  xp_bonus: z.coerce.number().int().min(0).max(2500),
});

export const gameConfigUpdateSchema = z.object({
  key: z.string().trim().min(2).max(64),
  valueJson: z.string().trim().min(1),
  description: z.string().trim().max(200).optional(),
});

export function parseCsvTags(input: string): string[] {
  return input
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

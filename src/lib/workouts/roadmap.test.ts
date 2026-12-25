import { describe, expect, it } from "vitest";
import { CHARACTERS } from "../characters";
import { generateCharacterRoadmap } from "./roadmap";

describe("multi-month character roadmap generator", () => {
  it("builds distinct 4-phase contiguous month-by-month roadmaps for all 6 characters", () => {
    const arcTitles = new Set<string>();

    for (const c of CHARACTERS) {
      const roadmap = generateCharacterRoadmap({
        characterSlug: c.slug,
        experienceLevel: "intermediate",
        equipmentPrimary: ["gym"],
        minutesPerDay: 60,
        trainingDaysCount: 5,
      });

      arcTitles.add(roadmap.arcTitle);
      expect(roadmap.phases).toHaveLength(4);
      expect(roadmap.months).toHaveLength(roadmap.estimatedMonths);
      expect(roadmap.rangeMinMonths).toBeLessThan(roadmap.estimatedMonths);
      expect(roadmap.rangeMaxMonths).toBeGreaterThan(roadmap.estimatedMonths);

      // Verify contiguous month numbering 1..estimatedMonths
      roadmap.months.forEach((m, idx) => {
        expect(m.monthNumber).toBe(idx + 1);
      });
      // Verify phases cover exact span without gaps
      expect(roadmap.phases[0]!.startMonth).toBe(1);
      expect(roadmap.phases[roadmap.phases.length - 1]!.endMonth).toBe(
        roadmap.estimatedMonths,
      );
    }

    expect(arcTitles.size).toBe(6);
  });

  it("extends timeline realistically for beginners, low frequency, and unconfirmed medical clearance", () => {
    const advanced = generateCharacterRoadmap({
      characterSlug: "toji-fushiguro",
      experienceLevel: "advanced",
      equipmentPrimary: ["gym"],
      minutesPerDay: 60,
      trainingDaysCount: 5,
    });
    const beginner = generateCharacterRoadmap({
      characterSlug: "toji-fushiguro",
      experienceLevel: "beginner",
      equipmentPrimary: ["none"],
      minutesPerDay: 30,
      trainingDaysCount: 2,
      medicalClearanceRequired: true,
      medicalClearanceConfirmed: false,
      bodyTendency: "hard_gainer",
    });

    expect(beginner.estimatedMonths).toBeGreaterThan(advanced.estimatedMonths);
    expect(beginner.gentleRampActive).toBe(true);
    expect(beginner.months[0]!.effortTarget).toContain("Gentle");
    expect(beginner.equipmentTierLabel).toBe("Bodyweight Progression");
  });

  it("never prescribes a deficit note for underweight BMI", () => {
    const roadmap = generateCharacterRoadmap({
      characterSlug: "sung-jin-woo",
      experienceLevel: "beginner",
      heightCm: 175,
      weightKg: 52, // BMI ~17.0
      equipmentPrimary: ["home_equipment"],
      homeEquipmentDetails: ["dumbbells"],
      minutesPerDay: 45,
      trainingDaysCount: 4,
      bodyTendency: "hard_gainer",
    });

    expect(roadmap.bmi).not.toBeNull();
    expect(roadmap.bmi!).toBeLessThan(18.5);
    expect(roadmap.bmiCategoryNote.toLowerCase()).toContain("no deficit");
    expect(roadmap.phases[0]!.nutritionNote.toLowerCase()).toContain("never a calorie cut");
  });
});

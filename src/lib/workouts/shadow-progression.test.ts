import { describe, expect, it } from "vitest";
import { ALL_CHARACTERS } from "@/lib/characters";
import {
  buildAdaptiveDailyMission,
  computeInitialRankForCharacterSwitch,
  evaluateFitnessBaseline,
  evaluateWeeklyEvolution,
  getCharacterNotificationProfile,
  getTrainingArcsForCharacter,
} from "./shadow-progression";

describe("Shadow Monarch Progressive Training & Difficulty Evolution", () => {
  it("defines unique 6-stage E->S training arcs for all 14 characters", () => {
    for (const c of ALL_CHARACTERS) {
      const arcs = getTrainingArcsForCharacter(c.slug);
      expect(arcs).toHaveLength(6);
      expect(arcs.map((a) => a.rank)).toEqual(["E", "D", "C", "B", "A", "S"]);
      for (const a of arcs) {
        expect(a.arcName.length).toBeGreaterThan(3);
        expect(a.objectives.length).toBeGreaterThan(0);
      }
    }
    const jinWooArcs = getTrainingArcsForCharacter("sung-jin-woo");
    expect(jinWooArcs[0]?.arcName).toBe("Awakening Arc");
    expect(jinWooArcs[1]?.arcName).toBe("Shadow Soldier Arc");
    expect(jinWooArcs[3]?.arcName).toBe("Shadow Monarch Arc");
  });

  it("Case A: Beginner with no equipment and limited time starts safely at E-Rank Foundation", () => {
    const baseline = evaluateFitnessBaseline({
      pushScore: 1,
      pullScore: 1,
      lowerBodyScore: 2,
      coreScore: 2,
      cardioScore: 2,
      mobilityScore: 2,
      experienceLevel: "beginner",
    });
    expect(baseline.computedHunterRank).toBe("E");
    expect(baseline.computedTier).toBe("foundation");

    const mission = buildAdaptiveDailyMission({
      characterSlug: "sung-jin-woo",
      dayOfWeek: 1,
      experienceLevel: "beginner",
      currentRank: "E",
      equipmentPrimary: ["none"],
      minutesPerDay: 25,
      trainingDays: [1, 3, 5],
    });
    expect(mission.questLabel).toBe("Shadow Strength Quest");
    expect(mission.targetRpe).toContain("RPE 6–7");
    expect(mission.plan.days[0]!.estimatedMinutes).toBeLessThanOrEqual(30);
  });

  it("Case B & C: Intermediate dumbbells vs Advanced full gym generate tailored programmes", () => {
    const inter = buildAdaptiveDailyMission({
      characterSlug: "sung-jin-woo",
      dayOfWeek: 1,
      experienceLevel: "intermediate",
      currentRank: "D",
      equipmentPrimary: ["home_equipment"],
      homeEquipmentDetails: ["dumbbells"],
      minutesPerDay: 45,
      trainingDays: [1, 2, 4, 5],
    });
    const adv = buildAdaptiveDailyMission({
      characterSlug: "sung-jin-woo",
      dayOfWeek: 1,
      experienceLevel: "advanced",
      currentRank: "B",
      equipmentPrimary: ["gym"],
      minutesPerDay: 60,
      trainingDays: [1, 2, 3, 5, 6],
    });
    expect(inter.difficultyStatus).toBe("developing");
    expect(adv.difficultyStatus).toBe("challenging");
    expect(adv.targetRpe).toContain("RPE 7–8");
  });

  it("Case D: Mobility limitations force safe E-Rank Foundation starting tier", () => {
    const baseline = evaluateFitnessBaseline({
      pushScore: 4,
      pullScore: 4,
      lowerBodyScore: 3,
      coreScore: 4,
      cardioScore: 4,
      mobilityScore: 2,
      experienceLevel: "advanced",
      hasLimitations: true,
    });
    expect(baseline.computedHunterRank).toBe("E");
    expect(baseline.computedTier).toBe("foundation");
  });

  it("Case E: Low recovery and high fatigue triggers safe deload (reduced volume)", () => {
    const evalRes = evaluateWeeklyEvolution({
      characterSlug: "sung-jin-woo",
      currentRank: "D",
      currentTier: "developing",
      scheduledWorkouts: 4,
      workoutsCompleted: 3,
      setsLogged: 36,
      recoveryDaysTaken: 1,
      avgRpe: 8.8,
      avgFatigue: 4.5,
      avgSoreness: 4.3,
      painFlagsCount: 0,
      hasSevereHealthSymptom: false,
      healthRecoveryRequested: false,
      recentFeedback: "very_challenging",
      strengthImproved: false,
      enduranceImproved: false,
      previousCompletionRate: 75,
    });
    expect(evalRes.readinessVerdict).toBe("deload");
    expect(evalRes.rankUpgradeAvailable).toBe(false);
    expect(evalRes.volumeAdjustmentFactor).toBeLessThan(1);
  });

  it("Case F: Consistent completion and improving performance unlocks single-step rank upgrade (E->D)", () => {
    const evalRes = evaluateWeeklyEvolution({
      characterSlug: "sung-jin-woo",
      currentRank: "E",
      currentTier: "foundation",
      scheduledWorkouts: 4,
      workoutsCompleted: 4,
      setsLogged: 48,
      recoveryDaysTaken: 2,
      avgRpe: 7.2,
      avgFatigue: 2.4,
      avgSoreness: 2.2,
      painFlagsCount: 0,
      hasSevereHealthSymptom: false,
      healthRecoveryRequested: false,
      recentFeedback: "moderate",
      strengthImproved: true,
      enduranceImproved: true,
      previousCompletionRate: 75,
    });
    expect(evalRes.readinessVerdict).toBe("advance");
    expect(evalRes.rankUpgradeAvailable).toBe(true);
    expect(evalRes.eligibleHunterRank).toBe("D");
    expect(evalRes.nextArc?.arcName).toBe("Shadow Soldier Arc");
    expect(evalRes.volumeAdjustmentFactor).toBeLessThanOrEqual(1.1);
  });

  it("Case G: Missed workouts maintain difficulty cleanly without doubling next volume", () => {
    const evalRes = evaluateWeeklyEvolution({
      characterSlug: "sung-jin-woo",
      currentRank: "D",
      currentTier: "developing",
      scheduledWorkouts: 5,
      workoutsCompleted: 1,
      setsLogged: 8,
      recoveryDaysTaken: 0,
      avgRpe: 7,
      avgFatigue: 2.5,
      avgSoreness: 2,
      painFlagsCount: 0,
      hasSevereHealthSymptom: false,
      healthRecoveryRequested: false,
      recentFeedback: "moderate",
      strengthImproved: false,
      enduranceImproved: false,
      previousCompletionRate: 60,
    });
    expect(evalRes.readinessVerdict).toBe("maintain");
    expect(evalRes.volumeAdjustmentFactor).toBe(1.0);
    expect(evalRes.eligibleHunterRank).toBe("D");
  });

  it("Case H: Health-related recovery request or pain flag pauses progression without penalty", () => {
    const healthRes = evaluateWeeklyEvolution({
      characterSlug: "mikasa-ackerman",
      currentRank: "D",
      currentTier: "developing",
      scheduledWorkouts: 4,
      workoutsCompleted: 4,
      setsLogged: 40,
      recoveryDaysTaken: 2,
      avgRpe: 6.5,
      avgFatigue: 2.5,
      avgSoreness: 2,
      painFlagsCount: 0,
      hasSevereHealthSymptom: false,
      healthRecoveryRequested: true,
      recentFeedback: "moderate",
      strengthImproved: true,
      enduranceImproved: true,
      previousCompletionRate: 100,
    });
    expect(healthRes.readinessVerdict).toBe("recover");
    expect(healthRes.rankUpgradeAvailable).toBe(false);

    const painRes = evaluateWeeklyEvolution({
      characterSlug: "sung-jin-woo",
      currentRank: "E",
      currentTier: "foundation",
      scheduledWorkouts: 4,
      workoutsCompleted: 4,
      setsLogged: 48,
      recoveryDaysTaken: 1,
      avgRpe: 7,
      avgFatigue: 2,
      avgSoreness: 2,
      painFlagsCount: 1,
      hasSevereHealthSymptom: false,
      healthRecoveryRequested: false,
      recentFeedback: "moderate",
      strengthImproved: true,
      enduranceImproved: true,
      previousCompletionRate: 75,
    });
    expect(painRes.readinessVerdict).toBe("recover");
    expect(painRes.rankUpgradeAvailable).toBe(false);
  });

  it("gives all 14 characters distinct notifications, quest prefixes, and exact requested arc names", () => {
    const tags = new Set<string>();
    const headlines = new Set<string>();
    const prefixes = new Set<string>();
    for (const c of ALL_CHARACTERS) {
      const notif = getCharacterNotificationProfile(c.slug);
      tags.add(notif.tag);
      headlines.add(notif.unlockHeadline);
      prefixes.add(notif.dailyQuestPrefix);
    }
    expect(tags.size).toBe(14);
    expect(prefixes.size).toBe(14);
    expect(headlines.size).toBeGreaterThanOrEqual(12);

    expect(getTrainingArcsForCharacter("baki-hanma")[0]?.arcName).toBe("Foundation Fighter Arc");
    expect(getTrainingArcsForCharacter("toji-fushiguro")[0]?.arcName).toBe("Predator Awakening");
    expect(getTrainingArcsForCharacter("saitama")[3]?.arcName).toBe("Limit Breaker Arc");
    expect(getTrainingArcsForCharacter("roronoa-zoro")[1]?.arcName).toBe("Sword Warrior Conditioning");
    expect(getTrainingArcsForCharacter("izuku-midoriya")[2]?.arcName).toBe("Full Body Evolution");
    expect(getTrainingArcsForCharacter("mikasa-ackerman")[3]?.arcName).toBe("Elite Soldier Arc");
    expect(getTrainingArcsForCharacter("maki-zenin")[2]?.arcName).toBe("Explosive Power");
    expect(getTrainingArcsForCharacter("nobara-kugisaki")[4]?.arcName).toBe("Resolute Evolution");
    expect(getTrainingArcsForCharacter("erza-scarlet")[2]?.arcName).toBe("Armour Conditioning");
    expect(getTrainingArcsForCharacter("android-18")[0]?.arcName).toBe("System Initialization");
    expect(getTrainingArcsForCharacter("yor-forger")[4]?.arcName).toBe("Silent Predator Arc");
    expect(getTrainingArcsForCharacter("tsunade")[4]?.arcName).toBe("Legendary Strength Arc");
    expect(getTrainingArcsForCharacter("rukia-kuchiki")[4]?.arcName).toBe("Ice Warrior Mastery");
  });

  it("caps entry rank safely when switching characters (never copies S-Rank automatically)", () => {
    const fromSRank = computeInitialRankForCharacterSwitch({
      latestBaselineRank: "S",
      latestBaselineTier: "advanced",
    });
    expect(fromSRank.rank).toBe("C");

    const withLimits = computeInitialRankForCharacterSwitch({
      latestBaselineRank: "C",
      latestBaselineTier: "developing",
      hasLimitations: true,
    });
    expect(withLimits.rank).toBe("E");
    expect(withLimits.tier).toBe("foundation");

    const noBaseline = computeInitialRankForCharacterSwitch({});
    expect(noBaseline.rank).toBe("E");
  });

  it("generates personalized beginner/intermediate/advanced daily missions for male & female characters", () => {
    const mikasaBeg = buildAdaptiveDailyMission({
      characterSlug: "mikasa-ackerman",
      dayOfWeek: 1,
      experienceLevel: "beginner",
      currentRank: "E",
      equipmentPrimary: ["none"],
      minutesPerDay: 30,
      trainingDays: [1, 3, 5],
    });
    expect(mikasaBeg.questLabel).toContain("Soldier Mission");
    expect(mikasaBeg.systemBanner).toContain("SCOUT DISPATCH");

    const erzaAdv = buildAdaptiveDailyMission({
      characterSlug: "erza-scarlet",
      dayOfWeek: 1,
      experienceLevel: "advanced",
      currentRank: "B",
      equipmentPrimary: ["gym"],
      minutesPerDay: 60,
      trainingDays: [1, 2, 4, 5, 6],
    });
    expect(erzaAdv.questLabel).toContain("Knight Quest");
    expect(erzaAdv.systemBanner).toContain("KNIGHT COMMAND");
  });

  it("never awards higher Hunter Rank solely for huge XP without real performance", () => {
    const evalRes = evaluateWeeklyEvolution({
      characterSlug: "sung-jin-woo",
      currentRank: "E",
      currentTier: "foundation",
      scheduledWorkouts: 4,
      workoutsCompleted: 1,
      setsLogged: 4,
      recoveryDaysTaken: 0,
      avgRpe: 9,
      avgFatigue: 3,
      avgSoreness: 2,
      painFlagsCount: 0,
      hasSevereHealthSymptom: false,
      healthRecoveryRequested: false,
      recentFeedback: "very_challenging",
      strengthImproved: false,
      enduranceImproved: false,
      previousCompletionRate: 25,
      totalXpIgnored: 999999,
    });
    expect(evalRes.eligibleHunterRank).toBe("E");
    expect(evalRes.rankUpgradeAvailable).toBe(false);
  });
});

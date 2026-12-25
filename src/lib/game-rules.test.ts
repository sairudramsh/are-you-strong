import { describe, expect, it } from "vitest";
import {
  applyPenaltySafely,
  calculateLevelProgress,
  DEFAULT_XP_CONFIG,
  getRankForLevel,
  isQuestOverdue,
  totalXpForLevel,
  xpRequiredForNextLevel,
} from "./game-rules";

describe("game-rules", () => {
  it("calculates XP required per level using 200 + 50 * (n - 1)", () => {
    expect(xpRequiredForNextLevel(1)).toBe(200);
    expect(xpRequiredForNextLevel(2)).toBe(250);
    expect(xpRequiredForNextLevel(5)).toBe(400);
    expect(xpRequiredForNextLevel(0)).toBe(200);
  });

  it("calculates cumulative XP floors for levels", () => {
    expect(totalXpForLevel(1)).toBe(0);
    expect(totalXpForLevel(2)).toBe(200);
    expect(totalXpForLevel(3)).toBe(450);
    expect(totalXpForLevel(4)).toBe(750);
  });

  it("derives level, progress percent, and rank from total XP", () => {
    const start = calculateLevelProgress(0);
    expect(start.level).toBe(1);
    expect(start.xpIntoLevel).toBe(0);
    expect(start.xpForNextLevel).toBe(200);
    expect(start.progressPercent).toBe(0);
    expect(start.rank.code).toBe("E");

    const midLevelTwo = calculateLevelProgress(325);
    expect(midLevelTwo.level).toBe(2);
    expect(midLevelTwo.xpIntoLevel).toBe(125);
    expect(midLevelTwo.xpForNextLevel).toBe(250);
    expect(midLevelTwo.progressPercent).toBe(50);

    const clamped = calculateLevelProgress(-50);
    expect(clamped.totalXp).toBe(0);
    expect(clamped.level).toBe(1);
  });

  it("maps ranks accurately across all level brackets", () => {
    expect(getRankForLevel(1).code).toBe("E");
    expect(getRankForLevel(9).code).toBe("E");
    expect(getRankForLevel(10).code).toBe("D");
    expect(getRankForLevel(19).code).toBe("D");
    expect(getRankForLevel(20).code).toBe("C");
    expect(getRankForLevel(34).code).toBe("C");
    expect(getRankForLevel(35).code).toBe("B");
    expect(getRankForLevel(49).code).toBe("B");
    expect(getRankForLevel(50).code).toBe("A");
    expect(getRankForLevel(69).code).toBe("A");
    expect(getRankForLevel(70).code).toBe("S");
    expect(getRankForLevel(120).code).toBe("S");
  });

  it("never drops XP below 0 or below the current level floor on penalty", () => {
    expect(applyPenaltySafely(0, DEFAULT_XP_CONFIG.missedPenalty)).toBe(0);
    expect(applyPenaltySafely(205, 20)).toBe(200);
    expect(applyPenaltySafely(200, 20)).toBe(200);
    expect(applyPenaltySafely(300, 20)).toBe(280);
  });

  it("respects the 2-hour grace period for quest deadlines", () => {
    const deadline = Date.UTC(2026, 11, 25, 18, 29, 0); // 23:59 IST
    const oneHourLate = deadline + 60 * 60 * 1000;
    const exactlyTwoHoursLate = deadline + 2 * 60 * 60 * 1000;
    const pastGrace = deadline + 2 * 60 * 60 * 1000 + 1;

    expect(isQuestOverdue(deadline, deadline)).toBe(false);
    expect(isQuestOverdue(deadline, oneHourLate)).toBe(false);
    expect(isQuestOverdue(deadline, exactlyTwoHoursLate)).toBe(false);
    expect(isQuestOverdue(deadline, pastGrace)).toBe(true);
  });
});

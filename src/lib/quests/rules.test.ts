import { describe, expect, it } from "vitest";
import {
  buildQuestXpIdempotencyKey,
  computeQuestDeadlineWindow,
  detectProgressionMilestones,
  getLocalDateString,
  getLocalDayOfWeek,
  shouldPenaliseQuest,
} from "./rules";

describe("quest & timezone progression rules", () => {
  it("converts UTC instant to local date string across timezones", () => {
    // 2026-12-25 20:00 UTC == 2026-12-26 01:30 IST (+05:30)
    const utcInstant = Date.UTC(2026, 11, 25, 20, 0, 0);
    expect(getLocalDateString(utcInstant, "UTC")).toBe("2026-12-25");
    expect(getLocalDateString(utcInstant, "Asia/Kolkata")).toBe("2026-12-26");
    expect(getLocalDayOfWeek(utcInstant, "Asia/Kolkata")).toBe(6); // Saturday
  });

  it("computes exact 23:59 local deadline and +2 hour grace period in IST", () => {
    const window = computeQuestDeadlineWindow(
      "2026-12-25",
      "23:59",
      "Asia/Kolkata",
      2,
    );
    // 23:59:59 IST is 18:29:59 UTC
    expect(window.deadlineIso).toBe("2026-12-25T18:29:59.000Z");
    expect(window.graceUntilIso).toBe("2026-12-25T20:29:59.000Z");
  });

  it("computes exact 23:59 deadline in America/New_York (EST UTC-5)", () => {
    const window = computeQuestDeadlineWindow(
      "2026-12-25",
      "23:59",
      "America/New_York",
      2,
    );
    // 23:59:59 EST is 2026-12-26T04:59:59.000Z
    expect(window.deadlineIso).toBe("2026-12-26T04:59:59.000Z");
    expect(window.graceUntilIso).toBe("2026-12-26T06:59:59.000Z");
  });

  it("never penalises rest days, completed quests, illness, or injury", () => {
    expect(shouldPenaliseQuest("rest_day", null)).toBe(false);
    expect(shouldPenaliseQuest("completed", null)).toBe(false);
    expect(shouldPenaliseQuest("missed", "illness")).toBe(false);
    expect(shouldPenaliseQuest("missed", "injury")).toBe(false);
    expect(shouldPenaliseQuest("unreported", "rest_day")).toBe(false);
    expect(shouldPenaliseQuest("missed", null)).toBe(true);
    expect(shouldPenaliseQuest("unreported", null)).toBe(true);
  });

  it("generates deterministic idempotency keys preventing double XP awards", () => {
    expect(buildQuestXpIdempotencyKey("2026-12-25", "workout")).toBe(
      "quest:2026-12-25:workout",
    );
    expect(buildQuestXpIdempotencyKey("2026-12-25", "all_items")).toBe(
      "quest:2026-12-25:all_items",
    );
  });

  it("detects level-up and rank-up transitions accurately", () => {
    expect(detectProgressionMilestones(150, 250)).toEqual({
      leveledUp: true,
      rankedUp: false,
      newLevel: 2,
      newRankCode: "E",
    });

    // Level 9 floor = 200+250+300+350+400+450+500+550 = 3000; Level 10 floor = 3600 (Rank D!)
    expect(detectProgressionMilestones(3550, 3650)).toEqual({
      leveledUp: true,
      rankedUp: true,
      newLevel: 10,
      newRankCode: "D",
    });
  });
});

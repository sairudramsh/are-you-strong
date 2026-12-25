import { calculateLevelProgress } from "../game-rules";

export type QuestStatus =
  | "not_started"
  | "in_progress"
  | "completed"
  | "partial"
  | "unreported"
  | "missed"
  | "rest_day";

export function getCurrentQuestClock(timeZone: string = "Asia/Kolkata"): {
  todayDateStr: string;
  todayDayOfWeek: number;
} {
  const nowMs = new Date().getTime();
  return {
    todayDateStr: getLocalDateString(nowMs, timeZone),
    todayDayOfWeek: getLocalDayOfWeek(nowMs, timeZone),
  };
}

/**
 * Formats a UTC epoch timestamp as YYYY-MM-DD in a given IANA timezone.
 * Uses built-in Intl.DateTimeFormat (zero external timezone dependencies).
 */
export function getLocalDateString(
  epochMs: number,
  timeZone: string = "Asia/Kolkata",
): string {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return formatter.format(new Date(epochMs));
}

/**
 * Returns the day of week (1=Mon .. 7=Sun) in a given IANA timezone.
 */
export function getLocalDayOfWeek(
  epochMs: number,
  timeZone: string = "Asia/Kolkata",
): number {
  const shortDay = new Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "short",
  }).format(new Date(epochMs));

  switch (shortDay) {
    case "Mon":
      return 1;
    case "Tue":
      return 2;
    case "Wed":
      return 3;
    case "Thu":
      return 4;
    case "Fri":
      return 5;
    case "Sat":
      return 6;
    case "Sun":
      return 7;
    default:
      return 1;
  }
}

/**
 * Computes the UTC epoch millisecond offset of an IANA timezone at a given UTC instant.
 */
function getTimeZoneOffsetMs(epochMs: number, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour12: false,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(new Date(epochMs));

  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  const hour = map.hour === "24" ? 0 : Number(map.hour);
  const asUtc = Date.UTC(
    Number(map.year),
    Number(map.month) - 1,
    Number(map.day),
    hour,
    Number(map.minute),
    Number(map.second),
  );
  return asUtc - epochMs;
}

/**
 * Converts a local calendar date (YYYY-MM-DD) and deadline time (HH:MM) inside an IANA timezone
 * into its exact UTC ISO deadline timestamp + grace timestamp.
 */
export function computeQuestDeadlineWindow(
  localDateStr: string,
  deadlineTimeHHMM: string = "23:59",
  timeZone: string = "Asia/Kolkata",
  graceHours: number = 2,
): { deadlineIso: string; graceUntilIso: string; deadlineMs: number; graceMs: number } {
  const [yearStr, monthStr, dayStr] = localDateStr.split("-");
  const [hourStr, minStr] = deadlineTimeHHMM.split(":");
  const naiveUtcMs = Date.UTC(
    Number(yearStr),
    Number(monthStr) - 1,
    Number(dayStr),
    Number(hourStr ?? 23),
    Number(minStr ?? 59),
    59,
  );
  const offsetMs = getTimeZoneOffsetMs(naiveUtcMs, timeZone);
  const deadlineMs = naiveUtcMs - offsetMs;
  const graceMs = deadlineMs + Math.max(0, graceHours) * 60 * 60 * 1000;

  return {
    deadlineMs,
    graceMs,
    deadlineIso: new Date(deadlineMs).toISOString(),
    graceUntilIso: new Date(graceMs).toISOString(),
  };
}

/**
 * Per docs/SPEC.md: Rest days, illness, and injury are NEVER penalised.
 */
export function shouldPenaliseQuest(
  status: QuestStatus,
  excuseReason: string | null | undefined,
): boolean {
  if (status === "rest_day" || status === "completed") return false;
  if (excuseReason === "illness" || excuseReason === "injury" || excuseReason === "rest_day") {
    return false;
  }
  return status === "missed" || status === "unreported";
}

export function buildQuestXpIdempotencyKey(
  questDate: string,
  kind: "workout" | "all_items",
): string {
  return `quest:${questDate}:${kind}`;
}

export function detectProgressionMilestones(
  oldTotalXp: number,
  newTotalXp: number,
): { leveledUp: boolean; rankedUp: boolean; newLevel: number; newRankCode: string } {
  const before = calculateLevelProgress(oldTotalXp);
  const after = calculateLevelProgress(newTotalXp);
  return {
    leveledUp: after.level > before.level,
    rankedUp: after.rank.code !== before.rank.code,
    newLevel: after.level,
    newRankCode: after.rank.code,
  };
}

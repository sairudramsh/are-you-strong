"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Clock,
  Flame,
  HeartPulse,
  ShieldAlert,
  Sparkles,
  Trophy,
} from "lucide-react";
import {
  excuseQuestAction,
  reportMissedQuestAction,
  submitDailyQuestAction,
  type QuestSubmitResult,
} from "@/app/dashboard/quests/actions";
import type { CharacterProfile } from "@/lib/characters";
import { calculateLevelProgress } from "@/lib/game-rules";
import { playSystemSound } from "@/lib/sound";
import { HoloPanel } from "../HoloPanel";
import { cn } from "@/lib/utils";

export interface QuestItemView {
  id: string;
  title: string;
  target_text: string;
  instructions: string | null;
  completed: boolean;
}

export interface XpLedgerRow {
  id: string;
  amount: number;
  source_type: string;
  description: string | null;
  created_at: string;
}

export interface EarnedAchievement {
  title: string;
  description: string;
  xp_bonus: number;
  earned_at: string;
}

export interface PenaltyHistoryRow {
  id: string;
  penalty_date: string;
  penalty_type: string;
  xp_amount: number;
  reason: string;
}

interface QuestsViewProps {
  quest: {
    id: string;
    quest_date: string;
    title: string;
    status: string;
    deadline_at: string;
    grace_until: string;
    timezone_snapshot: string;
    excuse_reason: string | null;
  };
  items: QuestItemView[];
  character: CharacterProfile;
  totalXp: number;
  currentStreak: number;
  longestStreak: number;
  xpLedger: XpLedgerRow[];
  achievements: EarnedAchievement[];
  penalties: PenaltyHistoryRow[];
}

export function QuestsView({
  quest,
  items,
  character,
  totalXp: initialTotalXp,
  currentStreak: initialStreak,
  longestStreak,
  xpLedger,
  achievements,
  penalties,
}: QuestsViewProps) {
  const [checkedIds, setCheckedIds] = useState<string[]>(
    items.filter((i) => i.completed).map((i) => i.id),
  );
  const [questStatus, setQuestStatus] = useState(quest.status);
  const [totalXp, setTotalXp] = useState(initialTotalXp);
  const [streak, setStreak] = useState(initialStreak);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitBanner, setSubmitBanner] = useState<QuestSubmitResult | null>(
    null,
  );
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const levelInfo = calculateLevelProgress(totalXp);
  const isProtected =
    questStatus === "rest_day" ||
    quest.excuse_reason === "illness" ||
    quest.excuse_reason === "injury";
  const allChecked =
    items.length > 0 && checkedIds.length === items.length;

  function toggleItem(id: string) {
    if (isProtected || questStatus === "missed") return;
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  async function handleSubmit() {
    if (submitting) return;
    setSubmitting(true);
    setError(null);
    setStatusMessage(null);
    try {
      const result = await submitDailyQuestAction(quest.id, checkedIds);
      if (!result.ok) {
        setError(result.error ?? "Failed to submit quest.");
        return;
      }
      setQuestStatus(result.status ?? questStatus);
      if (typeof result.totalXp === "number") setTotalXp(result.totalXp);
      if (typeof result.currentStreak === "number") setStreak(result.currentStreak);
      setSubmitBanner(result);

      if (result.rankedUp) {
        playSystemSound("rankUp");
      } else if (result.leveledUp) {
        playSystemSound("levelUp");
      } else if ((result.xpAwarded ?? 0) > 0) {
        playSystemSound("questComplete");
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleExcuse(reason: "illness" | "injury") {
    if (submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await excuseQuestAction(quest.id, reason);
      if (!res.ok) {
        setError(res.error ?? "Could not update quest.");
        return;
      }
      setQuestStatus("rest_day");
      setStatusMessage(
        `Logged as ${reason} — zero penalty and your streak stays protected. Focus on recovery.`,
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleMissed() {
    if (submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await reportMissedQuestAction(quest.id);
      if (!res.ok) {
        setError(res.error ?? "Could not record missed quest.");
        return;
      }
      setQuestStatus("missed");
      const pen = res.appliedPenalty ?? 0;
      if (pen > 0) setTotalXp((prev) => Math.max(0, prev - pen));
      setStatusMessage(
        pen > 0
          ? `Missed quest logged. Penalty applied: -${pen} XP (clamped safely at current level floor).`
          : "Missed quest logged. 0 XP penalty applied (protected at level floor).",
      );
    } finally {
      setSubmitting(false);
    }
  }

  const deadlineFormatted = new Intl.DateTimeFormat("en-IN", {
    timeZone: quest.timezone_snapshot,
    hour: "2-digit",
    minute: "2-digit",
    day: "numeric",
    month: "short",
  }).format(new Date(quest.deadline_at));

  const graceFormatted = new Intl.DateTimeFormat("en-IN", {
    timeZone: quest.timezone_snapshot,
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(quest.grace_until));

  return (
    <div className="mx-auto max-w-6xl space-y-7 px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 font-hud text-xs font-bold uppercase tracking-[0.18em] text-slate-400 hover:text-sky-300"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Dashboard
          </Link>
          <p
            className="mt-3 font-hud text-xs font-bold uppercase tracking-[0.26em]"
            style={{ color: character.accentHex }}
          >
            {quest.quest_date} · {quest.timezone_snapshot}
          </p>
          <h1 className="holo-glow-text mt-1 font-display text-2xl font-extrabold uppercase tracking-[0.06em] text-white sm:text-3xl">
            {quest.title}
          </h1>
          <div className="mt-2.5 flex flex-wrap items-center gap-2 font-hud text-[11px] font-bold uppercase tracking-[0.14em]">
            <span className="inline-flex items-center gap-1 border border-sky-400/35 bg-sky-500/10 px-2.5 py-0.5 text-sky-200">
              <Clock className="h-3 w-3" aria-hidden="true" />
              Deadline {deadlineFormatted} (+grace until {graceFormatted})
            </span>
            <span
              className={cn(
                "border px-2.5 py-0.5",
                questStatus === "completed"
                  ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-200"
                  : questStatus === "rest_day"
                    ? "border-teal-400/40 bg-teal-500/10 text-teal-200"
                    : questStatus === "missed"
                      ? "border-rose-400/45 bg-rose-500/10 text-rose-200"
                      : "border-purple-400/45 bg-purple-500/15 text-purple-200",
              )}
            >
              Status: {questStatus.replace("_", " ")}
            </span>
          </div>
        </div>

        {/* Live Rank / XP / Streak Strip */}
        <div className="flex items-center gap-4 border border-white/15 bg-[#050916]/85 px-5 py-3">
          <div>
            <p className="font-hud text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
              Level / Rank
            </p>
            <p className="font-display text-base font-extrabold text-white">
              Lv {levelInfo.level} · {levelInfo.rank.code}
            </p>
          </div>
          <div className="h-8 w-px bg-white/10" />
          <div>
            <p className="font-hud text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
              Total XP
            </p>
            <p className="font-display text-base font-extrabold text-sky-300">
              {totalXp}
            </p>
          </div>
          <div className="h-8 w-px bg-white/10" />
          <div>
            <p className="font-hud text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
              Streak
            </p>
            <p className="flex items-center gap-1 font-display text-base font-extrabold text-amber-300">
              <Flame className="h-4 w-4" aria-hidden="true" />
              {streak}
            </p>
          </div>
        </div>
      </div>

      {/* Feedback Banners */}
      {error && (
        <div role="alert" className="border border-rose-400/50 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
          {error}
        </div>
      )}

      {statusMessage && (
        <div className="border border-sky-400/40 bg-sky-500/10 px-4 py-3 text-xs text-sky-100">
          {statusMessage}
        </div>
      )}

      {submitBanner && (
        <motion.div
          initial={{ opacity: 0, y: -10, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className="border border-emerald-400/60 bg-gradient-to-r from-emerald-500/15 via-sky-500/10 to-purple-500/15 px-5 py-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-display text-sm font-extrabold uppercase tracking-[0.08em] text-white">
              <Sparkles className="h-5 w-5 text-emerald-300" aria-hidden="true" />
              {submitBanner.rankedUp
                ? `RANK UP! REACHED RANK ${submitBanner.newRankCode}`
                : submitBanner.leveledUp
                  ? `LEVEL UP! NOW LEVEL ${submitBanner.newLevel}`
                  : submitBanner.duplicateIgnored
                    ? "Session Updated (XP Already Awarded Today)"
                    : `Session Logged: +${submitBanner.xpAwarded ?? 0} XP`}
            </div>
            <span className="font-mono text-xs text-emerald-200">
              Total: {submitBanner.totalXp} XP · Streak: {submitBanner.currentStreak}
            </span>
          </div>
          {submitBanner.duplicateIgnored && (
            <p className="mt-1 text-xs text-slate-300">
              Idempotency check active — re-submitting today never duplicates XP.
            </p>
          )}
        </motion.div>
      )}

      {/* Main Quest Checklist */}
      <HoloPanel className="p-6 sm:p-7">
        <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
          <h2 className="font-display text-sm font-bold uppercase tracking-[0.1em] text-white">
            Today&apos;s Quest Objectives
          </h2>
          {!isProtected && items.length > 0 && (
            <span className="font-mono text-xs text-sky-300">
              {checkedIds.length} / {items.length} done
            </span>
          )}
        </div>

        {isProtected ? (
          <div className="py-10 text-center">
            <HeartPulse className="mx-auto h-10 w-10 text-teal-300" aria-hidden="true" />
            <p className="mt-3 font-display text-lg font-bold uppercase text-white">
              {quest.excuse_reason === "illness" || quest.excuse_reason === "injury"
                ? `Protected ${quest.excuse_reason} day`
                : "Protected Rest Day"}
            </p>
            <p className="mt-1.5 text-sm text-slate-400">
              Rest days, illness, and injury are never penalised and never break
              your streak.
            </p>
          </div>
        ) : items.length === 0 ? (
          <p className="text-sm text-slate-400">
            No quest items generated for today. Check{" "}
            <Link href="/dashboard/workouts" className="text-sky-300 underline">
              Workouts
            </Link>
            .
          </p>
        ) : (
          <div className="space-y-3">
            {items.map((item) => {
              const checked = checkedIds.includes(item.id);
              return (
                <label
                  key={item.id}
                  className={cn(
                    "flex cursor-pointer items-start gap-3.5 border p-4 transition",
                    checked
                      ? "border-emerald-400/50 bg-emerald-500/10"
                      : "border-white/12 bg-[#040814]/85 hover:border-purple-400/45",
                  )}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={questStatus === "missed"}
                    onChange={() => toggleItem(item.id)}
                    className="mt-1 h-4 w-4 accent-emerald-500"
                  />
                  <div className="flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span
                        className={cn(
                          "font-display text-sm font-bold",
                          checked ? "text-emerald-200 line-through" : "text-white",
                        )}
                      >
                        {item.title}
                      </span>
                      <span className="font-mono text-xs text-sky-200">
                        {item.target_text}
                      </span>
                    </div>
                    {item.instructions && (
                      <p className="mt-1 text-xs text-slate-400">
                        {item.instructions}
                      </p>
                    )}
                  </div>
                </label>
              );
            })}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
              <button
                type="button"
                disabled={submitting || questStatus === "missed"}
                onClick={() => void handleSubmit()}
                className="inline-flex items-center gap-2 rounded-full border-2 border-purple-400 bg-gradient-to-r from-violet-600/60 to-purple-600/50 px-7 py-3 font-hud text-xs font-extrabold uppercase tracking-[0.22em] text-white shadow-[0_0_24px_-6px_rgba(168,85,247,0.85)] transition hover:brightness-115 disabled:opacity-55"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                {submitting
                  ? "Submitting..."
                  : allChecked
                    ? "Submit Full Clear (+150 XP)"
                    : "Submit Session Report (+100 XP)"}
              </button>

              {questStatus !== "completed" && questStatus !== "missed" && (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => void handleExcuse("illness")}
                    className="rounded-full border border-teal-400/40 bg-teal-500/10 px-4 py-2 font-hud text-[11px] font-bold uppercase tracking-[0.14em] text-teal-200 hover:bg-teal-500/20"
                  >
                    Mark Illness / Injury
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => void handleMissed()}
                    className="rounded-full border border-rose-400/40 bg-rose-500/10 px-4 py-2 font-hud text-[11px] font-bold uppercase tracking-[0.14em] text-rose-200 hover:bg-rose-500/20"
                  >
                    Report Missed Day
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </HoloPanel>

      {/* Bottom 2-column grid: XP Ledger & Achievements */}
      <div className="grid gap-6 lg:grid-cols-2">
        <HoloPanel className="p-6">
          <h2 className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-[0.1em] text-white">
            <Award className="h-4 w-4 text-sky-300" aria-hidden="true" />
            XP Ledger (Append-Only)
          </h2>
          {xpLedger.length === 0 ? (
            <p className="mt-3 text-xs text-slate-400">
              No XP entries yet. Complete your first daily quest above!
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-white/5 text-xs">
              {xpLedger.map((entry) => (
                <li key={entry.id} className="flex items-center justify-between py-2.5">
                  <div>
                    <p className="font-medium text-slate-200">
                      {entry.description ?? entry.source_type}
                    </p>
                    <p className="font-mono text-[10px] text-slate-500">
                      {entry.created_at.slice(0, 10)}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "font-mono font-bold",
                      entry.amount >= 0 ? "text-emerald-300" : "text-rose-300",
                    )}
                  >
                    {entry.amount >= 0 ? `+${entry.amount}` : entry.amount} XP
                  </span>
                </li>
              ))}
            </ul>
          )}
        </HoloPanel>

        <HoloPanel className="p-6">
          <h2 className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-[0.1em] text-white">
            <Trophy className="h-4 w-4 text-amber-300" aria-hidden="true" />
            Achievements &amp; Penalties
          </h2>
          <p className="mt-1 text-[11px] text-slate-500">
            Longest streak: {longestStreak} day(s)
          </p>

          {achievements.length === 0 ? (
            <p className="mt-3 text-xs text-slate-400">
              No achievements unlocked yet. Complete your first quest to earn
              &ldquo;First Decision&rdquo;.
            </p>
          ) : (
            <ul className="mt-3 space-y-2 text-xs">
              {achievements.map((ach) => (
                <li
                  key={ach.title}
                  className="border border-amber-400/30 bg-amber-500/5 px-3.5 py-2.5"
                >
                  <p className="font-hud font-bold uppercase tracking-[0.14em] text-amber-200">
                    {ach.title}
                  </p>
                  <p className="mt-0.5 text-slate-300">{ach.description}</p>
                </li>
              ))}
            </ul>
          )}

          {penalties.length > 0 && (
            <div className="mt-5 border-t border-white/10 pt-4">
              <p className="flex items-center gap-1.5 font-hud text-[11px] font-bold uppercase tracking-[0.16em] text-rose-300">
                <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                Penalty Log
              </p>
              <ul className="mt-2 space-y-1.5 text-xs text-slate-400">
                {penalties.map((p) => (
                  <li key={p.id}>
                    <span className="font-mono">{p.penalty_date}</span> —{" "}
                    {p.reason}{" "}
                    {p.xp_amount > 0 ? `(-${p.xp_amount} XP)` : "(0 XP)"}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </HoloPanel>
      </div>
    </div>
  );
}

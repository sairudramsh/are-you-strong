"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  Lock,
  ShieldAlert,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import {
  respondToTrainingArcAction,
  runWeeklyEvaluationAction,
  saveFitnessBaselineAction,
  saveSessionFeedbackAction,
} from "@/app/dashboard/evolution/actions";
import type { CharacterDashboardTheme } from "@/lib/themes/character-themes";
import type {
  CharacterArcDefinition,
  CharacterNotificationProfile,
  DifficultyTier,
  HunterRank,
  SessionDifficultyFeedback,
} from "@/lib/workouts/shadow-progression";
import { HUNTER_RANK_ORDER, HUNTER_RANK_STAGES } from "@/lib/workouts/shadow-progression";
import { cn } from "@/lib/utils";

export interface SavedArcRow {
  id: string;
  arc_key: string;
  arc_name: string;
  hunter_rank: HunterRank;
  difficulty_tier: DifficultyTier;
  duration_weeks: number;
  status: "pending_unlock" | "accepted" | "declined" | "completed";
  objectives: string[];
  recovery_requirements: string | null;
  started_at: string | null;
}

export interface SavedEvaluationRow {
  id: string;
  week_start_date: string;
  completion_rate: number;
  sets_logged: number;
  workouts_completed: number;
  recovery_days_taken: number;
  avg_rpe: number | null;
  avg_fatigue: number | null;
  readiness_verdict: string;
  current_hunter_rank: HunterRank;
  eligible_hunter_rank: HunterRank;
  summary_message: string;
}

interface Props {
  theme: CharacterDashboardTheme;
  notificationProfile: CharacterNotificationProfile;
  availableCharacters: { slug: string; name: string; primaryHex: string }[];
  activeCharacterSlug: string;
  isPreviewingOther: boolean;
  allArcs: CharacterArcDefinition[];
  savedArcs: SavedArcRow[];
  currentRank: HunterRank;
  currentTier: DifficultyTier;
  hasBaseline: boolean;
  latestBaselineSummary: string | null;
  evaluations: SavedEvaluationRow[];
}

const FEEDBACK_OPTIONS: { value: SessionDifficultyFeedback; label: string }[] = [
  { value: "very_easy", label: "Very easy" },
  { value: "easy", label: "Easy" },
  { value: "moderate", label: "Moderate" },
  { value: "challenging", label: "Challenging" },
  { value: "very_challenging", label: "Very challenging" },
  { value: "unable_to_complete", label: "Unable to complete" },
];

export function TrainingEvolutionView({
  theme,
  notificationProfile,
  availableCharacters,
  activeCharacterSlug,
  isPreviewingOther,
  allArcs,
  savedArcs,
  currentRank,
  currentTier,
  hasBaseline,
  latestBaselineSummary,
  evaluations,
}: Props) {
  const [pushScore, setPushScore] = useState(2);
  const [pullScore, setPullScore] = useState(2);
  const [lowerScore, setLowerScore] = useState(2);
  const [coreScore, setCoreScore] = useState(2);
  const [cardioScore, setCardioScore] = useState(2);
  const [mobilityScore, setMobilityScore] = useState(2);

  const [difficultyRating, setDifficultyRating] =
    useState<SessionDifficultyFeedback>("moderate");
  const [fatigueLevel, setFatigueLevel] = useState(2);
  const [sorenessLevel, setSorenessLevel] = useState(2);
  const [sleepHours, setSleepHours] = useState("7.5");

  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [viewingChallenge, setViewingChallenge] = useState(false);

  const pendingArc = savedArcs.find((a) => a.status === "pending_unlock") ?? null;
  const savedByKey = new Map(savedArcs.map((a) => [a.arc_key, a]));
  const currentRankIdx = HUNTER_RANK_ORDER.indexOf(currentRank);
  const stage = HUNTER_RANK_STAGES[currentRank];

  async function runAction(key: string, fn: () => Promise<{ ok: boolean; error?: string; message?: string }>) {
    setBusy(key);
    setNotice(null);
    try {
      const res = await fn();
      setNotice({
        ok: res.ok,
        text: res.ok ? res.message ?? "Saved." : res.error ?? "Action failed.",
      });
    } finally {
      setBusy(null);
    }
  }

  return (
    <div
      className="min-h-[calc(100vh-76px)] px-4 py-8 text-slate-100 sm:px-6 lg:px-8"
      style={{ background: theme.backdropCss }}
    >
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 font-hud text-xs font-bold uppercase tracking-[0.18em] text-slate-400 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to {theme.dashboardTitle} Dashboard
            </Link>
            <p
              className="mt-3 font-hud text-xs font-bold uppercase tracking-[0.26em]"
              style={{ color: theme.primaryHex }}
            >
              {notificationProfile.tag} · {theme.name}
              {isPreviewingOther ? " (Preview)" : ""}
            </p>
            <h1 className="mt-1 font-display text-2xl font-extrabold uppercase tracking-[0.06em] text-white sm:text-3xl">
              Training Evolution
            </h1>
            <p className="mt-1 text-xs text-slate-300">
              Current Rank: <strong className="text-white">{currentRank}-Rank ({stage.stageLabel})</strong> · Tier:{" "}
              <strong className="uppercase text-white">{currentTier}</strong> · Target:{" "}
              <span style={{ color: theme.secondaryHex }}>{stage.targetRpe}</span>
            </p>
          </div>

          <button
            type="button"
            disabled={busy === "eval"}
            onClick={() => void runAction("eval", () => runWeeklyEvaluationAction())}
            className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-hud text-xs font-extrabold uppercase tracking-[0.18em] text-white transition hover:brightness-115 disabled:opacity-60"
            style={{
              background: theme.accentGradientCss,
              boxShadow: `0 0 24px -6px rgba(${theme.primaryRgb}, 0.85)`,
            }}
          >
            <TrendingUp className="h-4 w-4" aria-hidden="true" />
            {busy === "eval" ? "Analyzing..." : "Run Weekly Evaluation"}
          </button>
        </div>

        {notice && (
          <div
            role="status"
            className={cn(
              "border px-4 py-3 text-xs",
              notice.ok
                ? "border-emerald-400/40 bg-emerald-500/10 text-emerald-100"
                : "border-rose-400/40 bg-rose-500/10 text-rose-100",
            )}
          >
            {notice.text}
          </div>
        )}

        {/* Character Arc Explorer (read-only preview within allowed library / admin all 14) */}
        {availableCharacters.length > 1 && (
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-black/35 p-3">
            <span className="px-1 font-hud text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
              Explore Arcs:
            </span>
            {availableCharacters.map((c) => {
              const selected = c.slug === theme.slug;
              return (
                <Link
                  key={c.slug}
                  href={
                    c.slug === activeCharacterSlug
                      ? "/dashboard/evolution"
                      : `/dashboard/evolution?character=${c.slug}`
                  }
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-hud text-[11px] font-bold uppercase tracking-[0.12em] transition",
                    selected
                      ? "text-white"
                      : "border-white/12 bg-white/5 text-slate-300 hover:border-white/35 hover:text-white",
                  )}
                  style={
                    selected
                      ? {
                          borderColor: c.primaryHex,
                          background: `rgba(${theme.primaryRgb}, 0.22)`,
                        }
                      : undefined
                  }
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: c.primaryHex }}
                  />
                  {c.name}
                </Link>
              );
            })}
          </div>
        )}

        {/* Character-Specific System Notification Preview */}
        <section
          className="rounded-lg border px-5 py-3.5 backdrop-blur-md"
          style={{
            backgroundColor: theme.panelBg,
            borderColor: `rgba(${theme.primaryRgb}, 0.55)`,
            boxShadow: `0 0 28px -12px rgba(${theme.primaryRgb}, 0.7)`,
          }}
        >
          <p
            className="font-hud text-[11px] font-extrabold uppercase tracking-[0.24em]"
            style={{ color: theme.primaryHex }}
          >
            [ {notificationProfile.tag} ] · Next Rank Announcement Preview
          </p>
          <p className="mt-1 font-display text-sm font-bold uppercase text-white sm:text-base">
            {notificationProfile.unlockHeadline}{" "}
            <span className="text-slate-300">{notificationProfile.unlockSubline}</span>
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">
            Daily quest style: <strong className="text-slate-200">{notificationProfile.dailyQuestPrefix}</strong> · Switching characters preserves past arcs, workouts, XP, and achievements — entry rank re-evaluates safely from your latest baseline.
          </p>
        </section>

        {/* CINEMATIC SYSTEM UNLOCK NOTIFICATION (when user qualifies for next rank!) */}
        {pendingArc && (
          <section
            className="rounded-lg border-2 p-6 backdrop-blur-md"
            style={{
              backgroundColor: theme.panelBg,
              borderColor: theme.primaryHex,
              boxShadow: `0 0 42px -8px rgba(${theme.primaryRgb}, 0.8)`,
            }}
          >
            <p
              className="flex items-center gap-2 font-hud text-xs font-extrabold uppercase tracking-[0.26em]"
              style={{ color: theme.primaryHex }}
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              [ {notificationProfile.tag} ] · New Training Arc Unlocked
            </p>
            <h2 className="mt-2 font-display text-xl font-extrabold uppercase text-white sm:text-2xl">
              {pendingArc.arc_name} ({pendingArc.hunter_rank}-Rank)
            </h2>
            <p className="mt-1 text-xs text-slate-300">
              {notificationProfile.unlockHeadline} {notificationProfile.unlockSubline} Review before accepting — upgrades are never forced.
            </p>

            {viewingChallenge && (
              <div className="mt-4 rounded-lg border border-white/15 bg-black/40 p-4 text-xs text-slate-200">
                <p className="font-hud font-bold uppercase tracking-[0.16em] text-white">
                  Duration: {pendingArc.duration_weeks} weeks · Tier: {pendingArc.difficulty_tier}
                </p>
                <ul className="mt-2 list-disc space-y-1 pl-4">
                  {(pendingArc.objectives ?? []).map((o) => (
                    <li key={o}>{o}</li>
                  ))}
                </ul>
                {pendingArc.recovery_requirements && (
                  <p className="mt-2 text-emerald-300">
                    Recovery: {pendingArc.recovery_requirements}
                  </p>
                )}
              </div>
            )}

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setViewingChallenge((v) => !v)}
                className="rounded-full border border-white/25 bg-white/5 px-5 py-2 font-hud text-xs font-bold uppercase tracking-[0.16em] text-white hover:border-white/50"
              >
                {viewingChallenge ? "Hide Details" : "View Challenge"}
              </button>
              <button
                type="button"
                disabled={busy === "arc-accept"}
                onClick={() =>
                  void runAction("arc-accept", () =>
                    respondToTrainingArcAction(pendingArc.id, "accept"),
                  )
                }
                className="rounded-full border-2 border-emerald-400 bg-emerald-500/20 px-6 py-2 font-hud text-xs font-extrabold uppercase tracking-[0.16em] text-emerald-100 hover:bg-emerald-500/35 disabled:opacity-60"
              >
                Accept Challenge
              </button>
              <button
                type="button"
                disabled={busy === "arc-decline"}
                onClick={() =>
                  void runAction("arc-decline", () =>
                    respondToTrainingArcAction(pendingArc.id, "decline"),
                  )
                }
                className="rounded-full border border-white/20 bg-black/40 px-5 py-2 font-hud text-xs font-bold uppercase tracking-[0.16em] text-slate-300 hover:text-white disabled:opacity-60"
              >
                Not Now
              </button>
            </div>
          </section>
        )}

        {/* TRAINING ARC TIMELINE (E -> D -> C -> B -> A -> S) */}
        <section
          className="rounded-xl border p-5 backdrop-blur-md"
          style={{
            backgroundColor: theme.panelBg,
            borderColor: `rgba(${theme.primaryRgb}, 0.35)`,
          }}
        >
          <p className="font-hud text-xs font-bold uppercase tracking-[0.22em] text-slate-300">
            Progression Timeline (Real Fitness Development — Never XP Alone)
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
            {allArcs.map((arc, idx) => {
              const saved = savedByKey.get(arc.arcKey);
              const isCurrent = arc.rank === currentRank;
              const isCompleted = saved?.status === "completed" || idx < currentRankIdx;
              const isPending = saved?.status === "pending_unlock";

              return (
                <div
                  key={arc.arcKey}
                  className={cn(
                    "rounded-lg border p-3.5 transition",
                    isCurrent
                      ? "bg-black/55"
                      : isCompleted
                        ? "border-emerald-400/40 bg-emerald-500/10"
                        : "border-white/10 bg-black/30 opacity-80",
                  )}
                  style={
                    isCurrent
                      ? {
                          borderColor: theme.primaryHex,
                          boxShadow: `0 0 22px -6px rgba(${theme.primaryRgb}, 0.75)`,
                        }
                      : undefined
                  }
                >
                  <div className="flex items-center justify-between">
                    <span
                      className="font-display text-sm font-extrabold"
                      style={{ color: isCurrent ? theme.primaryHex : "#e2e8f0" }}
                    >
                      {arc.rank}-Rank
                    </span>
                    {isCompleted ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                    ) : isCurrent || isPending ? (
                      <Sparkles className="h-4 w-4" style={{ color: theme.primaryHex }} aria-hidden="true" />
                    ) : (
                      <Lock className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                    )}
                  </div>
                  <p className="mt-1.5 text-xs font-bold leading-snug text-white">
                    {arc.arcName}
                  </p>
                  <p className="mt-1 font-mono text-[10px] text-slate-400">
                    {arc.durationWeeks} weeks ·{" "}
                    {isCurrent
                      ? "Active"
                      : isCompleted
                        ? "Completed"
                        : isPending
                          ? "Unlocked"
                          : "Locked"}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* BASELINE + POST-SESSION FEEDBACK GRID */}
        <div className="grid gap-5 lg:grid-cols-2">
          {/* Non-Maximal Initial Fitness Baseline */}
          <section
            className="rounded-xl border p-5 backdrop-blur-md"
            style={{
              backgroundColor: theme.panelBg,
              borderColor: `rgba(${theme.primaryRgb}, 0.35)`,
            }}
          >
            <p className="font-hud text-xs font-bold uppercase tracking-[0.2em]" style={{ color: theme.primaryHex }}>
              Initial Fitness Baseline (No Max Testing)
            </p>
            <p className="mt-1 text-xs text-slate-300">
              Self-rate your comfortable, controlled capability (1 = just starting, 5 = strong &amp; consistent). Never train to failure for baseline checks.
            </p>
            {hasBaseline && latestBaselineSummary && (
              <p className="mt-3 rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-100">
                Latest baseline: {latestBaselineSummary}
              </p>
            )}

            <div className="mt-4 space-y-3">
              {[
                { label: "Push strength", val: pushScore, set: setPushScore },
                { label: "Pull strength", val: pullScore, set: setPullScore },
                { label: "Lower-body strength", val: lowerScore, set: setLowerScore },
                { label: "Core endurance", val: coreScore, set: setCoreScore },
                { label: "Cardio endurance", val: cardioScore, set: setCardioScore },
                { label: "Mobility", val: mobilityScore, set: setMobilityScore },
              ].map((item) => (
                <label key={item.label} className="block">
                  <div className="flex justify-between text-xs text-slate-200">
                    <span>{item.label}</span>
                    <span className="font-mono font-bold">{item.val} / 5</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={5}
                    value={item.val}
                    onChange={(e) => item.set(Number(e.target.value))}
                    className="mt-1 w-full accent-purple-500"
                  />
                </label>
              ))}
            </div>

            <button
              type="button"
              disabled={busy === "baseline"}
              onClick={() =>
                void runAction("baseline", () =>
                  saveFitnessBaselineAction({
                    pushScore,
                    pullScore,
                    lowerBodyScore: lowerScore,
                    coreScore,
                    cardioScore,
                    mobilityScore,
                  }),
                )
              }
              className="mt-5 inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-white/25 bg-white/10 py-2.5 font-hud text-xs font-extrabold uppercase tracking-[0.18em] text-white hover:bg-white/20 disabled:opacity-60"
            >
              {busy === "baseline" ? "Saving..." : hasBaseline ? "Update Baseline" : "Save Baseline"}
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </section>

          {/* Post-Session Quest Difficulty & Recovery Check-In */}
          <section
            className="rounded-xl border p-5 backdrop-blur-md"
            style={{
              backgroundColor: theme.panelBg,
              borderColor: `rgba(${theme.primaryRgb}, 0.35)`,
            }}
          >
            <p className="font-hud text-xs font-bold uppercase tracking-[0.2em] text-sky-300">
              How Difficult Was Today&apos;s Quest?
            </p>
            <p className="mt-1 text-xs text-slate-300">
              Your effort, fatigue, soreness, and sleep guide whether difficulty increases, holds steady, or deloads safely.
            </p>

            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {FEEDBACK_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setDifficultyRating(opt.value)}
                  className={cn(
                    "rounded-lg border px-2.5 py-2 text-xs font-semibold transition",
                    difficultyRating === opt.value
                      ? "text-white"
                      : "border-white/12 bg-black/35 text-slate-300 hover:border-white/35",
                  )}
                  style={
                    difficultyRating === opt.value
                      ? {
                          borderColor: theme.primaryHex,
                          background: `rgba(${theme.primaryRgb}, 0.25)`,
                        }
                      : undefined
                  }
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="mt-4 space-y-3">
              <label className="block">
                <div className="flex justify-between text-xs text-slate-200">
                  <span>Fatigue level (1 = fresh, 5 = exhausted)</span>
                  <span className="font-mono font-bold">{fatigueLevel} / 5</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={5}
                  value={fatigueLevel}
                  onChange={(e) => setFatigueLevel(Number(e.target.value))}
                  className="mt-1 w-full accent-sky-400"
                />
              </label>

              <label className="block">
                <div className="flex justify-between text-xs text-slate-200">
                  <span>Muscle soreness (1 = none, 5 = very sore)</span>
                  <span className="font-mono font-bold">{sorenessLevel} / 5</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={5}
                  value={sorenessLevel}
                  onChange={(e) => setSorenessLevel(Number(e.target.value))}
                  className="mt-1 w-full accent-amber-400"
                />
              </label>

              <label className="block">
                <span className="text-xs text-slate-200">Sleep last night (hours, optional)</span>
                <input
                  type="number"
                  step="0.5"
                  min={0}
                  max={24}
                  value={sleepHours}
                  onChange={(e) => setSleepHours(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-white/15 bg-black/45 px-3 py-2 text-sm text-white"
                />
              </label>
            </div>

            <button
              type="button"
              disabled={busy === "feedback"}
              onClick={() =>
                void runAction("feedback", () =>
                  saveSessionFeedbackAction({
                    difficultyRating,
                    fatigueLevel,
                    sorenessLevel,
                    sleepHours: sleepHours ? Number(sleepHours) : null,
                  }),
                )
              }
              className="mt-5 inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-sky-400/55 bg-sky-500/20 py-2.5 font-hud text-xs font-extrabold uppercase tracking-[0.18em] text-sky-100 hover:bg-sky-500/30 disabled:opacity-60"
            >
              {busy === "feedback" ? "Saving..." : "Log Session Recovery"}
            </button>
          </section>
        </div>

        {/* WEEKLY EVALUATION HISTORY */}
        <section
          className="rounded-xl border p-5 backdrop-blur-md"
          style={{
            backgroundColor: theme.panelBg,
            borderColor: `rgba(${theme.primaryRgb}, 0.35)`,
          }}
        >
          <p className="font-hud text-xs font-bold uppercase tracking-[0.2em] text-white">
            Weekly Performance Evaluations
          </p>
          {evaluations.length === 0 ? (
            <p className="mt-3 text-xs text-slate-400">
              No weekly evaluation saved yet. Log workouts and click{" "}
              <strong className="text-white">Run Weekly Evaluation</strong> above to analyze your readiness honestly.
            </p>
          ) : (
            <div className="mt-4 space-y-2.5">
              {evaluations.map((ev) => (
                <div
                  key={ev.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/10 bg-black/35 px-4 py-3 text-xs"
                >
                  <div>
                    <p className="font-hud font-bold uppercase text-white">
                      Week of {ev.week_start_date} ·{" "}
                      <span
                        className={
                          ev.readiness_verdict === "advance"
                            ? "text-emerald-300"
                            : ev.readiness_verdict === "recover"
                              ? "text-rose-300"
                              : ev.readiness_verdict === "deload"
                                ? "text-amber-300"
                                : "text-sky-300"
                        }
                      >
                        {ev.readiness_verdict.toUpperCase()}
                      </span>
                    </p>
                    <p className="mt-0.5 text-slate-300">{ev.summary_message}</p>
                  </div>
                  <div className="font-mono text-[11px] text-slate-400">
                    {ev.completion_rate}% · {ev.workouts_completed} workouts · {ev.sets_logged} sets
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-4 flex items-start gap-2 border-t border-white/10 pt-3 text-[11px] text-slate-400">
            <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" aria-hidden="true" />
            <p>
              Safety rule: Hunter Ranks advance only from verified workouts, recovery, and readiness — never XP alone. Missed workouts are never doubled, and health/recovery days carry zero penalties.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}

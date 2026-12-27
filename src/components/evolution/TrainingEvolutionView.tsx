"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Lock,
  ShieldAlert,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import {
  respondToTrainingArcAction,
  runWeeklyEvaluationAction,
  saveArcBenchmarkAction,
  saveFitnessBaselineAction,
  saveSessionFeedbackAction,
} from "@/app/dashboard/evolution/actions";
import type { CharacterDashboardTheme } from "@/lib/themes/character-themes";
import type {
  CharacterEvolutionConfig,
  EffectiveTrainingRank,
  TrainingRank,
} from "@/lib/evolution/config";
import type { UnmetCriterion } from "@/lib/evolution/engine";
import { TRAINING_ARC_RANKS } from "@/lib/evolution/config";
import { cn } from "@/lib/utils";

export interface SavedArcRow {
  id: string;
  arc_key: string;
  arc_name: string;
  hunter_rank: TrainingRank;
  is_mastered: boolean;
  difficulty_tier: string;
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
  current_hunter_rank: string;
  eligible_hunter_rank: string;
  summary_message: string;
}

interface Props {
  theme: CharacterDashboardTheme;
  evoConfig: CharacterEvolutionConfig;
  availableCharacters: { slug: string; name: string; primaryHex: string }[];
  activeCharacterSlug: string;
  isPreviewingOther: boolean;
  fiveArcs: { rank: TrainingRank; arcKey: string; arcName: string; weighting: string }[];
  savedArcs: SavedArcRow[];
  currentRank: TrainingRank;
  effectiveRank: EffectiveTrainingRank;
  canSwitchCharacter: boolean;
  criteriaList: UnmetCriterion[];
  recommendedAction: string;
  hasBaseline: boolean;
  latestBaselineSummary: string | null;
  evaluations: SavedEvaluationRow[];
  weightingSummary: string;
}

export function TrainingEvolutionView({
  theme,
  evoConfig,
  availableCharacters,
  activeCharacterSlug,
  isPreviewingOther,
  fiveArcs,
  savedArcs,
  currentRank,
  effectiveRank,
  canSwitchCharacter,
  criteriaList,
  recommendedAction,
  hasBaseline,
  latestBaselineSummary,
  evaluations,
  weightingSummary,
}: Props) {
  const [formConfirmed, setFormConfirmed] = useState(false);
  const [bmType, setBmType] = useState<"baseline" | "retest">("baseline");
  const [bmStrength, setBmStrength] = useState("10");
  const [bmEndurance, setBmEndurance] = useState("10");
  const [bmCore, setBmCore] = useState("30");
  const [bmMobility, setBmMobility] = useState("3");

  const [pushScore, setPushScore] = useState(2);
  const [pullScore, setPullScore] = useState(2);
  const [lowerScore, setLowerScore] = useState(2);
  const [coreScore, setCoreScore] = useState(2);
  const [cardioScore, setCardioScore] = useState(2);
  const [mobilityScore, setMobilityScore] = useState(2);

  const [diffRating, setDiffRating] = useState("moderate");
  const [fatigue, setFatigue] = useState(2);
  const [soreness, setSoreness] = useState(2);
  const [sleepHours, setSleepHours] = useState("7.5");

  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

  const pendingArc = savedArcs.find((a) => a.status === "pending_unlock") ?? null;
  const savedByRank = new Map(savedArcs.map((a) => [a.hunter_rank, a]));
  const currentIdx = TRAINING_ARC_RANKS.indexOf(currentRank);

  async function runAction(
    key: string,
    fn: () => Promise<{ ok: boolean; error?: string; message?: string }>,
  ) {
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
              Back to Dashboard
            </Link>
            <p
              className="mt-3 font-hud text-xs font-bold uppercase tracking-[0.26em]"
              style={{ color: theme.primaryHex }}
            >
              {evoConfig.notificationTag} · {theme.name}
              {isPreviewingOther ? " (Preview)" : ""}
            </p>
            <h1 className="mt-1 font-display text-2xl font-extrabold uppercase text-white sm:text-3xl">
              Universal Difficulty Evolution
            </h1>
            <p className="mt-1 text-xs text-slate-300">
              Training Rank: <strong className="text-white">{effectiveRank}-Rank</strong>
              {effectiveRank === "S" ? " (Arc 5 Mastery)" : ""} · Weighting:{" "}
              <span className="text-slate-200">{weightingSummary}</span> · Switching:{" "}
              <strong className={canSwitchCharacter ? "text-emerald-300" : "text-amber-300"}>
                {canSwitchCharacter ? "Unlocked (Rank B+ reached)" : "Locked until Rank B"}
              </strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 text-[11px] text-slate-200">
              <input
                type="checkbox"
                checked={formConfirmed}
                onChange={(e) => setFormConfirmed(e.target.checked)}
                className="accent-emerald-400"
              />
              Good form (self-reported)
            </label>
            <button
              type="button"
              disabled={busy === "eval"}
              onClick={() =>
                void runAction("eval", () => runWeeklyEvaluationAction(formConfirmed))
              }
              className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-hud text-xs font-extrabold uppercase tracking-[0.18em] text-white transition hover:brightness-115 disabled:opacity-60"
              style={{ background: theme.accentGradientCss }}
            >
              <TrendingUp className="h-4 w-4" aria-hidden="true" />
              {busy === "eval" ? "Evaluating..." : "Run Evaluation"}
            </button>
          </div>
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

        {/* Character Explorer Pills (respects gender lock; admins see all 14) */}
        {availableCharacters.length > 1 && (
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-black/35 p-3">
            <span className="px-1 font-hud text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
              Explore Arcs:
            </span>
            {availableCharacters.map((c) => (
              <Link
                key={c.slug}
                href={
                  c.slug === activeCharacterSlug
                    ? "/dashboard/evolution"
                    : `/dashboard/evolution?character=${c.slug}`
                }
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-hud text-[11px] font-bold uppercase tracking-[0.12em]",
                  c.slug === theme.slug
                    ? "text-white"
                    : "border-white/12 bg-white/5 text-slate-300 hover:border-white/35",
                )}
                style={
                  c.slug === theme.slug
                    ? {
                        borderColor: c.primaryHex,
                        background: `rgba(${theme.primaryRgb}, 0.22)`,
                      }
                    : undefined
                }
              >
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: c.primaryHex }} />
                {c.name}
              </Link>
            ))}
          </div>
        )}

        {/* Pending Arc Unlock Banner */}
        {pendingArc && (
          <section
            className="rounded-lg border-2 p-5 backdrop-blur-md"
            style={{ backgroundColor: theme.panelBg, borderColor: theme.primaryHex }}
          >
            <p
              className="flex items-center gap-2 font-hud text-xs font-extrabold uppercase tracking-[0.22em]"
              style={{ color: theme.primaryHex }}
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              [ {evoConfig.notificationTag} ] · Next Arc Unlocked
            </p>
            <h2 className="mt-1 font-display text-xl font-extrabold uppercase text-white">
              {pendingArc.arc_name} ({pendingArc.hunter_rank}-Rank)
            </h2>
            <p className="mt-1 text-xs text-slate-300">{evoConfig.unlockMessage}</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                disabled={busy === "accept"}
                onClick={() =>
                  void runAction("accept", () =>
                    respondToTrainingArcAction(pendingArc.id, "accept"),
                  )
                }
                className="rounded-full border-2 border-emerald-400 bg-emerald-500/20 px-5 py-2 font-hud text-xs font-extrabold uppercase text-emerald-100"
              >
                Accept Challenge
              </button>
              <button
                type="button"
                disabled={busy === "decline"}
                onClick={() =>
                  void runAction("decline", () =>
                    respondToTrainingArcAction(pendingArc.id, "decline"),
                  )
                }
                className="rounded-full border border-white/20 bg-black/40 px-5 py-2 font-hud text-xs font-bold uppercase text-slate-300"
              >
                Stay Current (Not Now)
              </button>
            </div>
          </section>
        )}

        {/* 5 Training Arcs (E, D, C, B, A) + S Mastery on Arc 5 */}
        <section
          className="rounded-xl border p-5 backdrop-blur-md"
          style={{
            backgroundColor: theme.panelBg,
            borderColor: `rgba(${theme.primaryRgb}, 0.35)`,
          }}
        >
          <p className="font-hud text-xs font-bold uppercase tracking-[0.2em] text-slate-300">
            5 Training Arcs (E → A) · S-Rank = Mastery of Arc 5
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {fiveArcs.map((arc, idx) => {
              const saved = savedByRank.get(arc.rank);
              const isCurrent = arc.rank === currentRank;
              const isDone = saved?.status === "completed" || idx < currentIdx;
              const isMastered = arc.rank === "A" && Boolean(saved?.is_mastered);

              return (
                <div
                  key={arc.arcKey}
                  className={cn(
                    "rounded-lg border p-3.5",
                    isCurrent
                      ? "bg-black/55"
                      : isDone
                        ? "border-emerald-400/40 bg-emerald-500/10"
                        : "border-white/10 bg-black/30 opacity-85",
                  )}
                  style={isCurrent ? { borderColor: theme.primaryHex } : undefined}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className="font-display text-sm font-extrabold"
                      style={{ color: isCurrent ? theme.primaryHex : "#e2e8f0" }}
                    >
                      {arc.rank}-Rank
                    </span>
                    {isDone || isMastered ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                    ) : isCurrent ? (
                      <Sparkles className="h-4 w-4" style={{ color: theme.primaryHex }} aria-hidden="true" />
                    ) : (
                      <Lock className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                    )}
                  </div>
                  <p className="mt-1.5 text-xs font-bold text-white">{arc.arcName}</p>
                  {arc.rank === "A" && (
                    <p className="mt-1 font-mono text-[10px] text-amber-300">
                      {isMastered ? "★ S-Rank Mastered" : "Mastery → S-Rank"}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Live Unlock Criteria Checklist (shows every unmet criterion honestly!) */}
        <section
          className="rounded-xl border p-5 backdrop-blur-md"
          style={{
            backgroundColor: theme.panelBg,
            borderColor: `rgba(${theme.primaryRgb}, 0.35)`,
          }}
        >
          <p className="font-hud text-xs font-bold uppercase tracking-[0.2em]" style={{ color: theme.primaryHex }}>
            Next Rank Unlock Criteria (XP Never Unlocks Training Ranks)
          </p>
          <p className="mt-1 text-xs text-slate-300">{recommendedAction}</p>
          <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
            {criteriaList.map((c) => (
              <div
                key={c.key}
                className={cn(
                  "flex items-start gap-2.5 rounded-lg border px-3 py-2.5 text-xs",
                  c.met
                    ? "border-emerald-400/35 bg-emerald-500/10"
                    : "border-white/12 bg-black/35",
                )}
              >
                {c.met ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                ) : (
                  <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
                )}
                <div>
                  <p className="font-semibold text-white">{c.label}</p>
                  <p className="text-[11px] text-slate-400">{c.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Benchmark Check + Initial Baseline + Recovery Feedback */}
        <div className="grid gap-5 lg:grid-cols-3">
          {/* Arc Benchmark Check */}
          <section
            className="rounded-xl border p-5 backdrop-blur-md"
            style={{
              backgroundColor: theme.panelBg,
              borderColor: `rgba(${theme.primaryRgb}, 0.35)`,
            }}
          >
            <p className="font-hud text-xs font-bold uppercase tracking-[0.18em] text-amber-300">
              Arc Benchmark ({currentRank}-Rank)
            </p>
            <div className="mt-3 flex gap-2">
              {(["baseline", "retest"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setBmType(t)}
                  className={cn(
                    "flex-1 rounded-full border py-1 font-hud text-[10px] font-bold uppercase",
                    bmType === t ? "border-amber-400 bg-amber-500/20 text-white" : "border-white/15 text-slate-400",
                  )}
                >
                  {t}
                </button>
              ))}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
              <label>
                <span className="text-slate-400">Strength</span>
                <input type="number" value={bmStrength} onChange={(e) => setBmStrength(e.target.value)} className="mt-0.5 w-full rounded border border-white/15 bg-black/45 px-2 py-1.5 text-white" />
              </label>
              <label>
                <span className="text-slate-400">Endurance</span>
                <input type="number" value={bmEndurance} onChange={(e) => setBmEndurance(e.target.value)} className="mt-0.5 w-full rounded border border-white/15 bg-black/45 px-2 py-1.5 text-white" />
              </label>
              <label>
                <span className="text-slate-400">Core (s)</span>
                <input type="number" value={bmCore} onChange={(e) => setBmCore(e.target.value)} className="mt-0.5 w-full rounded border border-white/15 bg-black/45 px-2 py-1.5 text-white" />
              </label>
              <label>
                <span className="text-slate-400">Mobility (1-10)</span>
                <input type="number" value={bmMobility} onChange={(e) => setBmMobility(e.target.value)} className="mt-0.5 w-full rounded border border-white/15 bg-black/45 px-2 py-1.5 text-white" />
              </label>
            </div>
            <button
              type="button"
              disabled={busy === "bm"}
              onClick={() =>
                void runAction("bm", () =>
                  saveArcBenchmarkAction({
                    checkType: bmType,
                    hunterRank: currentRank,
                    strengthScore: Number(bmStrength),
                    enduranceScore: Number(bmEndurance),
                    coreScore: Number(bmCore),
                    mobilityScore: Number(bmMobility),
                    formConfirmedSelfReported: formConfirmed,
                  }),
                )
              }
              className="mt-4 w-full rounded-full border border-amber-400/55 bg-amber-500/20 py-2 font-hud text-xs font-bold uppercase text-amber-100"
            >
              Save {bmType}
            </button>
          </section>

          {/* Initial Non-Max Baseline */}
          <section
            className="rounded-xl border p-5 backdrop-blur-md"
            style={{
              backgroundColor: theme.panelBg,
              borderColor: `rgba(${theme.primaryRgb}, 0.35)`,
            }}
          >
            <p className="font-hud text-xs font-bold uppercase tracking-[0.18em]" style={{ color: theme.primaryHex }}>
              Initial Fitness Baseline
            </p>
            {hasBaseline && latestBaselineSummary && (
              <p className="mt-2 text-[11px] text-emerald-300">{latestBaselineSummary}</p>
            )}
            <div className="mt-3 space-y-1.5 text-[11px]">
              {[
                { l: "Push", v: pushScore, s: setPushScore },
                { l: "Pull", v: pullScore, s: setPullScore },
                { l: "Legs", v: lowerScore, s: setLowerScore },
                { l: "Core", v: coreScore, s: setCoreScore },
                { l: "Cardio", v: cardioScore, s: setCardioScore },
                { l: "Mobility", v: mobilityScore, s: setMobilityScore },
              ].map((x) => (
                <div key={x.l} className="flex items-center gap-2">
                  <span className="w-14 text-slate-300">{x.l}</span>
                  <input type="range" min={1} max={5} value={x.v} onChange={(e) => x.s(Number(e.target.value))} className="flex-1 accent-purple-500" />
                  <span className="w-4 font-mono text-white">{x.v}</span>
                </div>
              ))}
            </div>
            <button
              type="button"
              disabled={busy === "base"}
              onClick={() =>
                void runAction("base", () =>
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
              className="mt-4 w-full rounded-full border border-white/25 bg-white/10 py-2 font-hud text-xs font-bold uppercase text-white"
            >
              Save Baseline
            </button>
          </section>

          {/* Post-Session Recovery */}
          <section
            className="rounded-xl border p-5 backdrop-blur-md"
            style={{
              backgroundColor: theme.panelBg,
              borderColor: `rgba(${theme.primaryRgb}, 0.35)`,
            }}
          >
            <p className="font-hud text-xs font-bold uppercase tracking-[0.18em] text-sky-300">
              Post-Session Feedback
            </p>
            <select
              value={diffRating}
              onChange={(e) => setDiffRating(e.target.value)}
              className="mt-3 w-full rounded border border-white/15 bg-black/50 px-2 py-2 text-xs text-white"
            >
              <option value="very_easy">Very easy</option>
              <option value="easy">Easy</option>
              <option value="moderate">Moderate</option>
              <option value="challenging">Challenging</option>
              <option value="very_challenging">Very challenging</option>
              <option value="unable_to_complete">Unable to complete</option>
            </select>
            <div className="mt-3 space-y-2 text-[11px]">
              <div className="flex items-center gap-2">
                <span className="w-16 text-slate-300">Fatigue</span>
                <input type="range" min={1} max={5} value={fatigue} onChange={(e) => setFatigue(Number(e.target.value))} className="flex-1 accent-sky-400" />
                <span className="w-4 font-mono text-white">{fatigue}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-16 text-slate-300">Soreness</span>
                <input type="range" min={1} max={5} value={soreness} onChange={(e) => setSoreness(Number(e.target.value))} className="flex-1 accent-amber-400" />
                <span className="w-4 font-mono text-white">{soreness}</span>
              </div>
              <label className="block">
                <span className="text-slate-400">Sleep (hours)</span>
                <input type="number" step="0.5" min={0} max={24} value={sleepHours} onChange={(e) => setSleepHours(e.target.value)} className="mt-0.5 w-full rounded border border-white/15 bg-black/45 px-2 py-1 text-white" />
              </label>
            </div>
            <button
              type="button"
              disabled={busy === "fb"}
              onClick={() =>
                void runAction("fb", () =>
                  saveSessionFeedbackAction({
                    difficultyRating: diffRating,
                    fatigueLevel: fatigue,
                    sorenessLevel: soreness,
                    sleepHours: sleepHours ? Number(sleepHours) : null,
                  }),
                )
              }
              className="mt-4 w-full rounded-full border border-sky-400/55 bg-sky-500/20 py-2 font-hud text-xs font-bold uppercase text-sky-100"
            >
              Log Feedback
            </button>
          </section>
        </div>

        {/* Evaluations History */}
        <section
          className="rounded-xl border p-5 backdrop-blur-md"
          style={{
            backgroundColor: theme.panelBg,
            borderColor: `rgba(${theme.primaryRgb}, 0.35)`,
          }}
        >
          <p className="font-hud text-xs font-bold uppercase tracking-[0.2em] text-white">
            Weekly Evaluations ({evaluations.length})
          </p>
          {evaluations.length === 0 ? (
            <p className="mt-2 text-xs text-slate-400">No evaluations recorded yet.</p>
          ) : (
            <div className="mt-3 space-y-2">
              {evaluations.map((ev) => (
                <div
                  key={ev.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded border border-white/10 bg-black/35 px-3 py-2 text-xs"
                >
                  <span>
                    <strong className="text-white">{ev.week_start_date}</strong> ·{" "}
                    <span className="uppercase text-sky-300">{ev.readiness_verdict}</span> —{" "}
                    {ev.summary_message}
                  </span>
                  <span className="font-mono text-[11px] text-slate-400">
                    {ev.completion_rate}% · {ev.sets_logged} sets
                  </span>
                </div>
              ))}
            </div>
          )}
          <div className="mt-4 flex items-start gap-2 border-t border-white/10 pt-3 text-[11px] text-slate-400">
            <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" aria-hidden="true" />
            <p>
              Server-only evaluation &amp; unlock RPCs enforce unique (user, character, rank) keys so arcs and XP cannot be duplicated. Character switching is locked until you reach Training Rank B on your current character.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}

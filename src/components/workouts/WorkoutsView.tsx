"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Dumbbell,
  Info,
  ShieldAlert,
} from "lucide-react";
import { logWorkoutSetAction } from "@/app/dashboard/workouts/actions";
import type { CharacterProfile } from "@/lib/characters";
import type {
  GeneratedExerciseSlot,
  GeneratedWorkoutPlan,
  PlanPhaseNumber,
  ProgressionRecommendation,
} from "@/lib/workouts/engine";
import type { GeneratedCharacterRoadmap } from "@/lib/workouts/roadmap";
import { HoloPanel } from "../HoloPanel";
import { cn } from "@/lib/utils";

const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

export interface RecentWorkoutLog {
  id: string;
  logged_date: string;
  exercise_name: string;
  sets_completed: number | null;
  reps_completed: string | null;
  weight_kg: number | null;
  difficulty_rating: number | null;
  pain_flag: boolean;
}

interface WorkoutsViewProps {
  phasePlans: Record<PlanPhaseNumber, GeneratedWorkoutPlan>;
  activePhaseNumber: PlanPhaseNumber;
  roadmap: GeneratedCharacterRoadmap;
  currentMonthNumber: number;
  character: CharacterProfile;
  todayDayOfWeek: number; // 1..7 (Mon..Sun)
  recentLogs: RecentWorkoutLog[];
}

export function WorkoutsView({
  phasePlans,
  activePhaseNumber,
  roadmap,
  currentMonthNumber,
  character,
  todayDayOfWeek,
  recentLogs,
}: WorkoutsViewProps) {
  const [view, setView] = useState<"daily" | "weekly" | "roadmap">("daily");
  const [selectedPhase, setSelectedPhase] =
    useState<PlanPhaseNumber>(activePhaseNumber);
  const [selectedDay, setSelectedDay] = useState(todayDayOfWeek);
  const plan = phasePlans[selectedPhase];
  const isPreviewingFuturePhase = selectedPhase > activePhaseNumber;
  const [expandedSlug, setExpandedSlug] = useState<string | null>(null);
  const [loggingSlug, setLoggingSlug] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<ProgressionRecommendation | null>(
    null,
  );
  const [logError, setLogError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Quick-log form state
  const [setsVal, setSetsVal] = useState(3);
  const [repsVal, setRepsVal] = useState("10");
  const [weightVal, setWeightVal] = useState("");
  const [difficultyVal, setDifficultyVal] = useState(6);
  const [painFlag, setPainFlag] = useState(false);
  const [targetsMet, setTargetsMet] = useState(true);
  const [notesVal, setNotesVal] = useState("");

  const activeDay =
    plan.days.find((d) => d.dayOfWeek === selectedDay) ?? plan.days[0]!;

  function openLogForm(slot: GeneratedExerciseSlot) {
    setLoggingSlug(slot.exercise.slug);
    setSetsVal(slot.sets);
    setRepsVal(slot.repsOrDuration);
    setWeightVal("");
    setDifficultyVal(6);
    setPainFlag(false);
    setTargetsMet(true);
    setNotesVal("");
    setFeedback(null);
    setLogError(null);
  }

  async function submitLog(slot: GeneratedExerciseSlot) {
    setSubmitting(true);
    setLogError(null);
    try {
      const result = await logWorkoutSetAction({
        exerciseSlug: slot.exercise.slug,
        setsCompleted: setsVal,
        repsCompleted: repsVal,
        weightKg: weightVal ? Number(weightVal) : null,
        difficultyRating: difficultyVal,
        painFlag,
        targetsMet,
        notes: notesVal,
      });
      if (!result.ok) {
        setLogError(result.error ?? "Could not save workout log.");
        return;
      }
      setFeedback(result.recommendation ?? null);
      setLoggingSlug(null);
    } finally {
      setSubmitting(false);
    }
  }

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
            {character.name} · Deterministic Rule Engine
          </p>
          <h1 className="holo-glow-text mt-1 font-display text-2xl font-extrabold uppercase tracking-[0.06em] text-white sm:text-3xl">
            {plan.planName}
          </h1>
          <div className="mt-2 flex flex-wrap gap-2 font-hud text-[11px] font-bold uppercase tracking-[0.14em]">
            <span className="border border-sky-400/35 bg-sky-500/10 px-2.5 py-0.5 text-sky-200">
              {plan.phaseLabel}
            </span>
            <span className="border border-amber-400/35 bg-amber-500/10 px-2.5 py-0.5 text-amber-200">
              Complexity: {plan.complexityScore} / 3.0
            </span>
            <span className="inline-flex items-center gap-1 border border-purple-400/35 bg-purple-500/10 px-2.5 py-0.5 text-purple-200">
              <Clock className="h-3 w-3" aria-hidden="true" />~
              {plan.estimatedWeeklyMinutes} min / week
            </span>
          </div>
        </div>

        {/* View switcher */}
        <div className="inline-flex rounded-full border border-white/15 bg-[#050915] p-1">
          {(
            [
              { id: "daily", label: "Daily" },
              { id: "weekly", label: "Weekly" },
              { id: "roadmap", label: `${roadmap.estimatedMonths} Mo Plan` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setView(tab.id)}
              className={cn(
                "rounded-full px-4 py-1.5 font-hud text-xs font-bold uppercase tracking-[0.16em] transition",
                view === tab.id
                  ? "bg-purple-600/60 text-white"
                  : "text-slate-400 hover:text-white",
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Personalized Multi-Month Journey Strip */}
      <HoloPanel className="flex flex-wrap items-center justify-between gap-4 border-purple-400/35 px-5 py-4">
        <div>
          <p className="font-hud text-[11px] font-bold uppercase tracking-[0.2em] text-purple-300">
            {roadmap.arcTitle} · Estimated Full Journey
          </p>
          <p className="mt-0.5 text-sm font-semibold text-white">
            ~{roadmap.estimatedMonths} months{" "}
            <span className="font-normal text-slate-400">
              (realistic range: {roadmap.rangeMinMonths}–{roadmap.rangeMaxMonths}{" "}
              months · currently Month {currentMonthNumber} of{" "}
              {roadmap.estimatedMonths})
            </span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {view !== "roadmap" && (
            <button
              type="button"
              onClick={() => setView("roadmap")}
              className="rounded-full border border-purple-400/60 bg-purple-500/20 px-4 py-1.5 font-hud text-[11px] font-bold uppercase tracking-[0.16em] text-purple-100 hover:bg-purple-500/30"
            >
              View Full {roadmap.estimatedMonths}-Month Plan
            </button>
          )}
          <Link
            href="/onboarding?edit=1"
            className="rounded-full border border-white/20 px-4 py-1.5 font-hud text-[11px] font-bold uppercase tracking-[0.16em] text-slate-300 hover:border-white/40 hover:text-white"
          >
            Update My Details
          </Link>
        </div>
      </HoloPanel>

      {/* Gentle Activity Banner */}
      {plan.gentleActivityOnly && (
        <div className="flex items-start gap-3 border border-amber-400/45 bg-amber-500/10 px-5 py-4 text-xs text-amber-100">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" aria-hidden="true" />
          <p>
            <strong>Gentle Activity Mode Active:</strong> Your screening flagged
            a medical clearance recommendation. Exercises are capped to gentle
            low-impact movement until you confirm clearance in{" "}
            <Link href="/onboarding?edit=1" className="underline">
              onboarding
            </Link>
            .
          </p>
        </div>
      )}

      {/* Body Tendency Guidance */}
      {plan.tendencyGuidance && (
        <div className="flex items-start gap-3 border border-sky-400/25 bg-sky-500/5 px-5 py-3 text-xs text-slate-200">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-300" aria-hidden="true" />
          <p>{plan.tendencyGuidance}</p>
        </div>
      )}

      {/* Progression Feedback Alert after logging */}
      {feedback && (
        <div
          role="status"
          className={cn(
            "flex items-start gap-3 border px-5 py-4 text-xs",
            feedback.action === "stop_and_check"
              ? "border-rose-400/60 bg-rose-500/15 text-rose-100"
              : feedback.action === "progress"
                ? "border-emerald-400/50 bg-emerald-500/10 text-emerald-100"
                : "border-sky-400/40 bg-sky-500/10 text-sky-100",
          )}
        >
          {feedback.action === "stop_and_check" ? (
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-300" />
          ) : (
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" />
          )}
          <div>
            <p className="font-hud font-bold uppercase tracking-[0.18em]">
              Workout Logged ·{" "}
              {feedback.action === "stop_and_check"
                ? "Progression Paused"
                : feedback.action === "progress"
                  ? "Ready to Progress"
                  : feedback.action === "reduce"
                    ? "Hold / Reduce"
                    : "Hold Target"}
            </p>
            <p className="mt-1 leading-relaxed">{feedback.message}</p>
          </div>
        </div>
      )}

      {/* Progressive Phase Selector (Start Simple -> Step Up Complexity) */}
      {view !== "roadmap" && (
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-hud text-[11px] font-bold uppercase tracking-[0.18em] text-slate-300">
              Training Phase Progression (Starts Simple → Increases Complexity)
            </p>
            {isPreviewingFuturePhase && (
              <span className="font-hud text-[10px] font-bold uppercase tracking-[0.16em] text-amber-300">
                Previewing Future Phase · Unlock After Pain-Free Mastery
              </span>
            )}
          </div>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {roadmap.phases.map((phase) => {
              const pNum = phase.phaseNumber as PlanPhaseNumber;
              const pPlan = phasePlans[pNum];
              const isSelected = selectedPhase === pNum;
              const isCurrent = pNum === activePhaseNumber;
              return (
                <button
                  key={pNum}
                  type="button"
                  onClick={() => setSelectedPhase(pNum)}
                  className={cn(
                    "border p-3 text-left transition",
                    isSelected
                      ? "border-purple-400 bg-purple-500/20 text-white"
                      : "border-white/12 bg-[#050916]/85 text-slate-300 hover:border-sky-400/50",
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-hud text-[10px] font-bold uppercase tracking-[0.16em] text-sky-300">
                      Phase {pNum} · Mo {phase.startMonth}
                      {phase.endMonth > phase.startMonth ? `–${phase.endMonth}` : ""}
                    </span>
                    <span
                      className={cn(
                        "rounded-full border px-1.5 py-0.5 font-hud text-[9px] font-bold uppercase",
                        isCurrent
                          ? "border-emerald-400/60 bg-emerald-500/15 text-emerald-200"
                          : "border-white/15 text-slate-400",
                      )}
                    >
                      {isCurrent ? "Active" : pNum > activePhaseNumber ? "Preview" : "Done"}
                    </span>
                  </div>
                  <p className="mt-1 font-display text-xs font-bold uppercase text-white">
                    {phase.title}
                  </p>
                  <p className="mt-0.5 font-mono text-[10px] text-amber-200/90">
                    Complexity {pPlan.complexityScore}/3.0 · ~{pPlan.estimatedWeeklyMinutes}m/wk
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* DAILY VIEW */}
      {view === "daily" && (
        <div className="space-y-6">
          <div className="grid grid-cols-7 gap-2">
            {plan.days.map((day) => {
              const active = day.dayOfWeek === selectedDay;
              return (
                <button
                  key={day.dayOfWeek}
                  type="button"
                  onClick={() => setSelectedDay(day.dayOfWeek)}
                  className={cn(
                    "border px-2 py-2.5 text-center transition",
                    active
                      ? "border-purple-400 bg-purple-500/25 text-white"
                      : day.isRestDay
                        ? "border-white/10 bg-[#050812] text-slate-500 hover:border-white/25"
                        : "border-white/15 bg-[#070d1c] text-slate-200 hover:border-sky-400/50",
                  )}
                >
                  <p className="font-hud text-xs font-bold uppercase">
                    {DAY_NAMES[day.dayOfWeek - 1]}
                  </p>
                  <p className="mt-0.5 text-[10px] opacity-80">
                    {day.isRestDay ? "Rest" : `${day.estimatedMinutes}m`}
                  </p>
                </button>
              );
            })}
          </div>

          <HoloPanel className="p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
              <div>
                <p className="font-hud text-xs font-bold uppercase tracking-[0.2em] text-sky-300">
                  {DAY_NAMES[activeDay.dayOfWeek - 1]} · {activeDay.category}
                </p>
                <h2 className="mt-0.5 font-display text-xl font-bold uppercase text-white">
                  {activeDay.title}
                </h2>
              </div>
              {!activeDay.isRestDay && (
                <span className="font-mono text-xs text-slate-400">
                  ~{activeDay.estimatedMinutes} min
                </span>
              )}
            </div>

            {activeDay.isRestDay ? (
              <div className="py-10 text-center">
                <p className="font-display text-lg font-bold uppercase text-emerald-300">
                  Protected Rest Day
                </p>
                <p className="mt-2 text-sm text-slate-400">
                  Recovery builds strength. Rest days are never penalised and
                  never break streaks.
                </p>
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                {activeDay.exercises.map((slot) => {
                  const isExpanded = expandedSlug === slot.exercise.slug;
                  const isLogging = loggingSlug === slot.exercise.slug;
                  return (
                    <div
                      key={`${activeDay.dayOfWeek}-${slot.slotOrder}`}
                      className="border border-white/12 bg-[#040814]/85 p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-hud text-xs font-bold text-purple-300">
                              0{slot.slotOrder}
                            </span>
                            <h3 className="font-display text-base font-bold text-white">
                              {slot.exercise.name}
                            </h3>
                            <span className="border border-white/15 px-2 py-0.5 font-hud text-[10px] font-bold uppercase text-slate-300">
                              {slot.exercise.difficulty}
                            </span>
                            {slot.substitutedFrom && (
                              <span className="border border-amber-400/40 bg-amber-500/10 px-2 py-0.5 font-hud text-[10px] font-semibold uppercase text-amber-200">
                                Adapted
                              </span>
                            )}
                          </div>
                          <p className="mt-1.5 font-mono text-xs text-sky-200">
                            {slot.sets} sets × {slot.repsOrDuration}
                            {slot.restSeconds > 0
                              ? ` · Rest ${slot.restSeconds}s`
                              : ""}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            Muscles: {slot.exercise.primaryMuscles.join(", ")} ·
                            Gear: {slot.exercise.equipmentRequired.join(", ")}
                          </p>
                          {slot.substitutedFrom && slot.substitutionReason && (
                            <p className="mt-1 text-[11px] text-amber-200/90">
                              Substituted from {slot.substitutedFrom} —{" "}
                              {slot.substitutionReason}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedSlug(isExpanded ? null : slot.exercise.slug)
                            }
                            className="inline-flex items-center gap-1 rounded-full border border-white/20 px-3 py-1.5 font-hud text-[11px] font-bold uppercase tracking-[0.14em] text-slate-300 hover:border-white/45"
                          >
                            Guide
                            {isExpanded ? (
                              <ChevronUp className="h-3.5 w-3.5" />
                            ) : (
                              <ChevronDown className="h-3.5 w-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              isLogging ? setLoggingSlug(null) : openLogForm(slot)
                            }
                            className="inline-flex items-center gap-1 rounded-full border border-purple-400/70 bg-purple-600/30 px-4 py-1.5 font-hud text-[11px] font-bold uppercase tracking-[0.14em] text-white hover:bg-purple-600/45"
                          >
                            <Dumbbell className="h-3 w-3" aria-hidden="true" />
                            Log
                          </button>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="mt-4 space-y-2 border-t border-white/10 pt-3 text-xs text-slate-300">
                          <p>
                            <strong className="text-white">Instructions:</strong>{" "}
                            {slot.exercise.instructions}
                          </p>
                          <p>
                            <strong className="text-white">
                              Progression Target:
                            </strong>{" "}
                            {slot.progressionTarget}
                          </p>
                          <p>
                            <strong className="text-amber-200">
                              Safety Notes:
                            </strong>{" "}
                            {slot.exercise.safetyNotes}
                          </p>
                          <p>
                            <strong className="text-slate-200">
                              Common Mistakes:
                            </strong>{" "}
                            {slot.exercise.commonMistakes.join("; ")}
                          </p>
                        </div>
                      )}

                      {isLogging && (
                        <div className="mt-4 space-y-3 border-t border-purple-400/30 pt-4 text-xs">
                          {logError && (
                            <p className="text-rose-300">{logError}</p>
                          )}
                          <div className="grid gap-3 sm:grid-cols-4">
                            <label className="block">
                              <span className="font-hud uppercase text-slate-400">
                                Sets
                              </span>
                              <input
                                type="number"
                                min={0}
                                max={50}
                                value={setsVal}
                                onChange={(e) =>
                                  setSetsVal(Number(e.target.value))
                                }
                                className="mt-1 w-full rounded-sm border border-sky-400/25 bg-[#070d1c] px-2.5 py-1.5 text-white"
                              />
                            </label>
                            <label className="block">
                              <span className="font-hud uppercase text-slate-400">
                                Reps / Time
                              </span>
                              <input
                                type="text"
                                value={repsVal}
                                onChange={(e) => setRepsVal(e.target.value)}
                                className="mt-1 w-full rounded-sm border border-sky-400/25 bg-[#070d1c] px-2.5 py-1.5 text-white"
                              />
                            </label>
                            <label className="block">
                              <span className="font-hud uppercase text-slate-400">
                                Weight (kg)
                              </span>
                              <input
                                type="number"
                                min={0}
                                step="0.5"
                                value={weightVal}
                                onChange={(e) => setWeightVal(e.target.value)}
                                placeholder="Optional"
                                className="mt-1 w-full rounded-sm border border-sky-400/25 bg-[#070d1c] px-2.5 py-1.5 text-white"
                              />
                            </label>
                            <label className="block">
                              <span className="font-hud uppercase text-slate-400">
                                Difficulty (1–10)
                              </span>
                              <input
                                type="number"
                                min={1}
                                max={10}
                                value={difficultyVal}
                                onChange={(e) =>
                                  setDifficultyVal(Number(e.target.value))
                                }
                                className="mt-1 w-full rounded-sm border border-sky-400/25 bg-[#070d1c] px-2.5 py-1.5 text-white"
                              />
                            </label>
                          </div>

                          <div className="flex flex-wrap gap-5">
                            <label className="inline-flex items-center gap-2 text-slate-200">
                              <input
                                type="checkbox"
                                checked={targetsMet}
                                onChange={(e) =>
                                  setTargetsMet(e.target.checked)
                                }
                                className="accent-emerald-500"
                              />
                              Targets met cleanly
                            </label>
                            <label className="inline-flex items-center gap-2 text-rose-200">
                              <input
                                type="checkbox"
                                checked={painFlag}
                                onChange={(e) => setPainFlag(e.target.checked)}
                                className="accent-rose-500"
                              />
                              Pain flag (stops progression)
                            </label>
                          </div>

                          <input
                            type="text"
                            value={notesVal}
                            onChange={(e) => setNotesVal(e.target.value)}
                            placeholder="Optional session notes..."
                            className="w-full rounded-sm border border-sky-400/25 bg-[#070d1c] px-3 py-1.5 text-white"
                          />

                          <button
                            type="button"
                            disabled={submitting}
                            onClick={() => void submitLog(slot)}
                            className="rounded-full border border-emerald-400/70 bg-emerald-500/20 px-5 py-2 font-hud text-xs font-bold uppercase tracking-[0.18em] text-emerald-100 hover:bg-emerald-500/30 disabled:opacity-60"
                          >
                            {submitting ? "Saving Log..." : "Save Workout Log"}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </HoloPanel>
        </div>
      )}

      {/* WEEKLY VIEW */}
      {view === "weekly" && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {plan.days.map((day) => (
            <HoloPanel key={day.dayOfWeek} className="p-5">
              <div className="flex items-center justify-between">
                <span className="font-hud text-xs font-bold uppercase tracking-[0.18em] text-sky-300">
                  {DAY_NAMES[day.dayOfWeek - 1]}
                </span>
                <span className="font-mono text-[11px] text-slate-400">
                  {day.isRestDay ? "Rest" : `~${day.estimatedMinutes} min`}
                </span>
              </div>
              <h3 className="mt-1 font-display text-sm font-bold uppercase text-white">
                {day.title}
              </h3>
              {day.isRestDay ? (
                <p className="mt-3 text-xs text-emerald-300/90">
                  Protected recovery day
                </p>
              ) : (
                <ul className="mt-3 space-y-1.5 text-xs text-slate-300">
                  {day.exercises.map((slot) => (
                    <li key={slot.slotOrder} className="flex justify-between gap-2">
                      <span className="truncate">{slot.exercise.name}</span>
                      <span className="shrink-0 font-mono text-slate-400">
                        {slot.sets}×
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              <button
                type="button"
                onClick={() => {
                  setSelectedDay(day.dayOfWeek);
                  setView("daily");
                }}
                className="mt-4 font-hud text-[11px] font-bold uppercase tracking-[0.16em] text-purple-300 hover:text-purple-200"
              >
                Open Day →
              </button>
            </HoloPanel>
          ))}
        </div>
      )}

      {/* MULTI-MONTH ROADMAP VIEW */}
      {view === "roadmap" && (
        <div className="space-y-6">
          {/* Timeline Summary + Transparent Factors */}
          <HoloPanel className="p-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <p className="font-hud text-xs font-bold uppercase tracking-[0.22em] text-purple-300">
                  Personalized Multi-Month Plan · {roadmap.equipmentTierLabel}
                </p>
                <h2 className="mt-1 font-display text-2xl font-extrabold uppercase text-white">
                  {roadmap.arcTitle}: ~{roadmap.estimatedMonths} Months
                </h2>
                <p className="mt-1.5 max-w-3xl text-xs leading-relaxed text-slate-300">
                  {roadmap.finalGoalSummary}
                </p>
              </div>
              <div className="border border-sky-400/35 bg-sky-500/10 px-4 py-2.5 text-center">
                <p className="font-hud text-[10px] font-bold uppercase tracking-[0.18em] text-sky-300">
                  Est. Range
                </p>
                <p className="font-display text-xl font-extrabold text-white">
                  {roadmap.rangeMinMonths}–{roadmap.rangeMaxMonths} Mo
                </p>
              </div>
            </div>

            <p className="mt-4 text-xs text-slate-300">
              <strong className="text-white">How the weekly schedule works:</strong>{" "}
              The Daily &amp; Weekly tabs show your repeating{" "}
              <strong>7-day training split</strong> (with protected rest days).
              Instead of random new workouts every day, real athletes repeat the
              split across <strong>{roadmap.estimatedMonths} months</strong> while
              steadily advancing reps, load, tempo, and conditioning phase by phase
              — with a lighter <strong>deload Week 4</strong> each month.
            </p>

            {/* Transparent Timeline Factors */}
            <div className="mt-5">
              <p className="font-hud text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400">
                Calculated From Your Saved Profile Details
              </p>
              <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {roadmap.factors.map((f, i) => (
                  <div
                    key={i}
                    className="border border-white/10 bg-[#040814]/85 p-3 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-white">{f.label}</span>
                      <span
                        className={cn(
                          "font-mono text-[11px] font-bold",
                          f.deltaMonths > 0
                            ? "text-amber-300"
                            : f.deltaMonths < 0
                              ? "text-emerald-300"
                              : "text-sky-300",
                        )}
                      >
                        {f.deltaMonths > 0
                          ? `+${f.deltaMonths} mo`
                          : f.deltaMonths < 0
                            ? `${f.deltaMonths} mo`
                            : "Base"}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-400">{f.note}</p>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-[11px] text-sky-200/90">
                {roadmap.bmiCategoryNote}
              </p>
            </div>

            {/* Honest Expectations Notice */}
            <div className="mt-5 flex items-start gap-2.5 border border-amber-400/35 bg-amber-500/10 p-3.5 text-[11px] text-amber-100">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
              <p>{roadmap.honestyDisclaimer}</p>
            </div>
          </HoloPanel>

          {/* 4-Phase Arc Overview */}
          <div className="grid gap-4 md:grid-cols-2">
            {roadmap.phases.map((phase) => {
              const isActivePhase =
                currentMonthNumber >= phase.startMonth &&
                currentMonthNumber <= phase.endMonth;
              return (
                <HoloPanel
                  key={phase.phaseNumber}
                  className={cn(
                    "p-5",
                    isActivePhase && "border-purple-400/70 bg-purple-950/15",
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-hud text-xs font-bold uppercase tracking-[0.2em] text-sky-300">
                      Phase {phase.phaseNumber} · Month {phase.startMonth}
                      {phase.endMonth > phase.startMonth
                        ? `–${phase.endMonth}`
                        : ""}{" "}
                      ({phase.durationMonths} mo)
                    </p>
                    {isActivePhase && (
                      <span className="rounded-full border border-purple-400/60 bg-purple-500/20 px-2.5 py-0.5 font-hud text-[10px] font-bold uppercase text-purple-100">
                        Current Phase
                      </span>
                    )}
                  </div>
                  <h3 className="mt-1 font-display text-lg font-bold uppercase text-white">
                    {phase.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                    {phase.focus}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px]">
                    <div className="flex flex-wrap gap-2">
                      <span className="border border-white/15 bg-[#050915] px-2 py-0.5 text-sky-200">
                        {phase.effortRange}
                      </span>
                      <span className="border border-white/15 bg-[#050915] px-2 py-0.5 text-purple-200">
                        {phase.volumeLabel}
                      </span>
                      <span className="border border-amber-400/35 bg-amber-500/10 px-2 py-0.5 text-amber-200">
                        Complexity {phasePlans[phase.phaseNumber as PlanPhaseNumber].complexityScore}/3.0
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedPhase(phase.phaseNumber as PlanPhaseNumber);
                        setView("daily");
                      }}
                      className="font-hud text-[10px] font-bold uppercase tracking-[0.14em] text-purple-300 hover:text-purple-100"
                    >
                      Inspect Phase {phase.phaseNumber} Workouts →
                    </button>
                  </div>
                  <dl className="mt-3 space-y-2 border-t border-white/10 pt-3 text-xs">
                    <div>
                      <dt className="font-hud text-[10px] uppercase tracking-[0.14em] text-slate-400">
                        Physique &amp; Performance Target
                      </dt>
                      <dd className="text-slate-200">{phase.physiqueTarget}</dd>
                    </div>
                    <div>
                      <dt className="font-hud text-[10px] uppercase tracking-[0.14em] text-slate-400">
                        How to Progress ({roadmap.equipmentTierLabel})
                      </dt>
                      <dd className="text-slate-200">{phase.progressionStrategy}</dd>
                    </div>
                    <div>
                      <dt className="font-hud text-[10px] uppercase tracking-[0.14em] text-slate-400">
                        Nutrition &amp; Recovery
                      </dt>
                      <dd className="text-emerald-200/90">{phase.nutritionNote}</dd>
                    </div>
                    <div>
                      <dt className="font-hud text-[10px] uppercase tracking-[0.14em] text-slate-400">
                        Phase Graduation Checkpoint
                      </dt>
                      <dd className="text-amber-200">{phase.checkpoint}</dd>
                    </div>
                  </dl>
                </HoloPanel>
              );
            })}
          </div>

          {/* Month-by-Month Schedule (Month 1 -> Month N) */}
          <HoloPanel className="p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
              <h2 className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-[0.1em] text-white">
                <Calendar className="h-4 w-4 text-purple-300" aria-hidden="true" />
                Complete Month-by-Month Schedule (Month 1 → Month{" "}
                {roadmap.estimatedMonths})
              </h2>
              <span className="font-mono text-[11px] text-slate-400">
                Every month includes Week-4 deload option
              </span>
            </div>

            <div className="mt-4 space-y-2.5">
              {roadmap.months.map((m) => {
                const isCurrent = m.monthNumber === currentMonthNumber;
                return (
                  <div
                    key={m.monthNumber}
                    className={cn(
                      "grid gap-3 border p-4 text-xs md:grid-cols-[120px_1fr_1fr]",
                      isCurrent
                        ? "border-purple-400/70 bg-purple-950/20"
                        : "border-white/10 bg-[#040814]/80",
                    )}
                  >
                    <div>
                      <p className="font-display text-base font-extrabold text-white">
                        Month {m.monthNumber}
                      </p>
                      <p className="font-hud text-[10px] font-bold uppercase text-sky-300">
                        Phase {m.phaseNumber}
                      </p>
                      {isCurrent && (
                        <span className="mt-1 inline-block rounded-full border border-purple-400/50 bg-purple-500/20 px-2 py-0.5 font-hud text-[9px] font-bold uppercase text-purple-100">
                          You Are Here
                        </span>
                      )}
                      <p className="mt-1 font-mono text-[10px] text-slate-400">
                        ~{m.estimatedWeeklyMinutes} min/wk · {m.volumeMultiplier}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="font-semibold text-white">{m.phaseTitle}</p>
                      <p className="text-slate-300">{m.focus}</p>
                      <p className="text-[11px] text-sky-200/90">
                        Effort: {m.effortTarget}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-slate-200">
                        <strong className="text-white">Progression:</strong>{" "}
                        {m.keyProgression}
                      </p>
                      <p className="text-[11px] text-amber-200/90">
                        <strong>Checkpoint:</strong> {m.checkpoint}
                      </p>
                      <p className="text-[10px] text-emerald-300/80">
                        {m.deloadNote}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Beyond Final Month */}
            <div className="mt-5 border border-emerald-400/35 bg-emerald-500/10 p-4 text-xs text-emerald-100">
              <p className="font-hud font-bold uppercase tracking-[0.18em] text-emerald-300">
                Beyond Month {roadmap.estimatedMonths}: Maintenance &amp; Next Arc
              </p>
              <p className="mt-1 leading-relaxed">
                Once you hit the Phase 4 benchmarks consistently, you can maintain
                your physique with 3–4 quality sessions/week, push new skill goals,
                or switch characters in your profile while keeping all workout
                history intact.
              </p>
            </div>
          </HoloPanel>
        </div>
      )}

      {/* Honest Dropped / Trimmed Slots Notice */}
      {plan.droppedSlots.length > 0 && (
        <HoloPanel className="p-5">
          <h2 className="font-hud text-xs font-bold uppercase tracking-[0.2em] text-amber-300">
            Slots Adapted or Dropped Safely ({plan.droppedSlots.length})
          </h2>
          <ul className="mt-3 space-y-1.5 text-xs text-slate-300">
            {plan.droppedSlots.map((drop, i) => (
              <li key={i}>
                <strong className="text-white">
                  {DAY_NAMES[drop.dayOfWeek - 1]} — {drop.originalExercise}:
                </strong>{" "}
                {drop.reason}
              </li>
            ))}
          </ul>
        </HoloPanel>
      )}

      {/* Recent Real Workout Logs */}
      <HoloPanel className="p-6">
        <h2 className="font-display text-sm font-bold uppercase tracking-[0.1em] text-white">
          Recent Logged Sessions (Real Data)
        </h2>
        {recentLogs.length === 0 ? (
          <p className="mt-3 text-xs text-slate-400">
            No workouts logged yet. Log your first exercise above to start
            building real progression history.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 font-hud uppercase tracking-[0.14em] text-slate-400">
                  <th className="py-2 pr-4">Date</th>
                  <th className="py-2 pr-4">Exercise</th>
                  <th className="py-2 pr-4">Sets / Reps</th>
                  <th className="py-2 pr-4">Weight</th>
                  <th className="py-2 pr-4">Diff</th>
                  <th className="py-2">Pain</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-200">
                {recentLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="py-2 pr-4 font-mono text-slate-400">
                      {log.logged_date}
                    </td>
                    <td className="py-2 pr-4 font-medium">{log.exercise_name}</td>
                    <td className="py-2 pr-4 font-mono">
                      {log.sets_completed ?? "—"} × {log.reps_completed ?? "—"}
                    </td>
                    <td className="py-2 pr-4 font-mono">
                      {log.weight_kg !== null ? `${log.weight_kg} kg` : "BW"}
                    </td>
                    <td className="py-2 pr-4 font-mono">
                      {log.difficulty_rating ?? "—"}/10
                    </td>
                    <td className="py-2">
                      {log.pain_flag ? (
                        <span className="text-rose-300 font-semibold">Yes</span>
                      ) : (
                        <span className="text-emerald-300">No</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </HoloPanel>
    </div>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  CalendarHeart,
  Check,
  CheckCircle2,
  HeartPulse,
  Lock,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import {
  deleteCyclePreferencesAction,
  deleteHealthCheckInAction,
  saveCyclePreferencesAction,
  submitHealthCheckInAction,
} from "@/app/dashboard/health/actions";
import {
  ADJUSTMENT_LABELS,
  ADJUSTMENT_PREFERENCES,
  CYCLE_REGULARITY_OPTIONS,
  HEALTH_SYMPTOM_LABELS,
  HEALTH_SYMPTOMS,
  SEVERITY_LEVELS,
  type AdjustmentPreference,
  type CycleRegularity,
  type CycleTrackingStatus,
  type HealthSymptom,
  type HealthWorkoutAdaptation,
  type SymptomSeverity,
} from "@/lib/health/recovery";
import { HoloPanel } from "../HoloPanel";
import { cn } from "@/lib/utils";

export interface SavedCyclePrefs {
  tracking_status: CycleTrackingStatus;
  tracking_enabled: boolean;
  cycle_regularity: CycleRegularity | null;
  average_cycle_length: number | null;
  average_period_duration: number | null;
  last_period_start: string | null;
  common_symptoms: string[];
  reminders_enabled: boolean;
  auto_suggest_enabled: boolean;
}

export interface SavedCheckInRow {
  id: string;
  check_in_date: string;
  symptoms: string[];
  severity: string;
  energy_level: number;
  preferred_adjustment: string;
  adaptation_action: string;
  additional_notes: string | null;
}

export interface SavedRecoveryDayRow {
  id: string;
  recovery_date: string;
  reason_category: string;
  rescheduled_to_date: string | null;
  notes: string | null;
}

interface HealthRecoveryViewProps {
  todayDateStr: string;
  initialCyclePrefs: SavedCyclePrefs;
  optionalCycleEstimate: { dayNumber: number; disclaimer: string } | null;
  initialTodayCheckIn: SavedCheckInRow | null;
  initialTodayAdaptation: HealthWorkoutAdaptation | null;
  recentCheckIns: SavedCheckInRow[];
  recoveryDays: SavedRecoveryDayRow[];
}

export function HealthRecoveryView({
  todayDateStr,
  initialCyclePrefs,
  optionalCycleEstimate,
  initialTodayCheckIn,
  initialTodayAdaptation,
  recentCheckIns,
  recoveryDays,
}: HealthRecoveryViewProps) {
  const router = useRouter();

  // Daily check-in state
  const [symptoms, setSymptoms] = useState<HealthSymptom[]>(
    initialTodayCheckIn?.symptoms.length
      ? (initialTodayCheckIn.symptoms as HealthSymptom[])
      : ["feeling_normal"],
  );
  const [severity, setSeverity] = useState<SymptomSeverity>(
    (initialTodayCheckIn?.severity as SymptomSeverity) ?? "none",
  );
  const [energyLevel, setEnergyLevel] = useState(
    initialTodayCheckIn?.energy_level ?? 4,
  );
  const [preferredAdjustment, setPreferredAdjustment] =
    useState<AdjustmentPreference>(
      (initialTodayCheckIn?.preferred_adjustment as AdjustmentPreference) ??
        "continue",
    );
  const [notes, setNotes] = useState(
    initialTodayCheckIn?.additional_notes ?? "",
  );
  const [rescheduleDate, setRescheduleDate] = useState("");
  const [adaptation, setAdaptation] = useState<HealthWorkoutAdaptation | null>(
    initialTodayAdaptation,
  );
  const [checkInMsg, setCheckInMsg] = useState<string | null>(null);
  const [checkInBusy, setCheckInBusy] = useState(false);

  // Optional cycle prefs state
  const [cyclePrefs, setCyclePrefs] =
    useState<SavedCyclePrefs>(initialCyclePrefs);
  const [commonSymptomsText, setCommonSymptomsText] = useState(
    initialCyclePrefs.common_symptoms.join(", "),
  );
  const [cycleMsg, setCycleMsg] = useState<string | null>(null);
  const [cycleBusy, setCycleBusy] = useState(false);

  function toggleSymptom(sym: HealthSymptom) {
    setSymptoms((prev) => {
      if (sym === "feeling_normal") return ["feeling_normal"];
      const withoutNormal = prev.filter((s) => s !== "feeling_normal");
      if (withoutNormal.includes(sym)) {
        const next = withoutNormal.filter((s) => s !== sym);
        return next.length > 0 ? next : ["feeling_normal"];
      }
      return [...withoutNormal, sym];
    });
  }

  async function handleSaveCheckIn() {
    setCheckInBusy(true);
    setCheckInMsg(null);
    try {
      const res = await submitHealthCheckInAction({
        checkInDate: todayDateStr,
        symptoms,
        severity,
        energyLevel,
        preferredAdjustment,
        additionalNotes: notes,
        rescheduleToDate: rescheduleDate,
      });
      if (!res.ok) {
        setCheckInMsg(res.error ?? "Could not save check-in.");
        return;
      }
      setAdaptation(res.adaptation ?? null);
      setCheckInMsg("Daily check-in saved and workout recommendation updated.");
      router.refresh();
    } finally {
      setCheckInBusy(false);
    }
  }

  async function handleSaveCyclePrefs() {
    setCycleBusy(true);
    setCycleMsg(null);
    try {
      const res = await saveCyclePreferencesAction({
        ...cyclePrefs,
        common_symptoms: commonSymptomsText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      });
      if (!res.ok) {
        setCycleMsg(res.error ?? "Could not save preferences.");
        return;
      }
      setCycleMsg("Private Health & Recovery preferences saved.");
      router.refresh();
    } finally {
      setCycleBusy(false);
    }
  }

  async function handleDeleteCycleData() {
    setCycleBusy(true);
    setCycleMsg(null);
    try {
      const res = await deleteCyclePreferencesAction();
      if (!res.ok) {
        setCycleMsg(res.error ?? "Could not delete cycle data.");
        return;
      }
      setCyclePrefs({
        tracking_status: "prefer_not_to_share",
        tracking_enabled: false,
        cycle_regularity: null,
        average_cycle_length: null,
        average_period_duration: null,
        last_period_start: null,
        common_symptoms: [],
        reminders_enabled: false,
        auto_suggest_enabled: true,
      });
      setCommonSymptomsText("");
      setCycleMsg("All optional menstrual-cycle preferences deleted permanently.");
      router.refresh();
    } finally {
      setCycleBusy(false);
    }
  }

  const showCycleFields =
    cyclePrefs.tracking_enabled &&
    (cyclePrefs.tracking_status === "experiences_periods" ||
      cyclePrefs.tracking_status === "irregular");

  return (
    <div className="mx-auto max-w-6xl space-y-7 px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      {/* Header */}
      <div className="border-b border-white/10 pb-6">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 font-hud text-xs font-bold uppercase tracking-[0.18em] text-slate-400 hover:text-sky-300"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Dashboard
        </Link>
        <p className="mt-3 flex items-center gap-1.5 font-hud text-xs font-bold uppercase tracking-[0.26em] text-rose-300">
          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          Private To Your Account Only · Zero Admin or Public Visibility
        </p>
        <h1 className="holo-glow-text mt-1 font-display text-2xl font-extrabold uppercase tracking-[0.06em] text-white sm:text-4xl">
          Health &amp; Recovery System
        </h1>
        <p className="mt-1.5 max-w-3xl text-xs leading-relaxed text-slate-300">
          Optional symptom-aware workout adaptation. Rest and recovery days are
          never penalised, never deduct XP, and never break streaks. AYS does
          not diagnose medical conditions or force rest based on cycle dates.
        </p>
      </div>

      {/* SECTION 1: DAILY HEALTH CHECK-IN */}
      <HoloPanel className="space-y-5 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
          <h2 className="flex items-center gap-2 font-display text-lg font-extrabold uppercase text-white">
            <HeartPulse className="h-5 w-5 text-rose-300" aria-hidden="true" />
            How Are You Feeling Today?
          </h2>
          <span className="font-mono text-xs text-slate-400">{todayDateStr}</span>
        </div>

        {/* Multi-select Symptoms */}
        <div>
          <p className="font-hud text-[11px] font-bold uppercase tracking-[0.18em] text-slate-300">
            Select All That Apply
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {HEALTH_SYMPTOMS.map((sym) => {
              const active = symptoms.includes(sym);
              return (
                <button
                  key={sym}
                  type="button"
                  onClick={() => toggleSymptom(sym)}
                  aria-pressed={active}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition",
                    active
                      ? sym === "severe_cramps" || sym === "dizziness_weakness"
                        ? "border-rose-400 bg-rose-500/25 text-white"
                        : "border-purple-400 bg-purple-500/25 text-white"
                      : "border-white/15 bg-[#040814] text-slate-300 hover:border-white/35",
                  )}
                >
                  {active && <Check className="h-3 w-3" aria-hidden="true" />}
                  {HEALTH_SYMPTOM_LABELS[sym]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Severity + Energy + Preference */}
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <p className="font-hud text-[11px] font-bold uppercase tracking-[0.18em] text-slate-300">
              Symptom Severity
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {SEVERITY_LEVELS.map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setSeverity(lvl)}
                  className={cn(
                    "border px-2.5 py-2 font-hud text-xs font-bold uppercase transition",
                    severity === lvl
                      ? lvl === "severe"
                        ? "border-rose-400 bg-rose-500/25 text-white"
                        : "border-sky-400 bg-sky-500/20 text-white"
                      : "border-white/15 bg-[#040814] text-slate-400 hover:text-white",
                  )}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="font-hud text-[11px] font-bold uppercase tracking-[0.18em] text-slate-300">
              Energy Level ({energyLevel}/5)
            </p>
            <div className="mt-2 grid grid-cols-5 gap-1.5">
              {[1, 2, 3, 4, 5].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setEnergyLevel(val)}
                  className={cn(
                    "border py-2 font-mono text-xs font-bold transition",
                    energyLevel === val
                      ? "border-purple-400 bg-purple-500/30 text-white"
                      : "border-white/15 bg-[#040814] text-slate-400",
                  )}
                >
                  {val}
                </button>
              ))}
            </div>
            <label className="mt-3 block text-xs">
              <span className="font-hud text-[10px] uppercase text-slate-400">
                Reschedule Workout To (Optional)
              </span>
              <input
                type="date"
                value={rescheduleDate}
                onChange={(e) => setRescheduleDate(e.target.value)}
                className="mt-1 w-full border border-white/15 bg-[#040814] px-2.5 py-1.5 text-white"
              />
            </label>
          </div>

          <div>
            <label
              htmlFor="hr-pref"
              className="block font-hud text-[11px] font-bold uppercase tracking-[0.18em] text-slate-300"
            >
              What Would You Prefer Today?
            </label>
            <select
              id="hr-pref"
              value={preferredAdjustment}
              onChange={(e) =>
                setPreferredAdjustment(e.target.value as AdjustmentPreference)
              }
              className="mt-2 w-full border border-sky-400/25 bg-[#040814] px-3 py-2.5 text-xs text-white"
            >
              {ADJUSTMENT_PREFERENCES.map((pref) => (
                <option key={pref} value={pref}>
                  {ADJUSTMENT_LABELS[pref]}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional notes (kept strictly private)"
              className="mt-2.5 w-full border border-white/15 bg-[#040814] px-3 py-2 text-xs text-white"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={checkInBusy}
            onClick={() => void handleSaveCheckIn()}
            className="rounded-full border-2 border-purple-400 bg-purple-600/35 px-6 py-2.5 font-hud text-xs font-extrabold uppercase tracking-[0.18em] text-white hover:bg-purple-600/50 disabled:opacity-50"
          >
            {checkInBusy ? "Saving..." : "Save Check-In & Adapt Today's Plan"}
          </button>
          {checkInMsg && (
            <span className="text-xs text-emerald-300">{checkInMsg}</span>
          )}
        </div>

        {/* Adaptation Output Card */}
        {adaptation && (
          <div
            role="status"
            className={cn(
              "space-y-2 border p-5 text-xs",
              adaptation.action === "stop_and_seek_care"
                ? "border-rose-400/70 bg-rose-500/15 text-rose-100"
                : adaptation.penaltyFreeRest
                  ? "border-sky-400/50 bg-sky-500/10 text-sky-100"
                  : "border-emerald-400/50 bg-emerald-500/10 text-emerald-100",
            )}
          >
            <p className="flex items-center gap-2 font-hud text-xs font-bold uppercase tracking-[0.16em]">
              {adaptation.action === "stop_and_seek_care" ? (
                <ShieldAlert className="h-4 w-4 text-rose-300" />
              ) : adaptation.penaltyFreeRest ? (
                <AlertTriangle className="h-4 w-4 text-sky-300" />
              ) : (
                <CheckCircle2 className="h-4 w-4 text-emerald-300" />
              )}
              {adaptation.headline}
            </p>
            <p className="leading-relaxed">{adaptation.guidance}</p>
            {adaptation.medicalNotice && (
              <p className="border-t border-white/15 pt-2 font-semibold text-rose-100">
                {adaptation.medicalNotice}
              </p>
            )}
            {adaptation.suggestedExercises.length > 0 && (
              <ul className="mt-2 space-y-1 border-t border-white/10 pt-2">
                {adaptation.suggestedExercises.map((ex, i) => (
                  <li key={i} className="flex flex-wrap justify-between gap-2">
                    <span className="font-semibold text-white">{ex.name}</span>
                    <span className="font-mono text-sky-200">
                      {ex.durationOrSets} · {ex.note}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </HoloPanel>

      {/* SECTION 2: OPTIONAL MENSTRUAL HEALTH PREFERENCES */}
      <HoloPanel className="space-y-4 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
          <h2 className="flex items-center gap-2 font-display text-base font-bold uppercase text-white">
            <CalendarHeart className="h-5 w-5 text-purple-300" aria-hidden="true" />
            Optional Cycle Preferences (Private)
          </h2>
          <button
            type="button"
            disabled={cycleBusy}
            onClick={() => void handleDeleteCycleData()}
            className="inline-flex items-center gap-1 rounded-full border border-rose-400/40 px-3 py-1 font-hud text-[10px] font-bold uppercase text-rose-200 hover:bg-rose-500/15"
          >
            <Trash2 className="h-3 w-3" aria-hidden="true" />
            Delete My Cycle Data
          </button>
        </div>

        <p className="text-xs text-slate-300">
          Completely optional — you can use the full platform without sharing
          any cycle information. Estimated dates are never treated as confirmed
          or medical predictions.
        </p>

        {optionalCycleEstimate && (
          <div className="border border-purple-400/35 bg-purple-500/10 p-3 text-xs text-purple-100">
            <strong>Estimated Day {optionalCycleEstimate.dayNumber}</strong> —{" "}
            {optionalCycleEstimate.disclaimer}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-xs">
            <span className="font-hud uppercase text-slate-300">
              Menstrual-Cycle Preference
            </span>
            <select
              value={cyclePrefs.tracking_status}
              onChange={(e) => {
                const status = e.target.value as CycleTrackingStatus;
                setCyclePrefs((p) => ({
                  ...p,
                  tracking_status: status,
                  tracking_enabled:
                    status === "experiences_periods" || status === "irregular",
                }));
              }}
              className="mt-1.5 w-full border border-sky-400/25 bg-[#040814] px-3 py-2 text-white"
            >
              <option value="prefer_not_to_share">
                I prefer not to share this information
              </option>
              <option value="experiences_periods">I experience periods</option>
              <option value="irregular">I have irregular cycles</option>
              <option value="no_periods">I do not experience periods</option>
            </select>
          </label>

          {showCycleFields && (
            <label className="text-xs">
              <span className="font-hud uppercase text-slate-300">
                Cycle Regularity
              </span>
              <select
                value={cyclePrefs.cycle_regularity ?? "regular"}
                onChange={(e) =>
                  setCyclePrefs((p) => ({
                    ...p,
                    cycle_regularity: e.target.value as CycleRegularity,
                  }))
                }
                className="mt-1.5 w-full border border-sky-400/25 bg-[#040814] px-3 py-2 text-white"
              >
                {CYCLE_REGULARITY_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>

        {showCycleFields && (
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="text-xs">
              <span className="font-hud uppercase text-slate-300">
                First Day of Last Period (Optional)
              </span>
              <input
                type="date"
                value={cyclePrefs.last_period_start ?? ""}
                onChange={(e) =>
                  setCyclePrefs((p) => ({
                    ...p,
                    last_period_start: e.target.value || null,
                  }))
                }
                className="mt-1.5 w-full border border-white/15 bg-[#040814] px-3 py-2 text-white"
              />
            </label>
            <label className="text-xs">
              <span className="font-hud uppercase text-slate-300">
                Avg Cycle Length (days)
              </span>
              <input
                type="number"
                min={18}
                max={60}
                value={cyclePrefs.average_cycle_length ?? ""}
                onChange={(e) =>
                  setCyclePrefs((p) => ({
                    ...p,
                    average_cycle_length: e.target.value
                      ? Number(e.target.value)
                      : null,
                  }))
                }
                placeholder="28"
                className="mt-1.5 w-full border border-white/15 bg-[#040814] px-3 py-2 text-white"
              />
            </label>
            <label className="text-xs">
              <span className="font-hud uppercase text-slate-300">
                Typical Period Duration (days)
              </span>
              <input
                type="number"
                min={1}
                max={14}
                value={cyclePrefs.average_period_duration ?? ""}
                onChange={(e) =>
                  setCyclePrefs((p) => ({
                    ...p,
                    average_period_duration: e.target.value
                      ? Number(e.target.value)
                      : null,
                  }))
                }
                placeholder="5"
                className="mt-1.5 w-full border border-white/15 bg-[#040814] px-3 py-2 text-white"
              />
            </label>
            <label className="text-xs sm:col-span-3">
              <span className="font-hud uppercase text-slate-300">
                Common Symptoms (Optional, comma-separated)
              </span>
              <input
                type="text"
                value={commonSymptomsText}
                onChange={(e) => setCommonSymptomsText(e.target.value)}
                placeholder="e.g., cramps, fatigue, bloating"
                className="mt-1.5 w-full border border-white/15 bg-[#040814] px-3 py-2 text-white"
              />
            </label>
            <label className="flex items-center gap-2 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={cyclePrefs.reminders_enabled}
                onChange={(e) =>
                  setCyclePrefs((p) => ({
                    ...p,
                    reminders_enabled: e.target.checked,
                  }))
                }
              />
              Enable optional cycle reminders
            </label>
            <label className="flex items-center gap-2 text-xs text-slate-300 sm:col-span-2">
              <input
                type="checkbox"
                checked={cyclePrefs.auto_suggest_enabled}
                onChange={(e) =>
                  setCyclePrefs((p) => ({
                    ...p,
                    auto_suggest_enabled: e.target.checked,
                  }))
                }
              />
              Offer optional workout suggestions based on reported symptoms
            </label>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={cycleBusy}
            onClick={() => void handleSaveCyclePrefs()}
            className="rounded-full border border-sky-400/60 bg-sky-500/20 px-5 py-2 font-hud text-xs font-bold uppercase tracking-[0.16em] text-sky-100 hover:bg-sky-500/30 disabled:opacity-50"
          >
            {cycleBusy ? "Saving..." : "Save Private Preferences"}
          </button>
          {cycleMsg && <span className="text-xs text-emerald-300">{cycleMsg}</span>}
        </div>
      </HoloPanel>

      {/* SECTION 3: RECOVERY DAYS & CHECK-IN HISTORY */}
      <div className="grid gap-5 lg:grid-cols-2">
        <HoloPanel className="p-5">
          <h3 className="font-display text-sm font-bold uppercase text-white">
            Health Recovery Days (Zero Penalty)
          </h3>
          {recoveryDays.length === 0 ? (
            <p className="mt-3 text-xs text-slate-400">
              No health recovery days recorded yet.
            </p>
          ) : (
            <ul className="mt-3 space-y-2 text-xs">
              {recoveryDays.map((r) => (
                <li
                  key={r.id}
                  className="border border-white/10 bg-[#040814]/80 p-3"
                >
                  <div className="flex justify-between gap-2">
                    <span className="font-mono text-sky-200">{r.recovery_date}</span>
                    <span className="font-hud text-[10px] uppercase text-emerald-300">
                      Protected · 0 Penalty
                    </span>
                  </div>
                  {r.rescheduled_to_date && (
                    <p className="mt-1 text-[11px] text-amber-200">
                      Rescheduled to: {r.rescheduled_to_date}
                    </p>
                  )}
                  {r.notes && (
                    <p className="mt-1 text-[11px] text-slate-400">{r.notes}</p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </HoloPanel>

        <HoloPanel className="p-5">
          <h3 className="font-display text-sm font-bold uppercase text-white">
            Recent Daily Check-Ins (Private)
          </h3>
          {recentCheckIns.length === 0 ? (
            <p className="mt-3 text-xs text-slate-400">
              No check-ins logged yet.
            </p>
          ) : (
            <ul className="mt-3 space-y-2 text-xs">
              {recentCheckIns.map((c) => (
                <li
                  key={c.id}
                  className="flex items-start justify-between gap-2 border border-white/10 bg-[#040814]/80 p-3"
                >
                  <div>
                    <p className="font-mono text-sky-200">
                      {c.check_in_date} · Energy {c.energy_level}/5 · {c.severity}
                    </p>
                    <p className="mt-0.5 text-slate-300">
                      {c.symptoms.map((s) => s.replaceAll("_", " ")).join(", ")}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteHealthCheckInAction(c.id);
                      router.refresh();
                    }}
                    className="text-rose-300 hover:text-rose-200"
                    title="Delete check-in"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </HoloPanel>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ShieldAlert,
} from "lucide-react";
import { saveOnboardingStepAction } from "@/app/onboarding/actions";
import type { CharacterProfile } from "@/lib/characters";
import {
  DIET_TYPES,
  EQUIPMENT_OPTIONS,
  EXPERIENCE_LEVELS,
  GOAL_OPTIONS,
  LIVING_SITUATIONS,
  normalizeCommaList,
  OCCUPATIONS,
  requiresMedicalClearance,
  type HealthScreeningAnswers,
  type OnboardingRecord,
} from "@/lib/validation/onboarding";
import { HoloPanel } from "../HoloPanel";
import { cn } from "@/lib/utils";

const TOTAL_STEPS = 8;

const STEP_TITLES = [
  "Body Baseline",
  "Experience Level",
  "Health & Safety Screening",
  "Occupation",
  "Available Equipment",
  "Schedule & Location",
  "Primary Goal",
  "Nutrition Preferences",
] as const;

const DAY_LABELS = [
  { id: 1, label: "Mon" },
  { id: 2, label: "Tue" },
  { id: 3, label: "Wed" },
  { id: 4, label: "Thu" },
  { id: 5, label: "Fri" },
  { id: 6, label: "Sat" },
  { id: 7, label: "Sun" },
] as const;

const SCREENING_QUESTIONS: {
  key: keyof HealthScreeningAnswers;
  label: string;
}[] = [
  { key: "chestPain", label: "Chest pain during or outside of exercise" },
  { key: "fainting", label: "Fainting, blackouts, or severe dizziness" },
  {
    key: "heartOrBloodPressure",
    label: "Known heart or blood pressure condition",
  },
  { key: "pregnancy", label: "Currently pregnant or recently postpartum" },
  {
    key: "doctorAdvisedAgainstExercise",
    label: "A doctor has advised you against physical exercise",
  },
];

const EQUIPMENT_LABELS: Record<(typeof EQUIPMENT_OPTIONS)[number], string> = {
  none: "No equipment (Bodyweight)",
  dumbbells: "Dumbbells",
  bands: "Resistance bands",
  home_gym: "Home gym setup",
  full_gym: "Full commercial gym",
};

const GOAL_LABELS: Record<(typeof GOAL_OPTIONS)[number], string> = {
  lean_muscle: "Lean muscle",
  muscle: "Muscle building",
  fat_loss: "Fat loss",
  strength: "Strength",
  endurance: "Endurance & cardio",
  athletic: "Athletic performance",
  combat: "Boxing / MMA conditioning",
};

const INPUT_CLASS =
  "mt-1.5 w-full rounded-sm border border-sky-400/25 bg-[#040814]/90 px-3.5 py-2.5 text-sm text-[#eef6ff] placeholder:text-slate-500 transition focus:border-purple-400 focus:outline-none focus:ring-1 focus:ring-purple-400/60";

interface OnboardingWizardProps {
  initialRecord: OnboardingRecord;
  character: CharacterProfile | null;
  isEditing: boolean;
}

export function OnboardingWizard({
  initialRecord,
  character,
  isEditing,
}: OnboardingWizardProps) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<OnboardingRecord>(initialRecord);
  const [excludedText, setExcludedText] = useState(
    initialRecord.excluded_exercises.join(", "),
  );
  const [allergiesText, setAllergiesText] = useState(
    initialRecord.allergies.join(", "),
  );
  const [restrictionsText, setRestrictionsText] = useState(
    initialRecord.diet_restrictions.join(", "),
  );
  const [foodsText, setFoodsText] = useState(
    initialRecord.available_foods.join(", "),
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const clearanceFlagged = requiresMedicalClearance(form.health_screening);
  const progressPercent = Math.round((step / TOTAL_STEPS) * 100);
  const accent = character?.accentHex ?? "#a855f7";

  function toggleEquipment(item: (typeof EQUIPMENT_OPTIONS)[number]) {
    setForm((prev) => {
      const exists = prev.equipment.includes(item);
      if (exists) {
        return { ...prev, equipment: prev.equipment.filter((e) => e !== item) };
      }
      return { ...prev, equipment: [...prev.equipment, item] };
    });
  }

  function toggleTrainingDay(dayId: number) {
    setForm((prev) => {
      const active = prev.training_days.includes(dayId);
      const nextTraining = active
        ? prev.training_days.filter((d) => d !== dayId)
        : [...prev.training_days, dayId].sort((a, b) => a - b);
      const nextRest = DAY_LABELS.map((d) => d.id).filter(
        (id) => !nextTraining.includes(id),
      );
      return { ...prev, training_days: nextTraining, rest_days: nextRest };
    });
  }

  async function handleNext() {
    setError(null);
    setSavedNotice(null);
    setSaving(true);

    let payload: unknown = {};
    switch (step) {
      case 1:
        payload = {
          age: form.age,
          height_cm: form.height_cm,
          weight_kg: form.weight_kg,
          gender: form.gender,
        };
        break;
      case 2:
        payload = { experience_level: form.experience_level };
        break;
      case 3:
        payload = {
          health_data_consent: form.health_data_consent,
          health_screening: form.health_screening,
          medical_clearance_confirmed: form.medical_clearance_confirmed,
          injuries_notes: form.injuries_notes,
          disabilities_notes: form.disabilities_notes,
          mobility_limits: form.mobility_limits,
          excluded_exercises: normalizeCommaList(excludedText),
        };
        break;
      case 4:
        payload = { occupation: form.occupation };
        break;
      case 5:
        payload = { equipment: form.equipment };
        break;
      case 6:
        payload = {
          minutes_per_day: form.minutes_per_day,
          training_days: form.training_days,
          rest_days: form.rest_days,
          training_location: form.training_location,
        };
        break;
      case 7:
        payload = { primary_goal: form.primary_goal };
        break;
      case 8:
        payload = {
          diet_type: form.diet_type,
          allergies: normalizeCommaList(allergiesText),
          diet_restrictions: normalizeCommaList(restrictionsText),
          daily_budget_inr: form.daily_budget_inr,
          available_foods: normalizeCommaList(foodsText),
          cooking_facilities: form.cooking_facilities,
          living_situation: form.living_situation,
        };
        break;
    }

    try {
      const result = await saveOnboardingStepAction(step, payload);
      if (!result.ok) {
        setError(result.error ?? "Could not save this step.");
        return;
      }

      if (step < TOTAL_STEPS) {
        setSavedNotice(`Step ${step} saved.`);
        setStep((prev) => prev + 1);
      } else {
        router.push(isEditing ? "/dashboard" : "/awakening");
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p
            className="font-hud text-xs font-bold uppercase tracking-[0.26em]"
            style={{ color: accent }}
          >
            {character ? `${character.name} Path` : "Player Calibration"} · Step{" "}
            {step} of {TOTAL_STEPS}
          </p>
          <h1 className="mt-1 font-display text-2xl font-extrabold uppercase tracking-[0.06em] text-white sm:text-3xl">
            {isEditing ? "Update Fitness Profile" : "Fitness Onboarding"}
          </h1>
        </div>
        <Link
          href="/dashboard"
          className="rounded-full border border-white/20 px-4 py-1.5 font-hud text-[11px] font-bold uppercase tracking-[0.18em] text-slate-300 hover:border-white/45 hover:text-white"
        >
          Save &amp; Exit
        </Link>
      </div>

      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex justify-between font-hud text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">
          <span>{STEP_TITLES[step - 1]}</span>
          <span>{progressPercent}%</span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-900 ring-1 ring-white/10">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${progressPercent}%`,
              background: `linear-gradient(90deg, #38bdf8, ${accent})`,
            }}
          />
        </div>
      </div>

      <HoloPanel className="p-6 sm:p-8">
        {error && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2 border border-rose-400/45 bg-rose-500/10 px-4 py-3 text-xs text-rose-200"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p>{error}</p>
          </div>
        )}

        {savedNotice && !error && (
          <div className="mb-5 flex items-center gap-2 border border-emerald-400/35 bg-emerald-500/10 px-4 py-2 text-xs text-emerald-200">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{savedNotice}</span>
          </div>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.22 }}
            className="space-y-5"
          >
            {/* STEP 1: Body Metrics */}
            {step === 1 && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="ob-age" className="block font-hud text-xs font-bold uppercase tracking-[0.16em] text-slate-300">
                    Age (18+)
                  </label>
                  <input
                    id="ob-age"
                    type="number"
                    min={18}
                    max={100}
                    value={form.age ?? ""}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        age: e.target.value ? Number(e.target.value) : null,
                      }))
                    }
                    placeholder="22"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label htmlFor="ob-gender" className="block font-hud text-xs font-bold uppercase tracking-[0.16em] text-slate-300">
                    Gender (Optional)
                  </label>
                  <select
                    id="ob-gender"
                    value={form.gender ?? ""}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, gender: e.target.value || null }))
                    }
                    className={INPUT_CLASS}
                  >
                    <option value="">Prefer not to say</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="ob-height" className="block font-hud text-xs font-bold uppercase tracking-[0.16em] text-slate-300">
                    Height (cm)
                  </label>
                  <input
                    id="ob-height"
                    type="number"
                    min={100}
                    max={260}
                    step="0.5"
                    value={form.height_cm ?? ""}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        height_cm: e.target.value ? Number(e.target.value) : null,
                      }))
                    }
                    placeholder="175"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label htmlFor="ob-weight" className="block font-hud text-xs font-bold uppercase tracking-[0.16em] text-slate-300">
                    Weight (kg)
                  </label>
                  <input
                    id="ob-weight"
                    type="number"
                    min={25}
                    max={350}
                    step="0.5"
                    value={form.weight_kg ?? ""}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        weight_kg: e.target.value ? Number(e.target.value) : null,
                      }))
                    }
                    placeholder="70"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
            )}

            {/* STEP 2: Experience */}
            {step === 2 && (
              <div className="grid gap-3 sm:grid-cols-3">
                {EXPERIENCE_LEVELS.map((level) => {
                  const active = form.experience_level === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      onClick={() =>
                        setForm((p) => ({ ...p, experience_level: level }))
                      }
                      className={cn(
                        "border p-4 text-left transition",
                        active
                          ? "border-purple-400 bg-purple-500/20 text-white"
                          : "border-white/15 bg-[#050915]/80 text-slate-300 hover:border-sky-400/50",
                      )}
                    >
                      <p className="font-display text-sm font-bold uppercase">
                        {level}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {level === "beginner"
                          ? "New or returning after a long break"
                          : level === "intermediate"
                            ? "Consistent training for 6+ months"
                            : "Structured lifting & recovery experience"}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}

            {/* STEP 3: Health Screening & Consent */}
            {step === 3 && (
              <div className="space-y-4">
                <p className="text-xs leading-relaxed text-slate-300">
                  Your answers strictly help AYS filter unsafe exercises and
                  surface medical clearance guidance. Never shared with admins.
                </p>

                <div className="space-y-2.5">
                  {SCREENING_QUESTIONS.map((q) => (
                    <label
                      key={q.key}
                      className="flex items-start gap-3 border border-white/10 bg-[#040814]/80 p-3 text-sm text-slate-200"
                    >
                      <input
                        type="checkbox"
                        checked={form.health_screening[q.key]}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            health_screening: {
                              ...p.health_screening,
                              [q.key]: e.target.checked,
                            },
                          }))
                        }
                        className="mt-0.5 h-4 w-4 accent-rose-500"
                      />
                      <span>{q.label}</span>
                    </label>
                  ))}
                </div>

                {clearanceFlagged && (
                  <div className="space-y-3 border border-amber-400/45 bg-amber-500/10 p-4 text-xs text-amber-100">
                    <div className="flex items-center gap-2 font-hud font-bold uppercase tracking-[0.18em] text-amber-200">
                      <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                      Medical Clearance Recommended
                    </div>
                    <p className="leading-relaxed">
                      Because you checked one or more screening items, AYS will
                      limit your plan to <strong>gentle activity</strong> until
                      you confirm clearance from a qualified doctor.
                    </p>
                    <label className="flex items-start gap-2">
                      <input
                        type="checkbox"
                        checked={form.medical_clearance_confirmed}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            medical_clearance_confirmed: e.target.checked,
                          }))
                        }
                        className="mt-0.5 h-4 w-4 accent-amber-400"
                      />
                      <span>
                        Optional: I confirm I have received medical clearance
                        from a doctor to exercise.
                      </span>
                    </label>
                  </div>
                )}

                <div className="grid gap-3 pt-2 sm:grid-cols-2">
                  <div>
                    <label htmlFor="ob-injuries" className="block font-hud text-xs font-bold uppercase tracking-[0.16em] text-slate-300">
                      Injuries (Optional)
                    </label>
                    <textarea
                      id="ob-injuries"
                      rows={2}
                      value={form.injuries_notes}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, injuries_notes: e.target.value }))
                      }
                      placeholder="e.g., left shoulder impingement"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="ob-mobility" className="block font-hud text-xs font-bold uppercase tracking-[0.16em] text-slate-300">
                      Disabilities / Mobility Limits (Optional)
                    </label>
                    <textarea
                      id="ob-mobility"
                      rows={2}
                      value={form.mobility_limits}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          mobility_limits: e.target.value,
                        }))
                      }
                      placeholder="e.g., limited ankle dorsiflexion"
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="ob-excluded" className="block font-hud text-xs font-bold uppercase tracking-[0.16em] text-slate-300">
                    Excluded Exercises (Comma-separated, Optional)
                  </label>
                  <input
                    id="ob-excluded"
                    type="text"
                    value={excludedText}
                    onChange={(e) => setExcludedText(e.target.value)}
                    placeholder="e.g., burpees, barbell back squat"
                    className={INPUT_CLASS}
                  />
                </div>

                <label className="flex items-start gap-2.5 border border-sky-400/25 bg-sky-500/5 p-3.5 text-xs leading-relaxed text-slate-200">
                  <input
                    type="checkbox"
                    checked={form.health_data_consent}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        health_data_consent: e.target.checked,
                      }))
                    }
                    className="mt-0.5 h-4 w-4 accent-purple-500"
                  />
                  <span>
                    <strong>Consent:</strong> I explicitly consent to AYS
                    storing my optional health screening and injury details
                    privately under Row Level Security solely to tailor exercise
                    safety.
                  </span>
                </label>
              </div>
            )}

            {/* STEP 4: Occupation */}
            {step === 4 && (
              <div className="grid gap-3 sm:grid-cols-2">
                {OCCUPATIONS.map((occ) => {
                  const active = form.occupation === occ;
                  return (
                    <button
                      key={occ}
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, occupation: occ }))}
                      className={cn(
                        "border px-4 py-3.5 text-left font-hud text-sm font-bold uppercase tracking-[0.16em] transition",
                        active
                          ? "border-purple-400 bg-purple-500/20 text-white"
                          : "border-white/15 bg-[#050915]/80 text-slate-300 hover:border-sky-400/50",
                      )}
                    >
                      {occ.replace("_", "-")}
                    </button>
                  );
                })}
              </div>
            )}

            {/* STEP 5: Equipment */}
            {step === 5 && (
              <div className="grid gap-3 sm:grid-cols-2">
                {EQUIPMENT_OPTIONS.map((item) => {
                  const active = form.equipment.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleEquipment(item)}
                      className={cn(
                        "flex items-center justify-between border px-4 py-3.5 text-left text-sm transition",
                        active
                          ? "border-purple-400 bg-purple-500/20 text-white"
                          : "border-white/15 bg-[#050915]/80 text-slate-300 hover:border-sky-400/50",
                      )}
                    >
                      <span>{EQUIPMENT_LABELS[item]}</span>
                      {active && (
                        <Check className="h-4 w-4 text-purple-300" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {/* STEP 6: Schedule & Location */}
            {step === 6 && (
              <div className="space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="ob-mins" className="block font-hud text-xs font-bold uppercase tracking-[0.16em] text-slate-300">
                      Minutes Per Day
                    </label>
                    <input
                      id="ob-mins"
                      type="number"
                      min={15}
                      max={180}
                      value={form.minutes_per_day ?? ""}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          minutes_per_day: e.target.value
                            ? Number(e.target.value)
                            : null,
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="ob-loc" className="block font-hud text-xs font-bold uppercase tracking-[0.16em] text-slate-300">
                      Training Location
                    </label>
                    <select
                      id="ob-loc"
                      value={form.training_location}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          training_location: e.target.value,
                        }))
                      }
                      className={INPUT_CLASS}
                    >
                      <option value="home">Home / Hostel Room</option>
                      <option value="gym">Gym</option>
                      <option value="outdoor">Park / Outdoor Track</option>
                      <option value="hybrid">Hybrid (Home + Gym)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <p className="font-hud text-xs font-bold uppercase tracking-[0.16em] text-slate-300">
                    Training Days (Unselected Days Are Protected Rest Days)
                  </p>
                  <div className="mt-2.5 grid grid-cols-7 gap-2">
                    {DAY_LABELS.map((day) => {
                      const active = form.training_days.includes(day.id);
                      return (
                        <button
                          key={day.id}
                          type="button"
                          onClick={() => toggleTrainingDay(day.id)}
                          className={cn(
                            "border py-2.5 font-hud text-xs font-bold uppercase transition",
                            active
                              ? "border-sky-400 bg-sky-500/25 text-white"
                              : "border-white/10 bg-[#050915] text-slate-500 hover:border-white/30",
                          )}
                        >
                          {day.label}
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-2 text-xs text-slate-400">
                    {form.training_days.length} training day(s) ·{" "}
                    {form.rest_days.length} protected rest day(s) (never
                    penalised).
                  </p>
                </div>
              </div>
            )}

            {/* STEP 7: Goal */}
            {step === 7 && (
              <div className="grid gap-3 sm:grid-cols-2">
                {GOAL_OPTIONS.map((goal) => {
                  const active = form.primary_goal === goal;
                  return (
                    <button
                      key={goal}
                      type="button"
                      onClick={() =>
                        setForm((p) => ({ ...p, primary_goal: goal }))
                      }
                      className={cn(
                        "border px-4 py-3.5 text-left font-hud text-sm font-bold uppercase tracking-[0.14em] transition",
                        active
                          ? "border-purple-400 bg-purple-500/20 text-white"
                          : "border-white/15 bg-[#050915]/80 text-slate-300 hover:border-sky-400/50",
                      )}
                    >
                      {GOAL_LABELS[goal]}
                    </button>
                  );
                })}
              </div>
            )}

            {/* STEP 8: Nutrition Preferences */}
            {step === 8 && (
              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="ob-diet" className="block font-hud text-xs font-bold uppercase tracking-[0.16em] text-slate-300">
                      Diet Type
                    </label>
                    <select
                      id="ob-diet"
                      value={form.diet_type ?? ""}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          diet_type: (e.target.value || null) as OnboardingRecord["diet_type"],
                        }))
                      }
                      className={INPUT_CLASS}
                    >
                      <option value="">Select diet</option>
                      {DIET_TYPES.map((d) => (
                        <option key={d} value={d}>
                          {d.replace("_", "-")}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="ob-living" className="block font-hud text-xs font-bold uppercase tracking-[0.16em] text-slate-300">
                      Living Situation
                    </label>
                    <select
                      id="ob-living"
                      value={form.living_situation ?? "home"}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          living_situation: e.target.value as OnboardingRecord["living_situation"],
                        }))
                      }
                      className={INPUT_CLASS}
                    >
                      {LIVING_SITUATIONS.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="ob-budget" className="block font-hud text-xs font-bold uppercase tracking-[0.16em] text-slate-300">
                      Daily Food Budget (INR ₹)
                    </label>
                    <input
                      id="ob-budget"
                      type="number"
                      min={0}
                      value={form.daily_budget_inr ?? ""}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          daily_budget_inr: e.target.value
                            ? Number(e.target.value)
                            : null,
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="ob-cooking" className="block font-hud text-xs font-bold uppercase tracking-[0.16em] text-slate-300">
                      Cooking Facilities
                    </label>
                    <input
                      id="ob-cooking"
                      type="text"
                      value={form.cooking_facilities}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          cooking_facilities: e.target.value,
                        }))
                      }
                      placeholder="e.g., stove + kettle, mess only"
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="ob-allergies" className="block font-hud text-xs font-bold uppercase tracking-[0.16em] text-slate-300">
                    Allergies (Comma-separated)
                  </label>
                  <input
                    id="ob-allergies"
                    type="text"
                    value={allergiesText}
                    onChange={(e) => setAllergiesText(e.target.value)}
                    placeholder="e.g., peanuts, shellfish, lactose"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label htmlFor="ob-restrict" className="block font-hud text-xs font-bold uppercase tracking-[0.16em] text-slate-300">
                    Dietary Restrictions (Optional)
                  </label>
                  <input
                    id="ob-restrict"
                    type="text"
                    value={restrictionsText}
                    onChange={(e) => setRestrictionsText(e.target.value)}
                    placeholder="e.g., no onion/garlic, low sodium"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label htmlFor="ob-foods" className="block font-hud text-xs font-bold uppercase tracking-[0.16em] text-slate-300">
                    Foods Commonly Available (Optional)
                  </label>
                  <input
                    id="ob-foods"
                    type="text"
                    value={foodsText}
                    onChange={(e) => setFoodsText(e.target.value)}
                    placeholder="e.g., eggs, dal, rice, curd, oats, peanuts"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Navigation footer */}
        <div className="mt-8 flex items-center justify-between gap-3 border-t border-white/10 pt-5">
          <button
            type="button"
            disabled={step === 1 || saving}
            onClick={() => {
              setError(null);
              setSavedNotice(null);
              setStep((prev) => Math.max(1, prev - 1));
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-5 py-2.5 font-hud text-xs font-bold uppercase tracking-[0.18em] text-slate-200 transition hover:border-white/50 disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Previous
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => void handleNext()}
            className="inline-flex items-center gap-2 rounded-full border-2 px-7 py-2.5 font-hud text-xs font-extrabold uppercase tracking-[0.2em] text-white transition hover:brightness-115 disabled:cursor-wait disabled:opacity-65"
            style={{
              borderColor: accent,
              background: `linear-gradient(90deg, ${accent}66, ${accent}33)`,
              boxShadow: `0 0 22px -6px ${accent}`,
            }}
          >
            {saving
              ? "Saving..."
              : step === TOTAL_STEPS
                ? isEditing
                  ? "Save Profile"
                  : "Finish & Enter Awakening"
                : "Save & Continue"}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </HoloPanel>
    </div>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Dumbbell,
  Home,
  ShieldAlert,
  UserRound,
} from "lucide-react";
import { saveOnboardingStepAction } from "@/app/onboarding/actions";
import type { CharacterProfile } from "@/lib/characters";
import {
  BODY_TENDENCY_GUIDES,
  DIET_TYPES,
  EQUIPMENT_PRIMARY_OPTIONS,
  EXPERIENCE_LEVELS,
  GOAL_OPTIONS,
  HOME_EQUIPMENT_CHOICES,
  LIVING_SITUATIONS,
  normalizeCommaList,
  OCCUPATIONS,
  requiresMedicalClearance,
  type HealthScreeningAnswers,
  type OnboardingRecord,
} from "@/lib/validation/onboarding";
import {
  CUISINE_LABELS,
  CUISINE_STYLES,
  type CuisineStyle,
} from "@/lib/nutrition/regional";
import { HoloPanel } from "../HoloPanel";
import { cn } from "@/lib/utils";

const TOTAL_STEPS = 9;

const STEP_TITLES = [
  "Body Baseline",
  "Experience Level",
  "Health & Safety Screening",
  "Occupation",
  "Available Equipment",
  "Schedule & Location",
  "Training Goals (Multi-Select)",
  "Body Tendency & Plan Style",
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

const EQUIPMENT_PRIMARY_META: Record<
  (typeof EQUIPMENT_PRIMARY_OPTIONS)[number],
  { label: string; desc: string; icon: typeof Dumbbell }
> = {
  gym: {
    label: "GYM",
    desc: "Access to machines, barbells, cables, and racks",
    icon: Dumbbell,
  },
  home_equipment: {
    label: "Home Equipment",
    desc: "You have gear at home — we'll ask which items next",
    icon: Home,
  },
  none: {
    label: "No Equipment",
    desc: "Pure bodyweight training anywhere",
    icon: UserRound,
  },
};

const HOME_EQUIP_LABELS: Record<(typeof HOME_EQUIPMENT_CHOICES)[number], string> = {
  dumbbells: "Dumbbells",
  resistance_bands: "Resistance bands",
  pull_up_bar: "Pull-up bar",
  bench: "Workout bench",
  kettlebell: "Kettlebell",
  barbell_plates: "Barbell & plates",
  jump_rope: "Jump rope",
  yoga_mat: "Yoga / exercise mat",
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
  hasCharacter?: boolean;
  awakeningCompleted: boolean;
}

export function OnboardingWizard({
  initialRecord,
  character,
  isEditing,
  hasCharacter = false,
  awakeningCompleted,
}: OnboardingWizardProps) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<OnboardingRecord>(initialRecord);
  const [customHomeEquipText, setCustomHomeEquipText] = useState(
    initialRecord.home_equipment_details
      .filter(
        (item) =>
          !(HOME_EQUIPMENT_CHOICES as readonly string[]).includes(item),
      )
      .join(", "),
  );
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
  const selectedHomeEquipment = form.equipment.includes("home_equipment");
  const selectedTendencyGuide = BODY_TENDENCY_GUIDES.find(
    (g) => g.id === form.body_tendency,
  );

  function togglePrimaryEquipment(item: (typeof EQUIPMENT_PRIMARY_OPTIONS)[number]) {
    setForm((prev) => {
      if (item === "none") {
        return {
          ...prev,
          equipment: ["none"],
          home_equipment_details: [],
        };
      }
      const withoutNone = prev.equipment.filter((e) => e !== "none");
      const exists = withoutNone.includes(item);
      const next = exists
        ? withoutNone.filter((e) => e !== item)
        : [...withoutNone, item];
      return {
        ...prev,
        equipment: next,
        home_equipment_details: next.includes("home_equipment")
          ? prev.home_equipment_details
          : [],
      };
    });
  }

  function toggleHomeEquipmentDetail(item: string) {
    setForm((prev) => {
      const exists = prev.home_equipment_details.includes(item);
      return {
        ...prev,
        home_equipment_details: exists
          ? prev.home_equipment_details.filter((e) => e !== item)
          : [...prev.home_equipment_details, item],
      };
    });
  }

  function toggleGoal(goal: (typeof GOAL_OPTIONS)[number]) {
    setForm((prev) => {
      const exists = prev.goals.includes(goal);
      return {
        ...prev,
        goals: exists
          ? prev.goals.filter((g) => g !== goal)
          : [...prev.goals, goal],
      };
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
          character_library_preference: form.character_library_preference,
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
      case 5: {
        const chipDetails = form.home_equipment_details.filter((item) =>
          (HOME_EQUIPMENT_CHOICES as readonly string[]).includes(item),
        );
        const customDetails = normalizeCommaList(customHomeEquipText);
        payload = {
          equipment: form.equipment,
          home_equipment_details: selectedHomeEquipment
            ? Array.from(new Set([...chipDetails, ...customDetails]))
            : [],
        };
        break;
      }
      case 6:
        payload = {
          minutes_per_day: form.minutes_per_day,
          training_days: form.training_days,
          rest_days: form.rest_days,
          training_location: form.training_location,
        };
        break;
      case 7:
        payload = { goals: form.goals };
        break;
      case 8:
        payload = { body_tendency: form.body_tendency };
        break;
      case 9:
        payload = {
          cuisine_style: form.cuisine_style,
          country: form.country,
          state_region: form.state_region,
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
        // New user flow: Assessment -> Gender-filtered Character Selection -> Awakening -> Dashboard
        const nextRoute = isEditing
          ? "/dashboard"
          : !hasCharacter
            ? "/characters"
            : awakeningCompleted
              ? "/dashboard"
              : "/awakening";
        router.push(nextRoute);
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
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
                    <option value="">Prefer not to disclose</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="non_binary">Non-binary</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                {form.gender !== "male" && form.gender !== "female" && (
                  <div className="sm:col-span-2 border border-sky-400/25 bg-sky-500/5 p-3.5">
                    <label
                      htmlFor="ob-char-pref"
                      className="block font-hud text-[11px] font-bold uppercase tracking-[0.16em] text-sky-300"
                    >
                      Which character library would you like to explore?
                    </label>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      Choose freely — we never infer gender from your name or email.
                    </p>
                    <select
                      id="ob-char-pref"
                      value={form.character_library_preference ?? "all"}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          character_library_preference: e.target.value as
                            | "male"
                            | "female"
                            | "all",
                        }))
                      }
                      className={INPUT_CLASS}
                    >
                      <option value="all">Explore Both Libraries (Male &amp; Female)</option>
                      <option value="female">Female Characters (8)</option>
                      <option value="male">Male Characters (6)</option>
                    </select>
                  </div>
                )}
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

            {/* STEP 5: Equipment (GYM / Home Equipment + follow-up / No Equipment) */}
            {step === 5 && (
              <div className="space-y-5">
                <div className="grid gap-3 sm:grid-cols-3">
                  {EQUIPMENT_PRIMARY_OPTIONS.map((option) => {
                    const meta = EQUIPMENT_PRIMARY_META[option];
                    const Icon = meta.icon;
                    const active = form.equipment.includes(option);
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => togglePrimaryEquipment(option)}
                        aria-pressed={active}
                        className={cn(
                          "flex flex-col justify-between gap-3 border p-4 text-left transition",
                          active
                            ? "border-purple-400 bg-purple-500/20 text-white shadow-[0_0_20px_-8px_rgba(168,85,247,0.85)]"
                            : "border-white/15 bg-[#050915]/80 text-slate-300 hover:border-sky-400/50",
                        )}
                      >
                        <div className="flex items-center justify-between">
                          <Icon
                            className={cn(
                              "h-5 w-5",
                              active ? "text-purple-200" : "text-sky-300",
                            )}
                            aria-hidden="true"
                          />
                          {active && (
                            <Check className="h-4 w-4 text-purple-200" aria-hidden="true" />
                          )}
                        </div>
                        <div>
                          <p className="font-display text-sm font-bold uppercase tracking-[0.06em]">
                            {meta.label}
                          </p>
                          <p className="mt-1 text-xs leading-snug text-slate-400">
                            {meta.desc}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Conditional follow-up shown immediately after selecting Home Equipment */}
                {selectedHomeEquipment && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-4 border border-sky-400/35 bg-[#040916]/90 p-5"
                  >
                    <p className="font-hud text-xs font-bold uppercase tracking-[0.2em] text-sky-300">
                      What home equipment do you have?
                    </p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {HOME_EQUIPMENT_CHOICES.map((gear) => {
                        const checked = form.home_equipment_details.includes(gear);
                        return (
                          <button
                            key={gear}
                            type="button"
                            onClick={() => toggleHomeEquipmentDetail(gear)}
                            aria-pressed={checked}
                            className={cn(
                              "flex items-center justify-between border px-3.5 py-2.5 text-left text-xs font-medium transition",
                              checked
                                ? "border-sky-400 bg-sky-500/20 text-white"
                                : "border-white/10 bg-[#070d1c] text-slate-300 hover:border-sky-400/45",
                            )}
                          >
                            <span>{HOME_EQUIP_LABELS[gear]}</span>
                            {checked && (
                              <Check className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    <div>
                      <label
                        htmlFor="ob-custom-home-equip"
                        className="block font-hud text-[11px] font-bold uppercase tracking-[0.16em] text-slate-300"
                      >
                        Other home equipment (Optional, comma-separated)
                      </label>
                      <input
                        id="ob-custom-home-equip"
                        type="text"
                        value={customHomeEquipText}
                        onChange={(e) => setCustomHomeEquipText(e.target.value)}
                        placeholder="e.g., dip bars, weighted vest, ab roller"
                        className={INPUT_CLASS}
                      />
                    </div>
                  </motion.div>
                )}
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

            {/* STEP 7: Multi-Select Goals */}
            {step === 7 && (
              <div className="space-y-3">
                <p className="text-xs text-slate-300">
                  Select <strong>one or more goals</strong> — your plan will
                  balance volume around every goal you choose.
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  {GOAL_OPTIONS.map((goal) => {
                    const active = form.goals.includes(goal);
                    return (
                      <button
                        key={goal}
                        type="button"
                        onClick={() => toggleGoal(goal)}
                        aria-pressed={active}
                        className={cn(
                          "flex items-center justify-between border px-4 py-3.5 text-left font-hud text-sm font-bold uppercase tracking-[0.14em] transition",
                          active
                            ? "border-purple-400 bg-purple-500/20 text-white shadow-[0_0_18px_-8px_rgba(168,85,247,0.8)]"
                            : "border-white/15 bg-[#050915]/80 text-slate-300 hover:border-sky-400/50",
                        )}
                      >
                        <span>{GOAL_LABELS[goal]}</span>
                        {active && (
                          <Check className="h-4 w-4 text-purple-200" aria-hidden="true" />
                        )}
                      </button>
                    );
                  })}
                </div>
                <p className="text-xs text-slate-400">
                  Selected: {form.goals.length} goal(s)
                </p>
              </div>
            )}

            {/* STEP 8: NEW Body Tendency / Weight Response */}
            {step === 8 && (
              <div className="space-y-4">
                <p className="text-xs leading-relaxed text-slate-300">
                  Everyone responds to food differently. Pick the description
                  that matches your body best so your workout and nutrition
                  targets adapt safely and realistically.
                </p>

                <div className="space-y-3">
                  {BODY_TENDENCY_GUIDES.map((guide) => {
                    const active = form.body_tendency === guide.id;
                    return (
                      <button
                        key={guide.id}
                        type="button"
                        onClick={() =>
                          setForm((p) => ({ ...p, body_tendency: guide.id }))
                        }
                        aria-pressed={active}
                        className={cn(
                          "flex w-full items-start justify-between gap-4 border p-4 text-left transition",
                          active
                            ? "border-purple-400 bg-purple-500/20 text-white shadow-[0_0_22px_-8px_rgba(168,85,247,0.8)]"
                            : "border-white/15 bg-[#050915]/80 text-slate-300 hover:border-sky-400/50",
                        )}
                      >
                        <div>
                          <p className="font-display text-sm font-bold uppercase tracking-[0.04em]">
                            {guide.title}
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-slate-300">
                            {guide.description}
                          </p>
                        </div>
                        {active && (
                          <Check
                            className="mt-0.5 h-5 w-5 shrink-0 text-purple-200"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                {selectedTendencyGuide && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="border border-sky-400/30 bg-sky-500/5 p-4 text-xs leading-relaxed text-slate-200"
                  >
                    <p className="flex items-center gap-1.5 font-hud font-bold uppercase tracking-[0.18em] text-sky-300">
                      <Activity className="h-3.5 w-3.5" aria-hidden="true" />
                      How Your Plan Adapts
                    </p>
                    <p className="mt-2">{selectedTendencyGuide.planApproach}</p>
                    <p className="mt-1.5 text-[11px] text-emerald-300">
                      Safety guardrail: {selectedTendencyGuide.safetyNote}
                    </p>
                  </motion.div>
                )}
              </div>
            )}

            {/* STEP 9: Nutrition & Regional Food Preferences */}
            {step === 9 && (
              <div className="space-y-4">
                <div className="border border-sky-400/25 bg-sky-500/5 p-4">
                  <p className="font-hud text-[11px] font-bold uppercase tracking-[0.18em] text-sky-300">
                    Food Culture &amp; Location (Shapes Your Daily Meals)
                  </p>
                  <p className="mt-1 text-xs text-slate-300">
                    Your meal plan adapts to the foods commonly eaten in your
                    cuisine style, country, and state/region.
                  </p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-3">
                    <div>
                      <label htmlFor="ob-cuisine" className="block font-hud text-[11px] font-bold uppercase tracking-[0.14em] text-slate-300">
                        Food Style / Cuisine
                      </label>
                      <select
                        id="ob-cuisine"
                        value={form.cuisine_style}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            cuisine_style: e.target.value as CuisineStyle,
                          }))
                        }
                        className={INPUT_CLASS}
                      >
                        {CUISINE_STYLES.map((c) => (
                          <option key={c} value={c}>
                            {CUISINE_LABELS[c]}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="ob-country" className="block font-hud text-[11px] font-bold uppercase tracking-[0.14em] text-slate-300">
                        Country
                      </label>
                      <input
                        id="ob-country"
                        list="ays-country-list"
                        type="text"
                        value={form.country}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, country: e.target.value }))
                        }
                        placeholder="e.g., India, United States"
                        className={INPUT_CLASS}
                      />
                      <datalist id="ays-country-list">
                        <option value="India" />
                        <option value="United States" />
                        <option value="United Kingdom" />
                        <option value="Canada" />
                        <option value="Australia" />
                        <option value="Japan" />
                        <option value="South Korea" />
                        <option value="United Arab Emirates" />
                        <option value="Germany" />
                        <option value="Singapore" />
                      </datalist>
                    </div>
                    <div>
                      <label htmlFor="ob-state" className="block font-hud text-[11px] font-bold uppercase tracking-[0.14em] text-slate-300">
                        State / Region
                      </label>
                      <input
                        id="ob-state"
                        type="text"
                        value={form.state_region}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            state_region: e.target.value,
                          }))
                        }
                        placeholder={
                          form.cuisine_style === "indian"
                            ? "e.g., Telangana, Punjab, Kerala"
                            : "e.g., California, Texas, London"
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>
                </div>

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
                          diet_type: (e.target.value ||
                            null) as OnboardingRecord["diet_type"],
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
                          living_situation: e.target
                            .value as OnboardingRecord["living_situation"],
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
                  : awakeningCompleted
                    ? "Complete & Go to Dashboard"
                    : "Complete & Enter Awakening"
                : "Save & Continue"}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </HoloPanel>
    </div>
  );
}

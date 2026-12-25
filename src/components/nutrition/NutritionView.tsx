"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Globe,
  IndianRupee,
  RefreshCw,
  Salad,
  ShieldAlert,
} from "lucide-react";
import {
  saveAffordabilityPreferencesAction,
  toggleMealLogAction,
} from "@/app/dashboard/nutrition/actions";
import type { DietType, MealSlotKey } from "@/lib/nutrition/foods";
import {
  CUISINE_LABELS,
  CUISINE_STYLES,
  type CuisineStyle,
} from "@/lib/nutrition/regional";
import type { GeneratedNutritionPlan } from "@/lib/nutrition/engine";
import { HoloPanel } from "../HoloPanel";
import { cn } from "@/lib/utils";

interface NutritionViewProps {
  plan: GeneratedNutritionPlan;
  budgetPlan: GeneratedNutritionPlan;
  todayDateStr: string;
  initialCompletedSlots: MealSlotKey[];
  initialDietType: DietType;
  initialCuisineStyle: CuisineStyle;
  initialCountry: string;
  initialStateRegion: string;
  initialBudgetInr: number;
  initialLivingSituation: "hostel" | "mess" | "home" | "other";
  initialCookingFacilities: string;
  initialAllergiesText: string;
}

export function NutritionView({
  plan: standardPlan,
  budgetPlan,
  todayDateStr,
  initialCompletedSlots,
  initialDietType,
  initialCuisineStyle,
  initialCountry,
  initialStateRegion,
  initialBudgetInr,
  initialLivingSituation,
  initialCookingFacilities,
  initialAllergiesText,
}: NutritionViewProps) {
  const router = useRouter();
  const [affordAnswer, setAffordAnswer] = useState<
    "yes" | "partially" | "no" | null
  >(null);
  const [useBudgetPlan, setUseBudgetPlan] = useState(
    initialBudgetInr > 0 && initialBudgetInr < standardPlan.estimatedDailyCostInr,
  );
  const [completedSlots, setCompletedSlots] = useState<MealSlotKey[]>(
    initialCompletedSlots,
  );
  const [budgetInr, setBudgetInr] = useState(initialBudgetInr);
  const [dietType, setDietType] = useState<DietType>(initialDietType);
  const [cuisineStyle, setCuisineStyle] =
    useState<CuisineStyle>(initialCuisineStyle);
  const [country, setCountry] = useState(initialCountry);
  const [stateRegion, setStateRegion] = useState(initialStateRegion);
  const [living, setLiving] = useState<"hostel" | "mess" | "home" | "other">(
    initialLivingSituation,
  );
  const [cooking, setCooking] = useState(initialCookingFacilities);
  const [allergies, setAllergies] = useState(initialAllergiesText);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const activePlan = useBudgetPlan ? budgetPlan : standardPlan;

  async function handleToggleMeal(slot: MealSlotKey) {
    const nextCompleted = !completedSlots.includes(slot);
    setCompletedSlots((prev) =>
      nextCompleted ? [...prev, slot] : prev.filter((s) => s !== slot),
    );
    await toggleMealLogAction(todayDateStr, slot, nextCompleted);
  }

  async function handleUpdateRegion() {
    setSaving(true);
    setMessage(null);
    try {
      const res = await saveAffordabilityPreferencesAction({
        affordabilityStatus: affordAnswer ?? "yes",
        dailyBudgetInr: budgetInr,
        dietType,
        cuisineStyle,
        country,
        stateRegion,
        livingSituation: living,
        cookingFacilities: cooking,
        allergies,
      });
      if (!res.ok) {
        setMessage(res.error ?? "Could not update region preferences.");
        return;
      }
      setMessage("Cuisine & regional location saved — meal plan updated.");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function handleRegenerateBudget() {
    setSaving(true);
    setMessage(null);
    try {
      const res = await saveAffordabilityPreferencesAction({
        affordabilityStatus: affordAnswer ?? "partially",
        dailyBudgetInr: budgetInr,
        dietType,
        cuisineStyle,
        country,
        stateRegion,
        livingSituation: living,
        cookingFacilities: cooking,
        allergies,
      });
      if (!res.ok) {
        setMessage(res.error ?? "Could not update preferences.");
        return;
      }
      setUseBudgetPlan(true);
      setMessage(
        "Meal plan regenerated using affordable Indian whole-food substitutions.",
      );
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-7 px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 font-hud text-xs font-bold uppercase tracking-[0.18em] text-slate-400 hover:text-sky-300"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Dashboard
          </Link>
          <p className="mt-3 flex flex-wrap items-center gap-1.5 font-hud text-xs font-bold uppercase tracking-[0.26em] text-emerald-300">
            <Salad className="h-3.5 w-3.5" aria-hidden="true" />
            {CUISINE_LABELS[cuisineStyle]} · {dietType.replace("_", "-")}
            {stateRegion || country
              ? ` · ${[stateRegion, country].filter(Boolean).join(", ")}`
              : ""}
          </p>
          <h1 className="holo-glow-text mt-1 font-display text-2xl font-extrabold uppercase tracking-[0.06em] text-white sm:text-3xl">
            Daily Nutrition Plan
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            {activePlan.sourceNotice}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setUseBudgetPlan((prev) => !prev)}
          className="inline-flex items-center gap-2 rounded-full border border-emerald-400/50 bg-emerald-500/10 px-4 py-2 font-hud text-xs font-bold uppercase tracking-[0.16em] text-emerald-200 hover:bg-emerald-500/20"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          {useBudgetPlan ? "Budget Mode ON" : "Switch to Budget Mode"}
        </button>
      </div>

      {/* SAFETY BLOCK: pregnancy or eating disorder */}
      {activePlan.energy.blockedForSafety ? (
        <HoloPanel className="border-rose-400/60 p-8 text-center">
          <ShieldAlert className="mx-auto h-10 w-10 text-rose-300" aria-hidden="true" />
          <h2 className="mt-4 font-display text-xl font-bold uppercase text-white">
            Automated Calorie Plan Paused For Safety
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-200">
            {activePlan.energy.safetyMessage}
          </p>
        </HoloPanel>
      ) : (
        <>
          {/* Energy & Macros Strip */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <HoloPanel className="p-4 lg:col-span-2">
              <p className="font-hud text-[11px] font-bold uppercase tracking-[0.2em] text-sky-300">
                Estimated Daily Target
              </p>
              <p className="mt-1 font-display text-3xl font-extrabold text-white">
                {activePlan.energy.targetKcal} kcal
              </p>
              <p className="mt-1 text-xs text-slate-300">
                {activePlan.energy.explanation}
              </p>
              {activePlan.energy.isGenderMidpointApproximate && (
                <p className="mt-1 text-[11px] text-amber-200">
                  Approximate midpoint estimate (gender not specified).
                </p>
              )}
              {activePlan.energy.deficitBlockedLowBmi && (
                <p className="mt-1 text-[11px] text-emerald-300">
                  Deficit blocked safely (BMI {activePlan.energy.bmi} &lt; 18.5).
                </p>
              )}
            </HoloPanel>
            <HoloPanel className="p-4">
              <p className="font-hud text-[11px] font-bold uppercase text-purple-300">
                Protein
              </p>
              <p className="mt-1 font-display text-2xl font-bold text-white">
                {activePlan.totalProteinG}g
              </p>
              <p className="text-[11px] text-slate-400">
                Target ~{activePlan.energy.proteinTargetG}g
              </p>
            </HoloPanel>
            <HoloPanel className="p-4">
              <p className="font-hud text-[11px] font-bold uppercase text-amber-300">
                Carbs / Fat
              </p>
              <p className="mt-1 font-display text-xl font-bold text-white">
                {activePlan.totalCarbsG}g / {activePlan.totalFatG}g
              </p>
              <p className="text-[11px] text-slate-400">
                {activePlan.totalKcal} kcal total
              </p>
            </HoloPanel>
            <HoloPanel className="p-4">
              <p className="font-hud text-[11px] font-bold uppercase text-emerald-300">
                Est. Cost / Day
              </p>
              <p className="mt-1 flex items-center gap-0.5 font-display text-2xl font-bold text-white">
                <IndianRupee className="h-5 w-5 text-emerald-300" aria-hidden="true" />
                {activePlan.estimatedDailyCostInr}
              </p>
              <p className="text-[11px] text-slate-400">
                Budget: ₹{initialBudgetInr}/day
              </p>
            </HoloPanel>
          </div>

          {/* Regional Cuisine & State Swaps Banner */}
          <HoloPanel className="border-sky-400/35 p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <Globe className="mt-0.5 h-5 w-5 shrink-0 text-sky-300" aria-hidden="true" />
                <div>
                  <p className="font-hud text-xs font-bold uppercase tracking-[0.18em] text-sky-300">
                    {activePlan.regionalGuidance.title}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-200">
                    {activePlan.regionalGuidance.localSwaps}
                  </p>
                </div>
              </div>
              <Link
                href="/onboarding?edit=1"
                className="rounded-full border border-white/20 px-3.5 py-1 font-hud text-[10px] font-bold uppercase tracking-[0.14em] text-slate-300 hover:border-white/45 hover:text-white"
              >
                Change Region
              </Link>
            </div>
            <div className="mt-4 grid gap-3 border-t border-white/10 pt-3 sm:grid-cols-4">
              <label className="text-xs">
                <span className="font-hud text-[10px] uppercase text-slate-400">
                  Cuisine Style
                </span>
                <select
                  value={cuisineStyle}
                  onChange={(e) =>
                    setCuisineStyle(e.target.value as CuisineStyle)
                  }
                  className="mt-1 w-full rounded-sm border border-sky-400/25 bg-[#040814] px-2.5 py-1.5 text-white"
                >
                  {CUISINE_STYLES.map((c) => (
                    <option key={c} value={c}>
                      {CUISINE_LABELS[c]}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-xs">
                <span className="font-hud text-[10px] uppercase text-slate-400">
                  Country
                </span>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="India, USA..."
                  className="mt-1 w-full rounded-sm border border-sky-400/25 bg-[#040814] px-2.5 py-1.5 text-white"
                />
              </label>
              <label className="text-xs">
                <span className="font-hud text-[10px] uppercase text-slate-400">
                  State / Region
                </span>
                <input
                  type="text"
                  value={stateRegion}
                  onChange={(e) => setStateRegion(e.target.value)}
                  placeholder="Telangana, Texas..."
                  className="mt-1 w-full rounded-sm border border-sky-400/25 bg-[#040814] px-2.5 py-1.5 text-white"
                />
              </label>
              <div className="flex items-end">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleUpdateRegion()}
                  className="w-full rounded-full border border-sky-400/60 bg-sky-500/20 px-4 py-1.5 font-hud text-[11px] font-bold uppercase tracking-[0.14em] text-sky-100 hover:bg-sky-500/30 disabled:opacity-50"
                >
                  {saving ? "Updating..." : "Update Region"}
                </button>
              </div>
            </div>
          </HoloPanel>

          {/* Honest Budget Warning */}
          {activePlan.budgetWarning && (
            <div className="flex items-start gap-3 border border-amber-400/45 bg-amber-500/10 px-5 py-4 text-xs text-amber-100">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" aria-hidden="true" />
              <p>{activePlan.budgetWarning}</p>
            </div>
          )}

          {/* Affordability Check Flow (per SPEC.md section 11) */}
          <HoloPanel className="p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-sm font-bold uppercase tracking-[0.1em] text-white">
                  Can You Afford This Meal Plan?
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Tell us honestly — we will swap in budget-friendly Indian
                  staples (peanuts, rice, soya, eggs, dal, chana).
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {(["yes", "partially", "no"] as const).map((choice) => (
                  <button
                    key={choice}
                    type="button"
                    onClick={() => {
                      setAffordAnswer(choice);
                      if (choice === "yes") setUseBudgetPlan(false);
                    }}
                    className={cn(
                      "rounded-full border px-4 py-1.5 font-hud text-xs font-bold uppercase tracking-[0.16em] transition",
                      affordAnswer === choice
                        ? "border-purple-400 bg-purple-600/40 text-white"
                        : "border-white/20 text-slate-300 hover:border-white/45",
                    )}
                  >
                    {choice}
                  </button>
                ))}
              </div>
            </div>

            {message && (
              <p className="mt-3 text-xs text-emerald-300">{message}</p>
            )}

            {(affordAnswer === "partially" || affordAnswer === "no") && (
              <div className="mt-5 grid gap-3 border-t border-white/10 pt-5 sm:grid-cols-2 lg:grid-cols-5">
                <label className="text-xs">
                  <span className="font-hud uppercase text-slate-400">
                    Daily Budget (₹)
                  </span>
                  <input
                    type="number"
                    min={0}
                    value={budgetInr}
                    onChange={(e) => setBudgetInr(Number(e.target.value))}
                    className="mt-1 w-full rounded-sm border border-sky-400/25 bg-[#040814] px-3 py-2 text-white"
                  />
                </label>
                <label className="text-xs">
                  <span className="font-hud uppercase text-slate-400">Diet</span>
                  <select
                    value={dietType}
                    onChange={(e) => setDietType(e.target.value as DietType)}
                    className="mt-1 w-full rounded-sm border border-sky-400/25 bg-[#040814] px-3 py-2 text-white"
                  >
                    <option value="vegetarian">Vegetarian</option>
                    <option value="eggetarian">Eggetarian</option>
                    <option value="non_vegetarian">Non-Vegetarian</option>
                    <option value="vegan">Vegan</option>
                  </select>
                </label>
                <label className="text-xs">
                  <span className="font-hud uppercase text-slate-400">
                    Living
                  </span>
                  <select
                    value={living}
                    onChange={(e) =>
                      setLiving(
                        e.target.value as "hostel" | "mess" | "home" | "other",
                      )
                    }
                    className="mt-1 w-full rounded-sm border border-sky-400/25 bg-[#040814] px-3 py-2 text-white"
                  >
                    <option value="home">Home</option>
                    <option value="hostel">Hostel</option>
                    <option value="mess">Mess</option>
                    <option value="other">Other</option>
                  </select>
                </label>
                <label className="text-xs">
                  <span className="font-hud uppercase text-slate-400">
                    Cooking / Avoid
                  </span>
                  <input
                    type="text"
                    value={cooking}
                    onChange={(e) => setCooking(e.target.value)}
                    placeholder="stove, kettle"
                    className="mt-1 w-full rounded-sm border border-sky-400/25 bg-[#040814] px-3 py-2 text-white"
                  />
                </label>
                <label className="text-xs">
                  <span className="font-hud uppercase text-slate-400">
                    Allergies
                  </span>
                  <input
                    type="text"
                    value={allergies}
                    onChange={(e) => setAllergies(e.target.value)}
                    placeholder="peanuts, soy"
                    className="mt-1 w-full rounded-sm border border-sky-400/25 bg-[#040814] px-3 py-2 text-white"
                  />
                </label>
                <div className="sm:col-span-2 lg:col-span-5">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => void handleRegenerateBudget()}
                    className="rounded-full border border-emerald-400/70 bg-emerald-500/20 px-6 py-2.5 font-hud text-xs font-bold uppercase tracking-[0.2em] text-emerald-100 hover:bg-emerald-500/30 disabled:opacity-60"
                  >
                    {saving
                      ? "Regenerating..."
                      : "Regenerate Affordable Meal Plan"}
                  </button>
                </div>
              </div>
            )}
          </HoloPanel>

          {/* 5 Daily Meal Slots with Meal Completion Logging */}
          <div className="space-y-4">
            {activePlan.meals.map((meal) => {
              const isDone = completedSlots.includes(meal.slot);
              return (
                <HoloPanel key={meal.slot} className="p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => void handleToggleMeal(meal.slot)}
                        aria-pressed={isDone}
                        className={cn(
                          "inline-flex h-7 w-7 items-center justify-center rounded-full border transition",
                          isDone
                            ? "border-emerald-400 bg-emerald-500/25 text-emerald-300"
                            : "border-white/25 text-slate-500 hover:border-emerald-400/60",
                        )}
                      >
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <div>
                        <h3 className="font-display text-base font-bold uppercase text-white">
                          {meal.label}
                        </h3>
                        <p className="font-mono text-[11px] text-slate-400">
                          {meal.totalKcal} kcal · P {meal.totalProteinG}g · C{" "}
                          {meal.totalCarbsG}g · F {meal.totalFatG}g · ~₹
                          {meal.totalCostInr}
                        </p>
                      </div>
                    </div>
                    <span className="font-hud text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">
                      {isDone ? (
                        <span className="text-emerald-300">Logged</span>
                      ) : (
                        "Tap circle to log"
                      )}
                    </span>
                  </div>

                  <div className="mt-4 divide-y divide-white/5 text-xs">
                    {meal.items.map((item, idx) => (
                      <div
                        key={`${meal.slot}-${idx}`}
                        className="flex flex-wrap items-start justify-between gap-3 py-2.5"
                      >
                        <div>
                          <p className="font-semibold text-white">
                            {item.food.name}{" "}
                            <span className="font-mono font-normal text-sky-300">
                              — {item.displayQuantity}
                            </span>
                          </p>
                          <p className="mt-0.5 text-slate-400">
                            {item.food.prepNote}
                          </p>
                          {item.substitutedFrom && (
                            <p className="mt-0.5 text-[11px] text-emerald-300">
                              Substituted for {item.substitutedFrom}
                            </p>
                          )}
                        </div>
                        <p className="shrink-0 font-mono text-slate-300">
                          {item.kcal} kcal · P {item.proteinG}g · ₹
                          {item.estimatedCostInr}
                        </p>
                      </div>
                    ))}
                  </div>
                </HoloPanel>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

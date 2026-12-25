"use client";

import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Calendar,
  CheckCircle2,
  Plus,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import {
  createAchievementAdminAction,
  createExerciseAdminAction,
  createFoodAdminAction,
  deleteAchievementAdminAction,
  deleteExerciseAdminAction,
  deleteFoodAdminAction,
  updateCharacterAdminAction,
  updateExerciseAdminAction,
  updateFoodAdminAction,
  updateGameConfigAdminAction,
} from "@/app/admin/actions";
import type { CharacterSeverityReport } from "@/lib/admin/severity";
import { HoloPanel } from "../HoloPanel";
import { cn } from "@/lib/utils";

const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

export interface AdminAnalyticsData {
  total_users: number;
  onboarding_completed: number;
  awakening_completed: number;
  quests_completed: number;
  quests_missed: number;
  workouts_logged: number;
  meals_logged: number;
  character_popularity: {
    slug: string;
    name: string;
    accent_hex: string;
    active_count: number;
  }[];
  exercises_by_difficulty: {
    beginner: number;
    intermediate: number;
    advanced: number;
  };
  foods_by_diet_type: {
    vegan: number;
    vegetarian: number;
    eggetarian: number;
    non_vegetarian: number;
  };
}

export interface AdminCharacterRow {
  id: string;
  slug: string;
  name: string;
  franchise: string;
  accent_hex: string;
  programme_difficulty: "Beginner" | "Intermediate" | "Advanced";
  difficulty_level: number;
  emphasis_summary: string;
  is_active: boolean;
}

export interface AdminExerciseRow {
  id: string;
  slug: string;
  name: string;
  category: string;
  movement_pattern: string;
  difficulty: "beginner" | "intermediate" | "advanced";
  equipment_required: string[];
  is_active: boolean;
}

export interface AdminFoodRow {
  id: string;
  name: string;
  source_citation: string;
  diet_type: "vegan" | "vegetarian" | "eggetarian" | "non_vegetarian";
  serving_grams: number;
  kcal: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  estimated_cost_inr: number;
}

export interface AdminAchievementRow {
  id: string;
  slug: string;
  title: string;
  description: string;
  xp_bonus: number;
}

export interface AdminGameConfigRow {
  key: string;
  value: unknown;
  description: string | null;
}

type AdminTab =
  | "overview"
  | "characters"
  | "exercises"
  | "foods"
  | "achievements"
  | "config";

interface AdminConsoleProps {
  analytics: AdminAnalyticsData;
  reports: CharacterSeverityReport[];
  characters: AdminCharacterRow[];
  exercises: AdminExerciseRow[];
  foods: AdminFoodRow[];
  achievements: AdminAchievementRow[];
  gameConfig: AdminGameConfigRow[];
}

export function AdminConsole({
  analytics,
  reports,
  characters,
  exercises,
  foods,
  achievements,
  gameConfig,
}: AdminConsoleProps) {
  const [tab, setTab] = useState<AdminTab>("overview");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Filters
  const [exFilter, setExFilter] = useState<string>("all");
  const [exSearch, setExSearch] = useState("");

  // New Exercise Form
  const [newEx, setNewEx] = useState({
    slug: "",
    name: "",
    category: "strength",
    movement_pattern: "horizontal_push",
    difficulty: "beginner",
    equipment_required: "none",
    primary_muscles: "chest, triceps",
    contraindication_tags: "",
    instructions: "",
  });

  // New Food Form
  const [newFood, setNewFood] = useState({
    name: "",
    source_citation: "IFCT 2017 estimate",
    diet_type: "vegetarian",
    serving_grams: "100",
    kcal: "",
    protein_g: "",
    carbs_g: "",
    fat_g: "",
    estimated_cost_inr: "",
    allergens: "",
  });

  // New Achievement Form
  const [newAch, setNewAch] = useState({
    slug: "",
    title: "",
    description: "",
    xp_bonus: "100",
  });

  // Config drafts
  const [configDrafts, setConfigDrafts] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      gameConfig.map((row) => [row.key, JSON.stringify(row.value, null, 2)]),
    ),
  );

  // Character drafts
  const [charDrafts, setCharDrafts] = useState<
    Record<
      string,
      {
        name: string;
        programme_difficulty: "Beginner" | "Intermediate" | "Advanced";
        difficulty_level: number;
        emphasis_summary: string;
        is_active: boolean;
      }
    >
  >(() =>
    Object.fromEntries(
      characters.map((c) => [
        c.id,
        {
          name: c.name,
          programme_difficulty: c.programme_difficulty,
          difficulty_level: c.difficulty_level,
          emphasis_summary: c.emphasis_summary,
          is_active: c.is_active,
        },
      ]),
    ),
  );

  async function runAction(
    fn: () => Promise<{ ok: boolean; error?: string; message?: string }>,
  ) {
    setBusy(true);
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      const res = await fn();
      if (!res.ok) {
        setErrorMsg(res.error ?? "Action failed.");
      } else {
        setStatusMsg(res.message ?? "Saved.");
      }
    } finally {
      setBusy(false);
    }
  }

  const filteredExercises = exercises.filter((ex) => {
    const matchesDiff = exFilter === "all" || ex.difficulty === exFilter;
    const matchesText =
      !exSearch.trim() ||
      ex.name.toLowerCase().includes(exSearch.toLowerCase()) ||
      ex.slug.toLowerCase().includes(exSearch.toLowerCase());
    return matchesDiff && matchesText;
  });

  const tabs: { id: AdminTab; label: string }[] = [
    { id: "overview", label: "Overview & Severity" },
    { id: "characters", label: `Characters (${characters.length})` },
    { id: "exercises", label: `Exercises (${exercises.length})` },
    { id: "foods", label: `Foods (${foods.length})` },
    { id: "achievements", label: `Achievements (${achievements.length})` },
    { id: "config", label: `Game Config (${gameConfig.length})` },
  ];

  return (
    <div className="space-y-6">
      {/* Tab Bar */}
      <div className="flex flex-wrap gap-2 border-b border-white/10 pb-4">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setTab(t.id);
              setStatusMsg(null);
              setErrorMsg(null);
            }}
            className={cn(
              "rounded-full border px-4 py-1.5 font-hud text-xs font-bold uppercase tracking-[0.15em] transition",
              tab === t.id
                ? "border-purple-400 bg-purple-600/40 text-white"
                : "border-white/15 bg-[#050916] text-slate-400 hover:border-white/35 hover:text-white",
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Feedback Banner */}
      {(statusMsg || errorMsg) && (
        <div
          role="status"
          className={cn(
            "flex items-center gap-2 border px-4 py-3 text-xs",
            errorMsg
              ? "border-rose-400/60 bg-rose-500/15 text-rose-100"
              : "border-emerald-400/50 bg-emerald-500/10 text-emerald-100",
          )}
        >
          {errorMsg ? (
            <ShieldAlert className="h-4 w-4 shrink-0 text-rose-300" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
          )}
          <span>{errorMsg ?? statusMsg}</span>
        </div>
      )}

      {/* TAB 1: OVERVIEW & SEVERITY */}
      {tab === "overview" && (
        <div className="space-y-7">
          {/* Anonymous Aggregate KPIs */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <HoloPanel className="p-5">
              <p className="font-hud text-[11px] uppercase tracking-[0.18em] text-sky-300">
                Total Players
              </p>
              <p className="mt-1 font-display text-3xl font-extrabold text-white">
                {analytics.total_users}
              </p>
              <p className="mt-1 text-[11px] text-slate-400">
                {analytics.onboarding_completed} onboarded ·{" "}
                {analytics.awakening_completed} awakened
              </p>
            </HoloPanel>
            <HoloPanel className="p-5">
              <p className="font-hud text-[11px] uppercase tracking-[0.18em] text-purple-300">
                Quests Completed
              </p>
              <p className="mt-1 font-display text-3xl font-extrabold text-white">
                {analytics.quests_completed}
              </p>
              <p className="mt-1 text-[11px] text-slate-400">
                {analytics.quests_missed} missed (aggregate only)
              </p>
            </HoloPanel>
            <HoloPanel className="p-5">
              <p className="font-hud text-[11px] uppercase tracking-[0.18em] text-emerald-300">
                Workouts &amp; Meals Logged
              </p>
              <p className="mt-1 font-display text-3xl font-extrabold text-white">
                {analytics.workouts_logged}
              </p>
              <p className="mt-1 text-[11px] text-slate-400">
                {analytics.meals_logged} meal logs recorded
              </p>
            </HoloPanel>
            <HoloPanel className="p-5">
              <p className="font-hud text-[11px] uppercase tracking-[0.18em] text-amber-300">
                Catalogue Breakdown
              </p>
              <p className="mt-1 font-display text-2xl font-extrabold text-white">
                {exercises.length} Ex · {foods.length} Foods
              </p>
              <p className="mt-1 text-[11px] text-slate-400">
                Beg {analytics.exercises_by_difficulty.beginner} / Int{" "}
                {analytics.exercises_by_difficulty.intermediate} / Adv{" "}
                {analytics.exercises_by_difficulty.advanced}
              </p>
            </HoloPanel>
          </div>

          {/* Character Popularity Chart (Real Aggregate DB Counts) */}
          <HoloPanel className="p-6">
            <h2 className="font-display text-sm font-bold uppercase tracking-[0.1em] text-white">
              Active Character Selections (Anonymous Aggregate Counts)
            </h2>
            <div className="mt-4 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={analytics.character_popularity}
                  margin={{ top: 10, right: 16, left: -12, bottom: 20 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                  <XAxis
                    dataKey="name"
                    stroke="#94a3b8"
                    fontSize={11}
                    angle={-15}
                    textAnchor="end"
                  />
                  <YAxis stroke="#94a3b8" fontSize={11} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#060b19",
                      border: "1px solid rgba(168,85,247,0.45)",
                      color: "#fff",
                      fontSize: 12,
                    }}
                  />
                  <Bar dataKey="active_count" name="Active Players" radius={[4, 4, 0, 0]}>
                    {analytics.character_popularity.map((entry) => (
                      <Cell key={entry.slug} fill={entry.accent_hex} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </HoloPanel>

          {/* Severity Comparison Table */}
          <HoloPanel className="overflow-hidden p-6">
            <h2 className="font-display text-sm font-bold uppercase tracking-[0.1em] text-white">
              Severity Comparison Across All {reports.length} Characters (Male &amp; Female)
            </h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 font-hud uppercase tracking-[0.14em] text-slate-400">
                    <th className="py-2.5 pr-4">Character</th>
                    <th className="py-2.5 pr-4">Tier</th>
                    <th className="py-2.5 pr-4">Severity Score</th>
                    <th className="py-2.5 pr-4">Beg / Int / Adv</th>
                    <th className="py-2.5 pr-4">Sets/Wk</th>
                    <th className="py-2.5 pr-4">Peak Day</th>
                    <th className="py-2.5 pr-4">Full Arc (Beg/Int/Adv)</th>
                    <th className="py-2.5">Final Program Day (Int)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-slate-200">
                  {reports.map((r) => (
                    <tr key={r.characterSlug}>
                      <td className="py-3 pr-4">
                        <span
                          className="font-display font-bold"
                          style={{ color: r.accentHex }}
                        >
                          {r.characterName}
                        </span>
                        <p className="text-[10px] text-slate-500">
                          <span
                            className={
                              r.genderLibrary === "female"
                                ? "mr-1 text-pink-300"
                                : "mr-1 text-sky-300"
                            }
                          >
                            [{r.genderLibrary === "female" ? "F" : "M"}]
                          </span>
                          {r.franchise}
                        </p>
                      </td>
                      <td className="py-3 pr-4">{r.programmeDifficulty}</td>
                      <td className="py-3 pr-4">
                        <span
                          className={cn(
                            "rounded-full border px-2.5 py-0.5 font-hud text-[10px] font-bold uppercase",
                            r.severityLabel === "Very High"
                              ? "border-rose-400/60 bg-rose-500/15 text-rose-200"
                              : r.severityLabel === "High"
                                ? "border-amber-400/60 bg-amber-500/15 text-amber-200"
                                : r.severityLabel === "Moderate"
                                  ? "border-sky-400/50 bg-sky-500/15 text-sky-200"
                                  : "border-emerald-400/50 bg-emerald-500/15 text-emerald-200",
                          )}
                        >
                          {r.averageSeverityScore} / 3.0 · {r.severityLabel}
                        </span>
                      </td>
                      <td className="py-3 pr-4 font-mono">
                        {r.difficultyCounts.beginner} /{" "}
                        {r.difficultyCounts.intermediate} /{" "}
                        {r.difficultyCounts.advanced}
                      </td>
                      <td className="py-3 pr-4 font-mono">{r.totalSetsPerWeek}</td>
                      <td className="py-3 pr-4">
                        {DAY_NAMES[r.peakDay.dayNumber - 1]} ({r.peakDay.sets})
                      </td>
                      <td className="py-3 pr-4 font-mono text-purple-200">
                        {r.roadmap.monthsByLevel.beginner}m /{" "}
                        {r.roadmap.monthsByLevel.intermediate}m /{" "}
                        {r.roadmap.monthsByLevel.advanced}m
                      </td>
                      <td className="py-3">
                        <span className="font-mono font-bold text-emerald-300">
                          Day {r.roadmap.finalDayByLevel.intermediate}
                        </span>
                        <span className="block text-[10px] text-slate-400">
                          Mo {r.roadmap.monthsByLevel.intermediate} end
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </HoloPanel>

          {/* Character Phase 1 -> Phase 4 Ramp Cards */}
          <div className="grid gap-5 lg:grid-cols-2">
            {reports.map((r) => (
              <HoloPanel key={r.characterSlug} className="p-6">
                <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3">
                  <div>
                    <h3
                      className="font-display text-base font-extrabold uppercase"
                      style={{ color: r.accentHex }}
                    >
                      {r.characterName} — Phase 1 → Phase 4 Ramp
                    </h3>
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-300">
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      Final Day: Beg{" "}
                      <strong>{r.roadmap.finalDayByLevel.beginner}</strong> · Int{" "}
                      <strong>{r.roadmap.finalDayByLevel.intermediate}</strong> · Adv{" "}
                      <strong>{r.roadmap.finalDayByLevel.advanced}</strong>
                    </p>
                  </div>
                </div>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {r.roadmap.phases.map((p) => (
                    <div
                      key={p.phaseNumber}
                      className="border border-white/10 bg-[#050916]/80 p-2.5 text-[11px]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-hud font-bold uppercase text-sky-300">
                          Phase {p.phaseNumber} · Mo {p.startMonth}
                          {p.endMonth > p.startMonth ? `–${p.endMonth}` : ""}
                        </p>
                        <span className="font-mono text-[10px] text-amber-200">
                          {p.complexityScore}/3.0
                        </span>
                      </div>
                      <p className="mt-0.5 font-semibold text-white">{p.title}</p>
                      <p className="mt-1 text-[10px] text-emerald-200/90">
                        {p.sampleDay1Exercises.join(" · ")}
                      </p>
                    </div>
                  ))}
                </div>
              </HoloPanel>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: CHARACTERS CRUD */}
      {tab === "characters" && (
        <div className="grid gap-4 lg:grid-cols-2">
          {characters.map((c) => {
            const draft = charDrafts[c.id]!;
            return (
              <HoloPanel key={c.id} className="space-y-3 p-5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <h3
                    className="font-display text-base font-extrabold uppercase"
                    style={{ color: c.accent_hex }}
                  >
                    {c.slug}
                  </h3>
                  <label className="inline-flex items-center gap-1.5 text-slate-300">
                    <input
                      type="checkbox"
                      checked={draft.is_active}
                      onChange={(e) =>
                        setCharDrafts((prev) => ({
                          ...prev,
                          [c.id]: { ...draft, is_active: e.target.checked },
                        }))
                      }
                    />
                    Active
                  </label>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  <input
                    className="border border-white/15 bg-[#040814] px-3 py-2 text-white"
                    value={draft.name}
                    onChange={(e) =>
                      setCharDrafts((prev) => ({
                        ...prev,
                        [c.id]: { ...draft, name: e.target.value },
                      }))
                    }
                    placeholder="Display Name"
                  />
                  <div className="flex gap-2">
                    <select
                      className="flex-1 border border-white/15 bg-[#040814] px-2 py-2 text-white"
                      value={draft.programme_difficulty}
                      onChange={(e) =>
                        setCharDrafts((prev) => ({
                          ...prev,
                          [c.id]: {
                            ...draft,
                            programme_difficulty: e.target.value as
                              | "Beginner"
                              | "Intermediate"
                              | "Advanced",
                          },
                        }))
                      }
                    >
                      <option value="Beginner">Beginner</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Advanced">Advanced</option>
                    </select>
                    <input
                      type="number"
                      min={1}
                      max={5}
                      className="w-16 border border-white/15 bg-[#040814] px-2 py-2 text-white"
                      value={draft.difficulty_level}
                      onChange={(e) =>
                        setCharDrafts((prev) => ({
                          ...prev,
                          [c.id]: {
                            ...draft,
                            difficulty_level: Number(e.target.value),
                          },
                        }))
                      }
                    />
                  </div>
                </div>
                <input
                  className="w-full border border-white/15 bg-[#040814] px-3 py-2 text-white"
                  value={draft.emphasis_summary}
                  onChange={(e) =>
                    setCharDrafts((prev) => ({
                      ...prev,
                      [c.id]: { ...draft, emphasis_summary: e.target.value },
                    }))
                  }
                  placeholder="Emphasis summary"
                />
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    runAction(() =>
                      updateCharacterAdminAction({ id: c.id, ...draft }),
                    )
                  }
                  className="rounded-full border border-purple-400/60 bg-purple-600/30 px-4 py-1.5 font-hud text-[11px] font-bold uppercase tracking-[0.16em] text-white hover:bg-purple-600/50 disabled:opacity-50"
                >
                  Save Character
                </button>
              </HoloPanel>
            );
          })}
        </div>
      )}

      {/* TAB 3: EXERCISES CRUD */}
      {tab === "exercises" && (
        <div className="space-y-6">
          <HoloPanel className="space-y-3 p-5">
            <h3 className="flex items-center gap-1.5 font-hud text-xs font-bold uppercase tracking-[0.18em] text-emerald-300">
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add New Exercise
            </h3>
            <div className="grid gap-2.5 text-xs sm:grid-cols-2 lg:grid-cols-4">
              <input
                className="border border-white/15 bg-[#040814] px-3 py-2 text-white"
                placeholder="slug (e.g. archer-push-up)"
                value={newEx.slug}
                onChange={(e) => setNewEx({ ...newEx, slug: e.target.value })}
              />
              <input
                className="border border-white/15 bg-[#040814] px-3 py-2 text-white"
                placeholder="Name"
                value={newEx.name}
                onChange={(e) => setNewEx({ ...newEx, name: e.target.value })}
              />
              <select
                className="border border-white/15 bg-[#040814] px-3 py-2 text-white"
                value={newEx.difficulty}
                onChange={(e) => setNewEx({ ...newEx, difficulty: e.target.value })}
              >
                <option value="beginner">beginner</option>
                <option value="intermediate">intermediate</option>
                <option value="advanced">advanced</option>
              </select>
              <select
                className="border border-white/15 bg-[#040814] px-3 py-2 text-white"
                value={newEx.category}
                onChange={(e) => setNewEx({ ...newEx, category: e.target.value })}
              >
                <option value="strength">strength</option>
                <option value="cardio">cardio</option>
                <option value="core">core</option>
                <option value="mobility">mobility</option>
                <option value="recovery">recovery</option>
              </select>
              <input
                className="border border-white/15 bg-[#040814] px-3 py-2 text-white"
                placeholder="movement_pattern"
                value={newEx.movement_pattern}
                onChange={(e) =>
                  setNewEx({ ...newEx, movement_pattern: e.target.value })
                }
              />
              <input
                className="border border-white/15 bg-[#040814] px-3 py-2 text-white"
                placeholder="equipment (comma-sep)"
                value={newEx.equipment_required}
                onChange={(e) =>
                  setNewEx({ ...newEx, equipment_required: e.target.value })
                }
              />
              <input
                className="border border-white/15 bg-[#040814] px-3 py-2 text-white"
                placeholder="primary_muscles (comma-sep)"
                value={newEx.primary_muscles}
                onChange={(e) =>
                  setNewEx({ ...newEx, primary_muscles: e.target.value })
                }
              />
              <input
                className="border border-white/15 bg-[#040814] px-3 py-2 text-white"
                placeholder="contraindication tags"
                value={newEx.contraindication_tags}
                onChange={(e) =>
                  setNewEx({ ...newEx, contraindication_tags: e.target.value })
                }
              />
            </div>
            <input
              className="w-full border border-white/15 bg-[#040814] px-3 py-2 text-xs text-white"
              placeholder="Form instructions (min 8 chars)"
              value={newEx.instructions}
              onChange={(e) =>
                setNewEx({ ...newEx, instructions: e.target.value })
              }
            />
            <button
              type="button"
              disabled={busy}
              onClick={() =>
                runAction(() => createExerciseAdminAction(newEx))
              }
              className="rounded-full border border-emerald-400/60 bg-emerald-500/20 px-5 py-1.5 font-hud text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-100 hover:bg-emerald-500/30 disabled:opacity-50"
            >
              Add Exercise
            </button>
          </HoloPanel>

          <HoloPanel className="p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
              <input
                className="border border-white/15 bg-[#040814] px-3 py-1.5 text-xs text-white sm:w-64"
                placeholder="Search exercises..."
                value={exSearch}
                onChange={(e) => setExSearch(e.target.value)}
              />
              <div className="flex gap-2">
                {["all", "beginner", "intermediate", "advanced"].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setExFilter(d)}
                    className={cn(
                      "rounded-full border px-3 py-1 font-hud text-[10px] font-bold uppercase",
                      exFilter === d
                        ? "border-sky-400 bg-sky-500/20 text-white"
                        : "border-white/15 text-slate-400",
                    )}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 font-hud uppercase tracking-[0.14em] text-slate-400">
                    <th className="py-2 pr-3">Exercise</th>
                    <th className="py-2 pr-3">Pattern</th>
                    <th className="py-2 pr-3">Difficulty</th>
                    <th className="py-2 pr-3">Active</th>
                    <th className="py-2">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-slate-200">
                  {filteredExercises.map((ex) => (
                    <tr key={ex.id}>
                      <td className="py-2 pr-3">
                        <p className="font-semibold text-white">{ex.name}</p>
                        <p className="font-mono text-[10px] text-slate-500">
                          {ex.slug}
                        </p>
                      </td>
                      <td className="py-2 pr-3 font-mono text-[11px] text-slate-400">
                        {ex.movement_pattern}
                      </td>
                      <td className="py-2 pr-3">
                        <select
                          disabled={busy}
                          value={ex.difficulty}
                          onChange={(e) =>
                            runAction(() =>
                              updateExerciseAdminAction({
                                id: ex.id,
                                difficulty: e.target.value,
                                is_active: ex.is_active,
                              }),
                            )
                          }
                          className="border border-white/15 bg-[#040814] px-2 py-1 text-[11px] text-white"
                        >
                          <option value="beginner">beginner</option>
                          <option value="intermediate">intermediate</option>
                          <option value="advanced">advanced</option>
                        </select>
                      </td>
                      <td className="py-2 pr-3">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            runAction(() =>
                              updateExerciseAdminAction({
                                id: ex.id,
                                difficulty: ex.difficulty,
                                is_active: !ex.is_active,
                              }),
                            )
                          }
                          className={cn(
                            "rounded-full border px-2.5 py-0.5 font-hud text-[10px] font-bold uppercase",
                            ex.is_active
                              ? "border-emerald-400/50 text-emerald-200"
                              : "border-rose-400/50 text-rose-200",
                          )}
                        >
                          {ex.is_active ? "Active" : "Off"}
                        </button>
                      </td>
                      <td className="py-2">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            runAction(() => deleteExerciseAdminAction(ex.id))
                          }
                          className="text-rose-300 hover:text-rose-200"
                          title="Delete exercise"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </HoloPanel>
        </div>
      )}

      {/* TAB 4: FOODS CRUD */}
      {tab === "foods" && (
        <div className="space-y-6">
          <HoloPanel className="space-y-3 p-5">
            <h3 className="flex items-center gap-1.5 font-hud text-xs font-bold uppercase tracking-[0.18em] text-emerald-300">
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add New Food Item
            </h3>
            <div className="grid gap-2.5 text-xs sm:grid-cols-2 lg:grid-cols-5">
              <input
                className="border border-white/15 bg-[#040814] px-3 py-2 text-white"
                placeholder="Food name"
                value={newFood.name}
                onChange={(e) => setNewFood({ ...newFood, name: e.target.value })}
              />
              <input
                className="border border-white/15 bg-[#040814] px-3 py-2 text-white"
                placeholder="Source citation"
                value={newFood.source_citation}
                onChange={(e) =>
                  setNewFood({ ...newFood, source_citation: e.target.value })
                }
              />
              <select
                className="border border-white/15 bg-[#040814] px-3 py-2 text-white"
                value={newFood.diet_type}
                onChange={(e) =>
                  setNewFood({ ...newFood, diet_type: e.target.value })
                }
              >
                <option value="vegan">vegan</option>
                <option value="vegetarian">vegetarian</option>
                <option value="eggetarian">eggetarian</option>
                <option value="non_vegetarian">non_vegetarian</option>
              </select>
              <input
                type="number"
                className="border border-white/15 bg-[#040814] px-3 py-2 text-white"
                placeholder="kcal"
                value={newFood.kcal}
                onChange={(e) => setNewFood({ ...newFood, kcal: e.target.value })}
              />
              <input
                type="number"
                className="border border-white/15 bg-[#040814] px-3 py-2 text-white"
                placeholder="INR cost"
                value={newFood.estimated_cost_inr}
                onChange={(e) =>
                  setNewFood({ ...newFood, estimated_cost_inr: e.target.value })
                }
              />
              <input
                type="number"
                className="border border-white/15 bg-[#040814] px-3 py-2 text-white"
                placeholder="Protein (g)"
                value={newFood.protein_g}
                onChange={(e) =>
                  setNewFood({ ...newFood, protein_g: e.target.value })
                }
              />
              <input
                type="number"
                className="border border-white/15 bg-[#040814] px-3 py-2 text-white"
                placeholder="Carbs (g)"
                value={newFood.carbs_g}
                onChange={(e) =>
                  setNewFood({ ...newFood, carbs_g: e.target.value })
                }
              />
              <input
                type="number"
                className="border border-white/15 bg-[#040814] px-3 py-2 text-white"
                placeholder="Fat (g)"
                value={newFood.fat_g}
                onChange={(e) => setNewFood({ ...newFood, fat_g: e.target.value })}
              />
              <input
                type="number"
                className="border border-white/15 bg-[#040814] px-3 py-2 text-white"
                placeholder="Serving (g)"
                value={newFood.serving_grams}
                onChange={(e) =>
                  setNewFood({ ...newFood, serving_grams: e.target.value })
                }
              />
              <input
                className="border border-white/15 bg-[#040814] px-3 py-2 text-white"
                placeholder="Allergens (comma-sep)"
                value={newFood.allergens}
                onChange={(e) =>
                  setNewFood({ ...newFood, allergens: e.target.value })
                }
              />
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={() => runAction(() => createFoodAdminAction(newFood))}
              className="rounded-full border border-emerald-400/60 bg-emerald-500/20 px-5 py-1.5 font-hud text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-100 hover:bg-emerald-500/30 disabled:opacity-50"
            >
              Add Food
            </button>
          </HoloPanel>

          <HoloPanel className="overflow-x-auto p-5">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 font-hud uppercase tracking-[0.14em] text-slate-400">
                  <th className="py-2 pr-3">Food</th>
                  <th className="py-2 pr-3">Diet</th>
                  <th className="py-2 pr-3">Macros (P/C/F)</th>
                  <th className="py-2 pr-3">kcal</th>
                  <th className="py-2 pr-3">INR</th>
                  <th className="py-2">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-200">
                {foods.map((f) => (
                  <FoodRowEditor
                    key={f.id}
                    food={f}
                    busy={busy}
                    onSave={(kcal, cost) =>
                      runAction(() =>
                        updateFoodAdminAction({
                          id: f.id,
                          kcal,
                          estimated_cost_inr: cost,
                        }),
                      )
                    }
                    onDelete={() =>
                      runAction(() => deleteFoodAdminAction(f.id))
                    }
                  />
                ))}
              </tbody>
            </table>
          </HoloPanel>
        </div>
      )}

      {/* TAB 5: ACHIEVEMENTS CRUD */}
      {tab === "achievements" && (
        <div className="space-y-6">
          <HoloPanel className="space-y-3 p-5">
            <h3 className="flex items-center gap-1.5 font-hud text-xs font-bold uppercase tracking-[0.18em] text-emerald-300">
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add Achievement
            </h3>
            <div className="grid gap-2.5 text-xs sm:grid-cols-2 lg:grid-cols-4">
              <input
                className="border border-white/15 bg-[#040814] px-3 py-2 text-white"
                placeholder="slug (e.g. thirty-day-iron)"
                value={newAch.slug}
                onChange={(e) => setNewAch({ ...newAch, slug: e.target.value })}
              />
              <input
                className="border border-white/15 bg-[#040814] px-3 py-2 text-white"
                placeholder="Title"
                value={newAch.title}
                onChange={(e) => setNewAch({ ...newAch, title: e.target.value })}
              />
              <input
                className="border border-white/15 bg-[#040814] px-3 py-2 text-white"
                placeholder="Description"
                value={newAch.description}
                onChange={(e) =>
                  setNewAch({ ...newAch, description: e.target.value })
                }
              />
              <input
                type="number"
                className="border border-white/15 bg-[#040814] px-3 py-2 text-white"
                placeholder="XP bonus"
                value={newAch.xp_bonus}
                onChange={(e) =>
                  setNewAch({ ...newAch, xp_bonus: e.target.value })
                }
              />
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={() =>
                runAction(() => createAchievementAdminAction(newAch))
              }
              className="rounded-full border border-emerald-400/60 bg-emerald-500/20 px-5 py-1.5 font-hud text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-100 hover:bg-emerald-500/30 disabled:opacity-50"
            >
              Add Achievement
            </button>
          </HoloPanel>

          <div className="grid gap-4 sm:grid-cols-2">
            {achievements.map((a) => (
              <HoloPanel key={a.id} className="flex items-start justify-between gap-3 p-5 text-xs">
                <div>
                  <p className="font-display text-sm font-bold text-white">
                    {a.title}
                  </p>
                  <p className="font-mono text-[10px] text-slate-500">{a.slug}</p>
                  <p className="mt-1 text-slate-300">{a.description}</p>
                  <p className="mt-1.5 font-mono text-amber-200">
                    +{a.xp_bonus} XP
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    runAction(() => deleteAchievementAdminAction(a.id))
                  }
                  className="text-rose-300 hover:text-rose-200"
                  title="Delete achievement"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </HoloPanel>
            ))}
          </div>
        </div>
      )}

      {/* TAB 6: GAME CONFIG */}
      {tab === "config" && (
        <div className="space-y-4">
          {gameConfig.map((cfg) => (
            <HoloPanel key={cfg.key} className="space-y-2.5 p-5 text-xs">
              <p className="font-mono text-sm font-bold text-sky-300">
                {cfg.key}
              </p>
              {cfg.description && (
                <p className="text-slate-400">{cfg.description}</p>
              )}
              <textarea
                rows={4}
                className="w-full border border-white/15 bg-[#040814] p-3 font-mono text-[11px] text-emerald-200"
                value={configDrafts[cfg.key] ?? ""}
                onChange={(e) =>
                  setConfigDrafts((prev) => ({
                    ...prev,
                    [cfg.key]: e.target.value,
                  }))
                }
              />
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  runAction(() =>
                    updateGameConfigAdminAction({
                      key: cfg.key,
                      valueJson: configDrafts[cfg.key] ?? "{}",
                      description: cfg.description ?? undefined,
                    }),
                  )
                }
                className="rounded-full border border-purple-400/60 bg-purple-600/30 px-4 py-1.5 font-hud text-[11px] font-bold uppercase tracking-[0.16em] text-white hover:bg-purple-600/50 disabled:opacity-50"
              >
                Save Config JSON
              </button>
            </HoloPanel>
          ))}
        </div>
      )}
    </div>
  );
}

function FoodRowEditor({
  food,
  busy,
  onSave,
  onDelete,
}: {
  food: AdminFoodRow;
  busy: boolean;
  onSave: (kcal: number, cost: number) => void;
  onDelete: () => void;
}) {
  const [kcal, setKcal] = useState(String(food.kcal));
  const [cost, setCost] = useState(String(food.estimated_cost_inr));
  return (
    <tr>
      <td className="py-2 pr-3">
        <p className="font-semibold text-white">{food.name}</p>
        <p className="text-[10px] text-slate-500">{food.source_citation}</p>
      </td>
      <td className="py-2 pr-3 uppercase text-[10px] text-sky-200">
        {food.diet_type}
      </td>
      <td className="py-2 pr-3 font-mono text-[11px] text-slate-300">
        {food.protein_g} / {food.carbs_g} / {food.fat_g}g
      </td>
      <td className="py-2 pr-3">
        <input
          type="number"
          className="w-20 border border-white/15 bg-[#040814] px-2 py-1 font-mono text-[11px] text-white"
          value={kcal}
          onChange={(e) => setKcal(e.target.value)}
        />
      </td>
      <td className="py-2 pr-3">
        <input
          type="number"
          className="w-20 border border-white/15 bg-[#040814] px-2 py-1 font-mono text-[11px] text-white"
          value={cost}
          onChange={(e) => setCost(e.target.value)}
        />
      </td>
      <td className="py-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => onSave(Number(kcal), Number(cost))}
            className="rounded-full border border-sky-400/50 px-2.5 py-0.5 font-hud text-[10px] font-bold uppercase text-sky-200 hover:bg-sky-500/20"
          >
            Save
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onDelete}
            className="text-rose-300 hover:text-rose-200"
            title="Delete food"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </td>
    </tr>
  );
}

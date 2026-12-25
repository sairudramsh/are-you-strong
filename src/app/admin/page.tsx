import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Lock,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { buildCharacterSeverityReports } from "@/lib/admin/severity";
import { HoloPanel } from "@/components/HoloPanel";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Admin Console",
  description:
    "Server-protected admin console for inspecting character exercise severity, last plan day, and aggregate analytics.",
};

const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

export default async function AdminPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/admin");
  }

  // Strictly verified on the server against user_roles (RLS protected!)
  const { data: adminRoleRow } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .eq("role", "admin")
    .maybeSingle();

  if (!adminRoleRow) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 sm:px-6">
        <HoloPanel className="border-rose-400/50 p-8 text-center">
          <Lock className="mx-auto h-10 w-10 text-rose-300" aria-hidden="true" />
          <h1 className="mt-4 font-display text-2xl font-extrabold uppercase text-white">
            Admin Access Required
          </h1>
          <p className="mt-3 text-sm text-slate-300">
            Your signed-in account does not hold the <code>admin</code> role.
            Ordinary users are blocked on the server.
          </p>
          <div className="mt-5 border border-white/10 bg-[#040814] p-4 text-left text-xs text-slate-300">
            <p className="font-hud font-bold uppercase tracking-[0.16em] text-sky-300">
              First Admin Setup (Owner SQL Step)
            </p>
            <p className="mt-1.5">
              Run this in your Supabase SQL Editor with your user ID (
              <code className="text-amber-200">{user.id}</code>):
            </p>
            <pre className="mt-2 overflow-x-auto rounded-sm bg-black/60 p-2.5 font-mono text-[11px] text-emerald-200">
{`insert into public.user_roles (user_id, role)
values ('${user.id}', 'admin')
on conflict (user_id, role) do nothing;`}
            </pre>
          </div>
          <Link
            href="/dashboard"
            className="mt-6 inline-block rounded-full border border-white/25 px-6 py-2.5 font-hud text-xs font-bold uppercase tracking-[0.2em] text-slate-200 hover:border-white/50"
          >
            Return to Dashboard
          </Link>
        </HoloPanel>
      </div>
    );
  }

  const reports = buildCharacterSeverityReports();

  // Aggregate catalogue counts ONLY (zero individual user health data or photos)
  const [{ count: exerciseCount }, { count: foodCount }, { count: characterCount }] =
    await Promise.all([
      supabase.from("exercises").select("*", { count: "exact", head: true }),
      supabase.from("foods").select("*", { count: "exact", head: true }),
      supabase.from("characters").select("*", { count: "exact", head: true }),
    ]);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 font-hud text-xs font-bold uppercase tracking-[0.18em] text-slate-400 hover:text-sky-300"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Dashboard
          </Link>
          <p className="mt-3 flex items-center gap-1.5 font-hud text-xs font-bold uppercase tracking-[0.26em] text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Admin Verified · Aggregate Catalogue View Only
          </p>
          <h1 className="holo-glow-text mt-1 font-display text-2xl font-extrabold uppercase text-white sm:text-4xl">
            Character Exercise Severity &amp; Plan Inspector
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Review every character&apos;s peak exercise severity,{" "}
            <strong>progressive Phase 1 → Phase 4 exercise ramp</strong>, and{" "}
            <strong>real Final Program Day</strong> (Months × 30 days — not a
            7-day plan). The 7-day split simply repeats weekly while exercises,
            reps, and load step up each phase. No user health data or private
            photos are accessible here.
          </p>
        </div>
      </div>

      {/* Aggregate Catalogue Counts */}
      <div className="grid gap-4 sm:grid-cols-3">
        <HoloPanel className="p-5">
          <p className="font-hud text-xs uppercase tracking-[0.18em] text-sky-300">
            Active Characters
          </p>
          <p className="mt-1 font-display text-3xl font-extrabold text-white">
            {characterCount ?? 6}
          </p>
        </HoloPanel>
        <HoloPanel className="p-5">
          <p className="font-hud text-xs uppercase tracking-[0.18em] text-purple-300">
            Exercises in Library
          </p>
          <p className="mt-1 font-display text-3xl font-extrabold text-white">
            {exerciseCount ?? 56}
          </p>
        </HoloPanel>
        <HoloPanel className="p-5">
          <p className="font-hud text-xs uppercase tracking-[0.18em] text-emerald-300">
            Foods in Catalogue
          </p>
          <p className="mt-1 font-display text-3xl font-extrabold text-white">
            {foodCount ?? 23}
          </p>
        </HoloPanel>
      </div>

      {/* Severity Overview Table */}
      <HoloPanel className="overflow-hidden p-6">
        <h2 className="font-display text-sm font-bold uppercase tracking-[0.1em] text-white">
          Severity Comparison Across All 6 Characters
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 font-hud uppercase tracking-[0.14em] text-slate-400">
                <th className="py-2.5 pr-4">Character</th>
                <th className="py-2.5 pr-4">Template Tier</th>
                <th className="py-2.5 pr-4">Severity Score</th>
                <th className="py-2.5 pr-4">Beg / Int / Adv</th>
                <th className="py-2.5 pr-4">Total Sets/Wk</th>
                <th className="py-2.5 pr-4">Peak Day</th>
                <th className="py-2.5 pr-4">Full Arc (Beg / Int / Adv)</th>
                <th className="py-2.5 pr-4">Weekly Peak Training Day</th>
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
                    <p className="text-[10px] text-slate-500">{r.franchise}</p>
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
                    {DAY_NAMES[r.peakDay.dayNumber - 1]} ({r.peakDay.sets} sets)
                  </td>
                  <td className="py-3 pr-4 font-mono text-purple-200">
                    {r.roadmap.monthsByLevel.beginner}m /{" "}
                    {r.roadmap.monthsByLevel.intermediate}m /{" "}
                    {r.roadmap.monthsByLevel.advanced}m
                  </td>
                  <td className="py-3 pr-4">
                    Day {r.lastTrainingDay.dayNumber} (
                    {DAY_NAMES[r.lastTrainingDay.dayNumber - 1]}) —{" "}
                    {r.lastTrainingDay.title}
                  </td>
                  <td className="py-3">
                    <span className="font-mono font-bold text-emerald-300">
                      Day {r.roadmap.finalDayByLevel.intermediate}
                    </span>
                    <span className="block text-[10px] text-slate-400">
                      Month {r.roadmap.monthsByLevel.intermediate} end (Beg: Day{" "}
                      {r.roadmap.finalDayByLevel.beginner})
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </HoloPanel>

      {/* Detailed Last-Day Breakdown Cards per Character */}
      <div className="grid gap-5 lg:grid-cols-2">
        {reports.map((r) => (
          <HoloPanel key={r.characterSlug} className="p-6">
            <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3">
              <div>
                <h3
                  className="font-display text-base font-extrabold uppercase"
                  style={{ color: r.accentHex }}
                >
                  {r.characterName} — Peak Weekly Split &amp; Full Program
                </h3>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-300">
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  Final active day of repeating weekly cycle:{" "}
                  <strong>
                    {DAY_NAMES[r.lastTrainingDay.dayNumber - 1]} ({r.lastTrainingDay.title})
                  </strong>
                </p>
              </div>
              <span className="font-mono text-[11px] text-slate-400">
                {r.lastTrainingDay.exercises.length} exercises
              </span>
            </div>

            <ul className="mt-4 space-y-2.5 text-xs">
              {r.lastTrainingDay.exercises.map((ex, i) => (
                <li
                  key={i}
                  className="flex flex-wrap items-center justify-between gap-2 border border-white/10 bg-[#040814]/80 px-3.5 py-2.5"
                >
                  <div>
                    <p className="font-semibold text-white">{ex.name}</p>
                    {ex.contraindications.length > 0 && (
                      <p className="mt-0.5 flex items-center gap-1 text-[10px] text-amber-200">
                        <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                        Watch tags: {ex.contraindications.join(", ")}
                      </p>
                    )}
                  </div>
                  <div className="text-right font-mono">
                    <p className="text-sky-200">
                      {ex.sets} × {ex.repsOrDuration}
                    </p>
                    <p
                      className={cn(
                        "text-[10px] uppercase",
                        ex.difficulty === "advanced"
                          ? "text-rose-300"
                          : ex.difficulty === "intermediate"
                            ? "text-amber-300"
                            : "text-emerald-300",
                      )}
                    >
                      {ex.difficulty}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <p className="mt-4 border-t border-white/10 pt-3 text-[11px] text-slate-300">
              Final Program Day:{" "}
              <strong className="text-emerald-300">
                Day {r.roadmap.finalDayByLevel.beginner} (Beginner) · Day{" "}
                {r.roadmap.finalDayByLevel.intermediate} (Intermediate) · Day{" "}
                {r.roadmap.finalDayByLevel.advanced} (Advanced)
              </strong>
              <span className="block text-[10px] text-slate-500">
                Weekly split ends with a protected rest day ({r.lastPlanDay.title}) every week before repeating at the next phase level.
              </span>
            </p>

            {/* Full Multi-Month Progression Arc */}
            <div className="mt-4 border-t border-white/10 pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-hud text-[11px] font-bold uppercase tracking-[0.18em] text-purple-300">
                  Progressive Complexity Ramp · {r.roadmap.arcTitle}
                </p>
                <span className="font-mono text-[10px] text-slate-400">
                  Beg {r.roadmap.monthsByLevel.beginner}m · Int{" "}
                  {r.roadmap.monthsByLevel.intermediate}m · Adv{" "}
                  {r.roadmap.monthsByLevel.advanced}m
                </span>
              </div>
              <p className="mt-1 text-[11px] text-slate-400">
                Target (Intermediate baseline, gym, 5 days/wk):{" "}
                <span className="text-slate-200">{r.roadmap.finalGoalSummary}</span>
              </p>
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
                      Starts with: {p.sampleDay1Exercises.join(" · ")}
                    </p>
                    <p className="mt-1 text-[10px] leading-snug text-slate-400">
                      Checkpoint: {p.checkpoint}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </HoloPanel>
        ))}
      </div>
    </div>
  );
}

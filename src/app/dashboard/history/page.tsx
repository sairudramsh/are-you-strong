import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, CalendarClock } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { HoloPanel } from "@/components/HoloPanel";

export const metadata: Metadata = {
  title: "Training History",
  description: "History of logged workouts, missed quests, rest days, and meals.",
};

export default async function HistoryPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/dashboard/history");
  }

  const [{ data: workouts }, { data: quests }, { data: meals }] =
    await Promise.all([
      supabase
        .from("workout_logs")
        .select("id, logged_date, sets_completed, reps_completed, weight_kg, pain_flag, exercises(name)")
        .eq("user_id", user.id)
        .order("logged_date", { ascending: false })
        .limit(25),
      supabase
        .from("daily_quests")
        .select("id, quest_date, title, status, excuse_reason")
        .eq("user_id", user.id)
        .order("quest_date", { ascending: false })
        .limit(25),
      supabase
        .from("meal_logs")
        .select("id, log_date, meal_slot, completed")
        .eq("user_id", user.id)
        .order("log_date", { ascending: false })
        .limit(25),
    ]);

  return (
    <div className="mx-auto max-w-6xl space-y-7 px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <div className="border-b border-white/10 pb-6">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 font-hud text-xs font-bold uppercase tracking-[0.18em] text-slate-400 hover:text-sky-300"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Dashboard
        </Link>
        <p className="mt-3 flex items-center gap-1.5 font-hud text-xs font-bold uppercase tracking-[0.26em] text-purple-300">
          <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
          Archive Logs
        </p>
        <h1 className="holo-glow-text mt-1 font-display text-2xl font-extrabold uppercase text-white sm:text-3xl">
          History
        </h1>
      </div>

      <HoloPanel className="p-6">
        <h2 className="font-display text-sm font-bold uppercase text-white">
          Quest History (Completed, Missed, Rest &amp; Excused)
        </h2>
        {(quests ?? []).length === 0 ? (
          <p className="mt-3 text-xs text-slate-400">No quest history yet.</p>
        ) : (
          <ul className="mt-4 divide-y divide-white/5 text-xs">
            {(quests ?? []).map((q) => (
              <li key={q.id} className="flex flex-wrap justify-between gap-2 py-2.5">
                <span className="text-slate-200">
                  <span className="mr-3 font-mono text-slate-400">{q.quest_date}</span>
                  {q.title}
                </span>
                <span className="font-hud uppercase text-sky-300">
                  {q.excuse_reason ?? q.status}
                </span>
              </li>
            ))}
          </ul>
        )}
      </HoloPanel>

      <HoloPanel className="p-6">
        <h2 className="font-display text-sm font-bold uppercase text-white">
          Workout Logs
        </h2>
        {(workouts ?? []).length === 0 ? (
          <p className="mt-3 text-xs text-slate-400">No workouts logged yet.</p>
        ) : (
          <ul className="mt-4 divide-y divide-white/5 text-xs">
            {(workouts ?? []).map((w) => {
              const ex = Array.isArray(w.exercises) ? w.exercises[0] : w.exercises;
              return (
                <li key={w.id} className="flex flex-wrap justify-between gap-2 py-2.5">
                  <span className="text-slate-200">
                    <span className="mr-3 font-mono text-slate-400">{w.logged_date}</span>
                    {ex?.name ?? "Exercise"}
                  </span>
                  <span className="font-mono text-slate-300">
                    {w.sets_completed ?? "—"} × {w.reps_completed ?? "—"}
                    {w.weight_kg !== null ? ` @ ${w.weight_kg}kg` : ""}
                    {w.pain_flag ? " · Pain Flag" : ""}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </HoloPanel>

      <HoloPanel className="p-6">
        <h2 className="font-display text-sm font-bold uppercase text-white">
          Nutrition Logs
        </h2>
        {(meals ?? []).length === 0 ? (
          <p className="mt-3 text-xs text-slate-400">No meals logged yet.</p>
        ) : (
          <ul className="mt-4 divide-y divide-white/5 text-xs">
            {(meals ?? []).map((m) => (
              <li key={m.id} className="flex justify-between py-2">
                <span className="capitalize text-slate-200">
                  <span className="mr-3 font-mono text-slate-400">{m.log_date}</span>
                  {String(m.meal_slot).replace("_", " ")}
                </span>
                <span className={m.completed ? "text-emerald-300" : "text-slate-500"}>
                  {m.completed ? "Completed" : "Unchecked"}
                </span>
              </li>
            ))}
          </ul>
        )}
      </HoloPanel>
    </div>
  );
}

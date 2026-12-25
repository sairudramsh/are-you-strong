import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Lock, Trophy } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { HoloPanel } from "@/components/HoloPanel";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Achievements",
  description: "Unlocked milestones and upcoming challenges in AYS.",
};

export default async function AchievementsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/dashboard/achievements");
  }

  const [{ data: allAchievements }, { data: earnedRows }] = await Promise.all([
    supabase.from("achievements").select("*").order("xp_bonus", { ascending: true }),
    supabase
      .from("user_achievements")
      .select("achievement_id, earned_at")
      .eq("user_id", user.id),
  ]);

  const earnedMap = new Map(
    (earnedRows ?? []).map((r) => [r.achievement_id, r.earned_at]),
  );

  return (
    <div className="mx-auto max-w-5xl space-y-7 px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <div className="border-b border-white/10 pb-6">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 font-hud text-xs font-bold uppercase tracking-[0.18em] text-slate-400 hover:text-sky-300"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Dashboard
        </Link>
        <p className="mt-3 font-hud text-xs font-bold uppercase tracking-[0.26em] text-amber-300">
          Milestones
        </p>
        <h1 className="holo-glow-text mt-1 font-display text-2xl font-extrabold uppercase text-white sm:text-3xl">
          Achievements
        </h1>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {(allAchievements ?? []).map((ach) => {
          const earnedAt = earnedMap.get(ach.id);
          return (
            <HoloPanel
              key={ach.id}
              className={cn(
                "p-6",
                !earnedAt && "opacity-70",
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  {earnedAt ? (
                    <Trophy className="h-6 w-6 text-amber-300" aria-hidden="true" />
                  ) : (
                    <Lock className="h-5 w-5 text-slate-500" aria-hidden="true" />
                  )}
                  <div>
                    <h2 className="font-display text-sm font-bold uppercase text-white">
                      {ach.title}
                    </h2>
                    <p className="text-xs text-slate-400">{ach.description}</p>
                  </div>
                </div>
                <span className="shrink-0 font-mono text-xs text-emerald-300">
                  +{ach.xp_bonus} XP
                </span>
              </div>
              <p className="mt-3 font-hud text-[10px] font-bold uppercase tracking-[0.18em]">
                {earnedAt ? (
                  <span className="text-amber-300">
                    Unlocked · {String(earnedAt).slice(0, 10)}
                  </span>
                ) : (
                  <span className="text-slate-500">Locked</span>
                )}
              </p>
            </HoloPanel>
          );
        })}
      </div>
    </div>
  );
}

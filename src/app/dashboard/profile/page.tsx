import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, User } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { calculateLevelProgress } from "@/lib/game-rules";
import { HoloPanel } from "@/components/HoloPanel";

export const metadata: Metadata = {
  title: "Profile",
  description: "Your AYS player profile, history of selected characters, and account details.",
};

export default async function ProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/dashboard/profile");
  }

  const [
    { data: profile },
    { data: charHistory },
    { data: xpRows },
    { data: assessment },
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select("username, display_name, created_at")
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("user_characters")
      .select("id, is_active, selected_at, ended_at, characters(name, franchise)")
      .eq("user_id", user.id)
      .order("selected_at", { ascending: false }),
    supabase.from("xp_transactions").select("amount").eq("user_id", user.id),
    supabase
      .from("fitness_assessments")
      .select("age, height_cm, weight_kg, experience_level, body_tendency, diet_type")
      .eq("user_id", user.id)
      .eq("is_current", true)
      .maybeSingle(),
  ]);

  const totalXp = (xpRows ?? []).reduce((s, r) => s + Number(r.amount ?? 0), 0);
  const levelInfo = calculateLevelProgress(totalXp);

  return (
    <div className="mx-auto max-w-4xl space-y-7 px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 font-hud text-xs font-bold uppercase tracking-[0.18em] text-slate-400 hover:text-sky-300"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Dashboard
          </Link>
          <p className="mt-3 flex items-center gap-1.5 font-hud text-xs font-bold uppercase tracking-[0.26em] text-purple-300">
            <User className="h-3.5 w-3.5" aria-hidden="true" />
            Player Dossier
          </p>
          <h1 className="holo-glow-text mt-1 font-display text-2xl font-extrabold uppercase text-white sm:text-3xl">
            {profile?.display_name ?? profile?.username ?? "Player"}
          </h1>
          <p className="mt-1 font-mono text-xs text-slate-400">
            {user.email}
            {profile?.username ? ` · @${profile.username}` : ""}
          </p>
        </div>
        <Link
          href="/dashboard/settings"
          className="rounded-full border border-sky-400/50 bg-sky-500/10 px-5 py-2 font-hud text-xs font-bold uppercase tracking-[0.18em] text-sky-200 hover:bg-sky-500/20"
        >
          Edit Settings
        </Link>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <HoloPanel className="p-6 text-xs space-y-2 text-slate-300">
          <h2 className="font-display text-sm font-bold uppercase text-white">
            Progression Summary
          </h2>
          <p>Level: <strong className="text-white">{levelInfo.level}</strong></p>
          <p>Rank: <strong className="text-sky-300">Rank {levelInfo.rank.code} ({levelInfo.rank.title})</strong></p>
          <p>Total XP: <strong className="text-emerald-300">{totalXp} XP</strong></p>
        </HoloPanel>

        <HoloPanel className="p-6 text-xs space-y-2 text-slate-300">
          <h2 className="font-display text-sm font-bold uppercase text-white">
            Fitness Details
          </h2>
          <p>Experience: <strong className="text-white capitalize">{assessment?.experience_level ?? "Not set"}</strong></p>
          <p>Body Tendency: <strong className="text-white">{assessment?.body_tendency?.replace("_", " ") ?? "Not set"}</strong></p>
          <p>Diet: <strong className="text-white capitalize">{assessment?.diet_type?.replace("_", " ") ?? "Not set"}</strong></p>
        </HoloPanel>
      </div>

      <HoloPanel className="p-6">
        <h2 className="font-display text-sm font-bold uppercase text-white">
          Character History (Previous Paths Preserved)
        </h2>
        {(charHistory ?? []).length === 0 ? (
          <p className="mt-3 text-xs text-slate-400">No characters selected yet.</p>
        ) : (
          <ul className="mt-4 divide-y divide-white/5 text-xs">
            {(charHistory ?? []).map((row) => {
              const c = Array.isArray(row.characters) ? row.characters[0] : row.characters;
              return (
                <li key={row.id} className="flex justify-between py-2.5">
                  <span className="text-slate-200">
                    {c?.name ?? "Character"} ({c?.franchise ?? ""})
                  </span>
                  <span className={row.is_active ? "text-emerald-300 font-bold" : "text-slate-500"}>
                    {row.is_active ? "Active" : `Ended ${String(row.ended_at ?? "").slice(0, 10)}`}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </HoloPanel>
    </div>
  );
}

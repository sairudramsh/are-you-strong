import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Flame,
  LogOut,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Swords,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { signOutAction } from "@/app/auth/actions";
import { getCharacterBySlug } from "@/lib/characters";
import { calculateLevelProgress } from "@/lib/game-rules";
import { HoloPanel } from "@/components/HoloPanel";
import { CharacterArtwork } from "@/components/character-selection/CharacterArtwork";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Player Dashboard",
  description: "Your authenticated ARE YOU STRONG? (AYS) player hub.",
};

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/dashboard");
  }

  await supabase.rpc("ensure_user_profile", {
    p_username:
      typeof user.user_metadata?.username === "string"
        ? user.user_metadata.username
        : null,
  });

  const [
    { data: profile },
    { data: streakRow },
    { data: xpRows },
    { data: activeCharRow },
    { data: assessment },
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select("username, display_name, onboarding_completed, awakening_completed")
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("user_streaks")
      .select("current_streak, longest_streak")
      .eq("user_id", user.id)
      .maybeSingle(),
    supabase.from("xp_transactions").select("amount").eq("user_id", user.id),
    supabase
      .from("user_characters")
      .select("selected_at, characters(slug, name, franchise, accent_hex)")
      .eq("user_id", user.id)
      .eq("is_active", true)
      .maybeSingle(),
    supabase
      .from("fitness_assessments")
      .select("medical_clearance_required, medical_clearance_confirmed, primary_goal, experience_level")
      .eq("user_id", user.id)
      .eq("is_current", true)
      .maybeSingle(),
  ]);

  const totalXp = (xpRows ?? []).reduce(
    (sum, row) => sum + (typeof row.amount === "number" ? row.amount : 0),
    0,
  );
  const levelInfo = calculateLevelProgress(totalXp);

  const joinedCharacter = Array.isArray(activeCharRow?.characters)
    ? activeCharRow.characters[0]
    : activeCharRow?.characters;
  const activeCharacter = joinedCharacter?.slug
    ? getCharacterBySlug(joinedCharacter.slug)
    : undefined;

  const displayName =
    profile?.display_name ??
    profile?.username ??
    user.email?.split("@")[0] ??
    "Player";

  const hasCharacter = Boolean(activeCharacter);
  const onboardingDone = Boolean(profile?.onboarding_completed);
  const awakeningDone = Boolean(profile?.awakening_completed);
  const needsMedicalClearance =
    Boolean(assessment?.medical_clearance_required) &&
    !Boolean(assessment?.medical_clearance_confirmed);

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <p className="inline-flex items-center gap-1.5 font-hud text-xs font-bold uppercase tracking-[0.26em] text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Authenticated Session Active
          </p>
          <h1 className="holo-glow-text mt-2 font-display text-2xl font-extrabold uppercase tracking-[0.06em] text-white sm:text-4xl">
            Welcome, {displayName}
          </h1>
          <p className="mt-1 font-mono text-xs text-slate-400">
            {user.email}
            {profile?.username ? ` · @${profile.username}` : ""}
          </p>
        </div>

        <form action={signOutAction}>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/5 px-5 py-2.5 font-hud text-xs font-bold uppercase tracking-[0.18em] text-slate-200 transition hover:border-rose-400/60 hover:bg-rose-500/10 hover:text-rose-200"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            Sign Out
          </button>
        </form>
      </div>

      {/* Medical clearance notice if triggered during safety screening */}
      {needsMedicalClearance && (
        <div className="flex flex-wrap items-center justify-between gap-4 border border-amber-400/45 bg-amber-500/10 px-5 py-4 text-xs text-amber-100">
          <div className="flex items-start gap-3">
            <ShieldAlert
              className="mt-0.5 h-5 w-5 shrink-0 text-amber-300"
              aria-hidden="true"
            />
            <div>
              <p className="font-hud font-bold uppercase tracking-[0.18em] text-amber-200">
                Gentle Activity Mode Active
              </p>
              <p className="mt-1 leading-relaxed">
                Your health screening flagged an item requiring medical clearance
                advice. Plans stay restricted to gentle activity until you
                confirm clearance with a doctor.
              </p>
            </div>
          </div>
          <Link
            href="/onboarding?edit=1"
            className="rounded-full border border-amber-300/60 px-4 py-2 font-hud text-[11px] font-bold uppercase tracking-[0.16em] text-amber-100 hover:bg-amber-400/15"
          >
            Update Screening
          </Link>
        </div>
      )}

      {/* Phase 3 Journey Checklist */}
      {(!hasCharacter || !onboardingDone || !awakeningDone) && (
        <HoloPanel className="p-6">
          <p className="font-hud text-xs font-bold uppercase tracking-[0.24em] text-purple-300">
            Complete Your Awakening Path
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <Link
              href="/characters"
              className="flex items-center gap-3 border border-white/10 bg-[#040814]/80 p-4 transition hover:border-purple-400/55"
            >
              {hasCharacter ? (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-300" />
              ) : (
                <Circle className="h-5 w-5 shrink-0 text-slate-500" />
              )}
              <div>
                <p className="font-hud text-xs font-bold uppercase tracking-[0.16em] text-white">
                  1. Character Path
                </p>
                <p className="text-xs text-slate-400">
                  {hasCharacter ? activeCharacter?.name : "Choose now"}
                </p>
              </div>
            </Link>

            <Link
              href="/awakening"
              className="flex items-center gap-3 border border-white/10 bg-[#040814]/80 p-4 transition hover:border-purple-400/55"
            >
              {awakeningDone ? (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-300" />
              ) : (
                <Circle className="h-5 w-5 shrink-0 text-slate-500" />
              )}
              <div>
                <p className="font-hud text-xs font-bold uppercase tracking-[0.16em] text-white">
                  2. Awakening Quest
                </p>
                <p className="text-xs text-slate-400">
                  {awakeningDone ? "Accepted" : "Enter sequence"}
                </p>
              </div>
            </Link>

            <Link
              href="/onboarding"
              className="flex items-center gap-3 border border-white/10 bg-[#040814]/80 p-4 transition hover:border-sky-400/55"
            >
              {onboardingDone ? (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-300" />
              ) : (
                <Circle className="h-5 w-5 shrink-0 text-slate-500" />
              )}
              <div>
                <p className="font-hud text-xs font-bold uppercase tracking-[0.16em] text-white">
                  3. Onboarding
                </p>
                <p className="text-xs text-slate-400">
                  {onboardingDone ? "Completed" : "Resume wizard"}
                </p>
              </div>
            </Link>
          </div>
        </HoloPanel>
      )}

      {/* Real XP / Rank / Streak Row */}
      <div className="grid gap-5 md:grid-cols-3">
        <HoloPanel className="p-6 md:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-hud text-xs font-bold uppercase tracking-[0.2em] text-sky-300">
                Verified Progression (Read-Only)
              </p>
              <p className="mt-1 font-display text-2xl font-extrabold text-white">
                Level {levelInfo.level} · {levelInfo.rank.title}
              </p>
            </div>
            <span
              className={cn(
                "border px-3.5 py-1.5 font-display text-sm font-bold",
                levelInfo.rank.accentClass,
              )}
            >
              Rank {levelInfo.rank.code}
            </span>
          </div>

          <div className="mt-5">
            <div className="flex justify-between font-hud text-xs font-semibold uppercase tracking-[0.16em] text-slate-300">
              <span>{levelInfo.xpIntoLevel} XP in level</span>
              <span>{levelInfo.xpForNextLevel} XP to next</span>
            </div>
            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full border border-sky-400/25 bg-[#040914]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-400 via-blue-500 to-purple-500"
                style={{ width: `${levelInfo.progressPercent}%` }}
              />
            </div>
            <p className="mt-2 font-mono text-[11px] text-slate-400">
              Total XP ledger sum: {totalXp} XP (server-written only).
            </p>
          </div>
        </HoloPanel>

        <HoloPanel className="flex flex-col justify-between p-6">
          <div>
            <p className="font-hud text-xs font-bold uppercase tracking-[0.2em] text-amber-300">
              Active Streak
            </p>
            <p className="mt-3 flex items-center gap-2 font-display text-4xl font-extrabold text-white">
              <Flame className="h-8 w-8 text-amber-300" aria-hidden="true" />
              {streakRow?.current_streak ?? 0}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Longest streak: {streakRow?.longest_streak ?? 0} days
            </p>
          </div>
          <p className="mt-4 text-[11px] text-slate-500">
            Rest days and illness reports never break your streak.
          </p>
        </HoloPanel>
      </div>

      {/* Active Character Card */}
      <HoloPanel className="p-6 sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-5">
            {activeCharacter ? (
              <>
                <div className="h-28 w-20 shrink-0">
                  <CharacterArtwork character={activeCharacter} brightened />
                </div>
                <div>
                  <p
                    className="font-hud text-xs font-bold uppercase tracking-[0.24em]"
                    style={{ color: activeCharacter.accentHex }}
                  >
                    Active Character Path
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-extrabold uppercase text-white">
                    {activeCharacter.name}
                  </h2>
                  <p className="text-sm text-slate-300">
                    {activeCharacter.franchise} ·{" "}
                    {activeCharacter.programmeIdentity}
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-emerald-300">
                    Persisted in Supabase
                    {assessment?.experience_level
                      ? ` · ${assessment.experience_level} · ${String(assessment.primary_goal ?? "").replace("_", " ")}`
                      : ""}
                  </p>
                </div>
              </>
            ) : (
              <div>
                <p className="flex items-center gap-2 font-hud text-xs font-bold uppercase tracking-[0.24em] text-purple-300">
                  <Swords className="h-4 w-4" aria-hidden="true" />
                  No Character Chosen Yet
                </p>
                <h2 className="mt-1 font-display text-xl font-bold uppercase text-white">
                  Choose Your Training Path
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  Select one of the six characters to link to your account.
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/dashboard/quests"
              className="inline-flex shrink-0 items-center gap-2 rounded-full border border-amber-400/60 bg-amber-500/15 px-5 py-2.5 font-hud text-xs font-bold uppercase tracking-[0.18em] text-amber-100 transition hover:bg-amber-500/25"
            >
              Daily Quest
            </Link>
            <Link
              href="/dashboard/workouts"
              className="inline-flex shrink-0 items-center gap-2 rounded-full border border-emerald-400/60 bg-emerald-500/15 px-5 py-2.5 font-hud text-xs font-bold uppercase tracking-[0.18em] text-emerald-100 transition hover:bg-emerald-500/25"
            >
              Start Workout
            </Link>
            <Link
              href="/dashboard/nutrition"
              className="inline-flex shrink-0 items-center gap-2 rounded-full border border-cyan-400/60 bg-cyan-500/15 px-5 py-2.5 font-hud text-xs font-bold uppercase tracking-[0.18em] text-cyan-100 transition hover:bg-cyan-500/25"
            >
              View Meal Plan
            </Link>
            <Link
              href="/dashboard/health"
              className="inline-flex shrink-0 items-center gap-2 rounded-full border border-rose-400/60 bg-rose-500/15 px-5 py-2.5 font-hud text-xs font-bold uppercase tracking-[0.18em] text-rose-100 transition hover:bg-rose-500/25"
            >
              Health &amp; Recovery
            </Link>
            <Link
              href="/onboarding?edit=1"
              className="inline-flex shrink-0 items-center gap-2 rounded-full border border-sky-400/50 bg-sky-500/10 px-5 py-2.5 font-hud text-xs font-bold uppercase tracking-[0.18em] text-sky-200 transition hover:border-sky-300"
            >
              Edit Profile
            </Link>
            <Link
              href="/characters"
              className="inline-flex shrink-0 items-center gap-2 rounded-full border border-purple-400/70 bg-gradient-to-r from-violet-600/45 to-purple-600/45 px-5 py-2.5 font-hud text-xs font-bold uppercase tracking-[0.18em] text-white transition hover:brightness-115"
            >
              {activeCharacter ? "Change Character" : "Select Character"}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </HoloPanel>

      {/* Quick Navigation Hub */}
      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { href: "/dashboard/quests", label: "Daily Quest" },
          { href: "/dashboard/workouts", label: "Workouts" },
          { href: "/dashboard/nutrition", label: "Nutrition" },
          { href: "/dashboard/progress", label: "Progress" },
          { href: "/dashboard/history", label: "History" },
          { href: "/dashboard/achievements", label: "Achievements" },
          { href: "/dashboard/profile", label: "Profile" },
          { href: "/dashboard/settings", label: "Settings" },
          { href: "/admin", label: "Admin Inspector" },
        ].map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="border border-white/12 bg-[#060b18]/80 px-4 py-3 text-center font-hud text-xs font-bold uppercase tracking-[0.16em] text-slate-200 transition hover:border-purple-400/65 hover:text-white"
          >
            {item.label}
          </Link>
        ))}
      </div>

      <div className="flex items-start gap-3 border border-sky-400/20 bg-sky-500/5 px-5 py-4 text-xs leading-relaxed text-slate-300">
        <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-sky-300" aria-hidden="true" />
        <p>
          <strong className="text-sky-200">Phase 7 Active:</strong> Real-data
          charts, private progress photos, history, achievements, profile,
          CSV/JSON export, settings, account deletion, and server-protected{" "}
          <strong>/admin</strong> character exercise severity &amp; last-day
          inspector are live.
        </p>
      </div>
    </div>
  );
}

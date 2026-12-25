import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  HeartPulse,
  Lock,
  ShieldCheck,
  Utensils,
} from "lucide-react";
import { HoloPanel } from "@/components/HoloPanel";
import { RANK_TIERS } from "@/lib/game-rules";

export const metadata: Metadata = {
  title: "About & Safety",
  description:
    "The mission, safety standards, progression math, and transparent development roadmap behind ARE YOU STRONG? (AYS).",
};

const SAFETY_PILLARS = [
  {
    title: "Never Punish With Harm",
    body: "AYS never assigns extra punishment exercise, food restriction, or sleep deprivation for missed quests.",
    icon: ShieldCheck,
  },
  {
    title: "Screening & Limitations First",
    body: "Users must be 18+. Positive health screening answers trigger medical clearance guidance and restrict plans to gentle activity until cleared. Contraindicated exercises are filtered out automatically.",
    icon: HeartPulse,
  },
  {
    title: "Realistic, Safe Nutrition",
    body: "Deficits stay capped around 15% and surpluses around 10%, with no deficit below BMI 18.5. Pregnancy or eating disorder disclosures halt automated calorie plans and refer to a professional.",
    icon: Utensils,
  },
  {
    title: "Strict Data Isolation",
    body: "Supabase Row Level Security (RLS) will isolate every user's rows on the server. XP, streaks, ranks, penalties, and roles are write-protected from client tampering.",
    icon: Lock,
  },
] as const;

const BUILD_PHASES = [
  { phase: "Phase 1", title: "Foundation, design system, landing, characters, legal", status: "done" },
  { phase: "Phase 2", title: "Supabase migrations, RLS, auth flows & route protection", status: "pending" },
  { phase: "Phase 3", title: "Character selection, onboarding wizard & awakening", status: "pending" },
  { phase: "Phase 4", title: "Deterministic workout engine & exercise library", status: "pending" },
  { phase: "Phase 5", title: "Daily quests, deadlines, XP, ranks & streaks", status: "pending" },
  { phase: "Phase 6", title: "Budget-aware nutrition engine & meal logs", status: "pending" },
  { phase: "Phase 7", title: "Dashboard, real-data charts, photos, export & deletion", status: "pending" },
  { phase: "Phase 8", title: "Role-protected admin console & aggregate analytics", status: "pending" },
  { phase: "Phase 9", title: "E2E testing, accessibility audit & production launch", status: "pending" },
] as const;

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-14 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <header>
        <p className="font-hud text-xs font-bold uppercase tracking-[0.28em] text-sky-300">
          Mission &amp; Safety Code
        </p>
        <h1 className="holo-glow-text mt-2 font-display text-3xl font-extrabold uppercase tracking-[0.06em] text-[#eef6ff] sm:text-5xl">
          About ARE YOU STRONG?
        </h1>
        <p className="mt-5 max-w-3xl text-base leading-relaxed text-slate-300 sm:text-lg">
          &ldquo;You are not here to watch someone else become stronger. You are
          here to become stronger yourself.&rdquo;
        </p>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-400">
          AYS pairs anime-RPG motivation with honest, deterministic training and
          nutrition rules. It avoids reckless fictional routines, fabricated
          scores, and dark-pattern streaks — rewarding sustainable consistency
          instead.
        </p>
      </header>

      <section aria-labelledby="safety-heading">
        <h2
          id="safety-heading"
          className="font-display text-xl font-bold uppercase tracking-[0.08em] text-[#eef6ff] sm:text-2xl"
        >
          Non-Negotiable Safety Commitments
        </h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          {SAFETY_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <HoloPanel key={pillar.title} className="p-6">
                <Icon className="h-6 w-6 text-sky-300" aria-hidden="true" />
                <h3 className="mt-4 font-display text-sm font-bold uppercase tracking-[0.08em] text-[#eef6ff]">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  {pillar.body}
                </p>
              </HoloPanel>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="ranks-heading">
        <h2
          id="ranks-heading"
          className="font-display text-xl font-bold uppercase tracking-[0.08em] text-[#eef6ff] sm:text-2xl"
        >
          Rank Progression Brackets
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          Ranks represent game progress inside AYS — they are not fitness
          certifications. Advancing from level n to n+1 requires{" "}
          <span className="font-mono text-sky-200">200 + 50 × (n − 1)</span> XP.
        </p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {RANK_TIERS.map((tier) => (
            <div
              key={tier.code}
              className="flex items-center justify-between border border-sky-400/18 bg-[#070d1b]/80 px-4 py-3.5"
            >
              <div>
                <p className="font-display text-base font-bold text-[#eef6ff]">
                  Rank {tier.code}
                </p>
                <p className="font-hud text-xs uppercase tracking-[0.18em] text-slate-400">
                  {tier.title}
                </p>
              </div>
              <span className="font-mono text-xs text-sky-300">
                Lv {tier.minLevel}
                {tier.maxLevel === null ? "+" : `–${tier.maxLevel}`}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="roadmap-heading">
        <h2
          id="roadmap-heading"
          className="font-display text-xl font-bold uppercase tracking-[0.08em] text-[#eef6ff] sm:text-2xl"
        >
          Build Roadmap (Honest Status)
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          AYS is built phase by phase with full verification before moving
          forward.
        </p>
        <div className="mt-5 space-y-2.5">
          {BUILD_PHASES.map((item) => (
            <div
              key={item.phase}
              className="flex items-center gap-3 border border-sky-400/15 bg-[#070d1b]/75 px-4 py-3"
            >
              {item.status === "done" ? (
                <CheckCircle2
                  className="h-4 w-4 shrink-0 text-emerald-300"
                  aria-hidden="true"
                />
              ) : (
                <Circle
                  className="h-4 w-4 shrink-0 text-slate-600"
                  aria-hidden="true"
                />
              )}
              <span className="w-20 shrink-0 font-hud text-xs font-bold uppercase tracking-[0.16em] text-sky-300">
                {item.phase}
              </span>
              <span className="text-sm text-slate-200">{item.title}</span>
              <span className="ml-auto hidden font-hud text-[10px] font-bold uppercase tracking-[0.18em] sm:inline">
                {item.status === "done" ? (
                  <span className="text-emerald-300">Complete</span>
                ) : (
                  <span className="text-slate-500">Upcoming</span>
                )}
              </span>
            </div>
          ))}
        </div>
      </section>

      <div className="flex flex-wrap gap-4 border-t border-sky-400/15 pt-8">
        <Link
          href="/characters"
          className="inline-flex items-center gap-2 border border-sky-400/70 bg-gradient-to-r from-sky-500/25 to-purple-600/30 px-6 py-3 font-hud text-xs font-bold uppercase tracking-[0.2em] text-[#eef6ff]"
        >
          Explore Characters
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <Link
          href="/privacy"
          className="border border-sky-400/25 px-6 py-3 font-hud text-xs font-semibold uppercase tracking-[0.2em] text-slate-200 transition hover:border-sky-400/60"
        >
          Privacy Policy
        </Link>
        <Link
          href="/terms"
          className="border border-sky-400/25 px-6 py-3 font-hud text-xs font-semibold uppercase tracking-[0.2em] text-slate-200 transition hover:border-sky-400/60"
        >
          Terms of Service
        </Link>
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Activity,
  ArrowRight,
  Award,
  Brain,
  CheckCircle2,
  Clock,
  Dumbbell,
  Flame,
  HeartPulse,
  LineChart,
  Lock,
  Salad,
  ShieldCheck,
  Sparkles,
  Swords,
  Target,
  UserCheck,
} from "lucide-react";
import { CHARACTERS, DIFFICULTY_STYLES } from "@/lib/characters";
import { calculateLevelProgress, DEFAULT_XP_CONFIG } from "@/lib/game-rules";
import { CharacterEmblem } from "./CharacterEmblem";
import { HeroSilhouette } from "./HeroSilhouette";
import { HoloPanel } from "./HoloPanel";
import { ParticleField } from "./ParticleField";
import { cn } from "@/lib/utils";

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Choose",
    description:
      "Select one training archetype inspired by iconic anime disciplines — switch anytime without losing your history.",
    icon: Swords,
  },
  {
    step: "02",
    title: "Awaken",
    description:
      "Complete an 18+ safety-screened assessment and accept your skippable, character-specific Awakening Quest.",
    icon: Sparkles,
  },
  {
    step: "03",
    title: "Receive Programme",
    description:
      "Our deterministic engine builds your workout and budget-aware meal plan around your gear, injuries, and time.",
    icon: Target,
  },
  {
    step: "04",
    title: "Complete Quests",
    description:
      "Log daily sets, reps, difficulty, and pain flags before your timezone deadline (+ 2h grace window).",
    icon: CheckCircle2,
  },
  {
    step: "05",
    title: "Evolve",
    description:
      "Earn verified server-side XP, level up from Rank E to S, preserve rest-day streaks, and track real progress.",
    icon: Flame,
  },
] as const;

const SYSTEM_FEATURES = [
  {
    title: "Rule-Based Workout Engine",
    body: "Zero paid AI hallucinations. Deterministic templates filter contraindicated exercises, substitute by movement pattern, and fit your exact daily minutes.",
    icon: Dumbbell,
    accent: "text-sky-300",
  },
  {
    title: "Daily Quests & Deadlines",
    body: "Timezone-aware 23:59 deadlines with a 2-hour grace window, idempotent server XP awards, and zero penalties for rest days or logged illness.",
    icon: Clock,
    accent: "text-purple-300",
  },
  {
    title: "Ranks, Levels & Streaks",
    body: `Advance using the transparent formula 200 + 50 × (n − 1) XP per level. Workout +${DEFAULT_XP_CONFIG.workoutCompleted} XP, full quest bonus +${DEFAULT_XP_CONFIG.allQuestItemsCompleted} XP, weekly target +${DEFAULT_XP_CONFIG.weeklyTarget} XP.`,
    icon: Award,
    accent: "text-amber-300",
  },
  {
    title: "Affordable Nutrition Engine",
    body: "Built around Indian Food Composition estimates (INR budgets), strict allergy/diet filters, hostel/mess alternatives, and safe calorie guardrails.",
    icon: Salad,
    accent: "text-emerald-300",
  },
  {
    title: "Safety Screening First",
    body: "18+ check, medical clearance advice, consent before storing health data, and pain flags that immediately pause progression instead of pushing harder.",
    icon: HeartPulse,
    accent: "text-rose-300",
  },
  {
    title: "Real-Data Progress & Privacy",
    body: "Charts show measured logs only — never fabricated scores. Export CSV/JSON anytime, store optional photos privately, or delete your account completely.",
    icon: LineChart,
    accent: "text-cyan-300",
  },
] as const;

const DEMO_STATUS = calculateLevelProgress(2450);

export function LandingContent() {
  return (
    <div className="relative overflow-hidden">
      {/* HERO */}
      <section className="relative border-b border-sky-400/15 pb-16 pt-12 sm:pb-24 sm:pt-16 lg:pb-28 lg:pt-20">
        <ParticleField />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
            className="lg:col-span-7"
          >
            <div className="inline-flex items-center gap-2 border border-sky-400/35 bg-sky-500/10 px-3 py-1 font-hud text-[11px] font-bold uppercase tracking-[0.26em] text-sky-300">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-sky-300" />
              System Online · Prove Yourself
            </div>

            <h1 className="holo-glow-text mt-6 font-display text-4xl font-extrabold uppercase leading-[1.08] tracking-[0.06em] text-[#eef6ff] sm:text-5xl lg:text-6xl">
              ARE YOU{" "}
              <span className="bg-gradient-to-r from-sky-300 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                STRONG?
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Your journey begins with a single decision. Choose your character.
              Accept your missions. Transform yourself.
            </p>

            <p className="mt-3 max-w-xl border-l-2 border-purple-400/60 pl-4 text-sm italic text-slate-400">
              &ldquo;You are not here to watch someone else become stronger. You
              are here to become stronger yourself.&rdquo;
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                href="/register"
                className="group inline-flex items-center gap-2.5 border border-sky-400/80 bg-gradient-to-r from-sky-500/30 via-blue-600/30 to-purple-600/35 px-7 py-3.5 font-hud text-sm font-bold uppercase tracking-[0.22em] text-[#eef6ff] shadow-[0_0_30px_-8px_rgba(56,189,248,0.9)] transition hover:from-sky-500/45 hover:to-purple-600/50"
              >
                Start Your Journey
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
              <Link
                href="/characters"
                className="inline-flex items-center gap-2 border border-sky-400/30 bg-[#081022]/85 px-7 py-3.5 font-hud text-sm font-semibold uppercase tracking-[0.22em] text-sky-200 transition hover:border-sky-400/65 hover:bg-sky-500/10"
              >
                Explore Characters
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 font-hud text-xs uppercase tracking-[0.18em] text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
                Safety-Screened (18+)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Brain className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
                Deterministic Engine
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5 text-purple-300" aria-hidden="true" />
                Row-Level Privacy
              </span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, ease: "easeOut", delay: 0.08 }}
            className="lg:col-span-5"
          >
            <HeroSilhouette />
          </motion.div>
        </div>
      </section>

      {/* DEMO SYSTEM WINDOW PREVIEW */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <HoloPanel className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sky-400/15 pb-4">
            <div className="flex items-center gap-3">
              <Activity className="h-5 w-5 text-sky-300" aria-hidden="true" />
              <div>
                <h2 className="font-display text-sm font-bold uppercase tracking-[0.16em] text-[#eef6ff] sm:text-base">
                  System Status Window
                </h2>
                <p className="font-hud text-xs uppercase tracking-[0.18em] text-slate-400">
                  Interface preview using real XP & rank math
                </p>
              </div>
            </div>
            <span className="border border-amber-400/40 bg-amber-500/10 px-2.5 py-1 font-hud text-[11px] font-bold uppercase tracking-[0.18em] text-amber-200">
              Demo Preview Data
            </span>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-hud text-xs uppercase tracking-[0.2em] text-slate-400">
                    Example Player Path
                  </p>
                  <p className="mt-0.5 font-display text-lg font-bold text-[#eef6ff]">
                    SHADOW_HUNTER
                  </p>
                </div>
                <span
                  className={cn(
                    "border px-3 py-1 font-display text-sm font-bold",
                    DEMO_STATUS.rank.accentClass,
                  )}
                >
                  RANK {DEMO_STATUS.rank.code}
                </span>
              </div>

              <div>
                <div className="flex items-center justify-between font-hud text-xs uppercase tracking-[0.16em]">
                  <span className="text-sky-300">
                    Level {DEMO_STATUS.level} · {DEMO_STATUS.rank.title}
                  </span>
                  <span className="text-slate-300">
                    {DEMO_STATUS.xpIntoLevel} / {DEMO_STATUS.xpForNextLevel} XP
                  </span>
                </div>
                <div className="mt-2 h-2.5 w-full overflow-hidden border border-sky-400/25 bg-[#040914]">
                  <div
                    className="h-full bg-gradient-to-r from-sky-400 via-blue-500 to-purple-500 shadow-[0_0_16px_rgba(56,189,248,0.75)]"
                    style={{ width: `${DEMO_STATUS.progressPercent}%` }}
                  />
                </div>
                <p className="mt-1.5 font-mono text-[11px] text-slate-500">
                  Total cumulative XP: {DEMO_STATUS.totalXp.toLocaleString()} (computed by pure engine rule)
                </p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3 lg:col-span-7">
              <div className="border border-sky-400/20 bg-[#050a16]/80 p-4">
                <p className="font-hud text-[11px] font-bold uppercase tracking-[0.18em] text-sky-300">
                  Daily Quest
                </p>
                <p className="mt-2 font-display text-sm font-bold text-[#eef6ff]">
                  DAY 01
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Full Body A + Core · Deadline 23:59 (+2h grace)
                </p>
                <p className="mt-3 font-hud text-xs font-semibold text-emerald-300">
                  +{DEFAULT_XP_CONFIG.workoutCompleted} XP base
                </p>
              </div>
              <div className="border border-purple-400/20 bg-[#050a16]/80 p-4">
                <p className="font-hud text-[11px] font-bold uppercase tracking-[0.18em] text-purple-300">
                  Bonus Completion
                </p>
                <p className="mt-2 font-display text-sm font-bold text-[#eef6ff]">
                  100% CLEAR
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Every quest item checked & session report logged
                </p>
                <p className="mt-3 font-hud text-xs font-semibold text-purple-300">
                  +{DEFAULT_XP_CONFIG.allQuestItemsCompleted} XP bonus
                </p>
              </div>
              <div className="border border-amber-400/20 bg-[#050a16]/80 p-4">
                <p className="font-hud text-[11px] font-bold uppercase tracking-[0.18em] text-amber-300">
                  Safety Rule
                </p>
                <p className="mt-2 font-display text-sm font-bold text-[#eef6ff]">
                  REST PROTECTED
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Rest days and logged illness never break streaks or penalise XP
                </p>
                <p className="mt-3 font-hud text-xs font-semibold text-amber-200">
                  No punishment cardio
                </p>
              </div>
            </div>
          </div>
        </HoloPanel>
      </section>

      {/* HOW IT WORKS */}
      <section
        id="how-it-works"
        className="mx-auto max-w-7xl scroll-mt-20 px-4 py-16 sm:px-6 lg:px-8"
      >
        <div className="max-w-2xl">
          <p className="font-hud text-xs font-bold uppercase tracking-[0.28em] text-sky-300">
            Progression Protocol
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold uppercase tracking-[0.06em] text-[#eef6ff] sm:text-4xl">
            How It Works
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-base">
            From your first decision to your next evolution — five clear steps,
            backed by real training structure and server-verified rules.
          </p>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-5">
          {HOW_IT_WORKS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="group relative border border-sky-400/18 bg-[#070d1b]/80 p-5 transition hover:border-sky-400/50"
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-xs font-bold tracking-[0.2em] text-purple-300">
                    {item.step}
                  </span>
                  <Icon
                    className="h-4 w-4 text-sky-300 transition-transform group-hover:scale-110"
                    aria-hidden="true"
                  />
                </div>
                <h3 className="mt-4 font-display text-sm font-bold uppercase tracking-[0.08em] text-[#eef6ff]">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-400">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* CHARACTER SHOWCASE */}
      <section className="border-y border-sky-400/15 bg-[#050a16]/60 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="font-hud text-xs font-bold uppercase tracking-[0.28em] text-purple-300">
                Six Distinct Paths
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold uppercase tracking-[0.06em] text-[#eef6ff] sm:text-4xl">
                Choose Your Archetype
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-base">
                Every character uses a unique weekly split and exercise
                selection. Character difficulty never overrides your actual
                experience level.
              </p>
            </div>
            <Link
              href="/characters"
              className="inline-flex items-center gap-2 border border-sky-400/35 px-4 py-2 font-hud text-xs font-bold uppercase tracking-[0.18em] text-sky-200 transition hover:border-sky-400/75 hover:bg-sky-500/10"
            >
              Open Full Codex
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {CHARACTERS.map((character) => (
              <Link
                key={character.slug}
                href="/characters"
                className="group holo-panel flex h-full flex-col p-6 transition hover:-translate-y-0.5 hover:border-sky-400/55"
              >
                <div className="flex items-start justify-between gap-3">
                  <CharacterEmblem
                    slug={character.slug}
                    accentHex={character.accentHex}
                  />
                  <span
                    className={cn(
                      "border px-2.5 py-0.5 font-hud text-[10px] font-bold uppercase tracking-[0.16em]",
                      DIFFICULTY_STYLES[character.difficulty],
                    )}
                  >
                    {character.difficulty}
                  </span>
                </div>

                <p className="mt-4 font-hud text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-400">
                  {character.franchise}
                </p>
                <h3 className="mt-1 font-display text-lg font-bold uppercase tracking-[0.06em] text-[#eef6ff] group-hover:text-sky-200">
                  {character.name}
                </h3>
                <p className="mt-1 font-hud text-xs font-semibold uppercase tracking-[0.14em] text-sky-300/90">
                  {character.programmeIdentity}
                </p>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-400">
                  {character.emphasisSummary}.
                </p>

                <div className="mt-5 flex items-center justify-between border-t border-slate-800/80 pt-3 font-hud text-xs font-semibold uppercase tracking-[0.18em] text-slate-300 group-hover:text-sky-300">
                  <span>Inspect Split</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-hud text-xs font-bold uppercase tracking-[0.28em] text-sky-300">
            System Architecture
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold uppercase tracking-[0.06em] text-[#eef6ff] sm:text-4xl">
            Built For Real Training
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-base">
            Game-system motivation without gimmicks, fake scores, or unsafe
            routines.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SYSTEM_FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="border border-sky-400/18 bg-[#070d1b]/80 p-6 transition hover:border-sky-400/45"
              >
                <Icon className={cn("h-6 w-6", feature.accent)} aria-hidden="true" />
                <h3 className="mt-4 font-display text-sm font-bold uppercase tracking-[0.08em] text-[#eef6ff]">
                  {feature.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
                  {feature.body}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-8 pt-6 sm:px-6 lg:px-8">
        <HoloPanel className="overflow-hidden px-6 py-14 text-center sm:px-12 sm:py-16">
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_70%_at_50%_50%,rgba(56,189,248,0.12),transparent_70%)]"
            aria-hidden="true"
          />
          <div className="relative mx-auto max-w-2xl">
            <UserCheck className="mx-auto h-8 w-8 text-sky-300" aria-hidden="true" />
            <p className="mt-4 font-hud text-xs font-bold uppercase tracking-[0.28em] text-purple-300">
              Your Body. Your Arc. Your Evolution.
            </p>
            <h2 className="holo-glow-text mt-3 font-display text-3xl font-extrabold uppercase tracking-[0.06em] text-[#eef6ff] sm:text-4xl">
              Your Story Is Waiting. Start Now.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
              Explore the six training archetypes now. Account registration,
              Supabase authentication, and saved progression unlock in Phase 2.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 border border-sky-400/80 bg-gradient-to-r from-sky-500/35 to-purple-600/40 px-7 py-3.5 font-hud text-sm font-bold uppercase tracking-[0.22em] text-[#eef6ff] shadow-[0_0_28px_-8px_rgba(56,189,248,0.9)] transition hover:from-sky-500/50 hover:to-purple-600/55"
              >
                Start Your Journey
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/about"
                className="border border-sky-400/30 bg-[#081022]/85 px-7 py-3.5 font-hud text-sm font-semibold uppercase tracking-[0.22em] text-sky-200 transition hover:border-sky-400/65"
              >
                Read Our Safety Code
              </Link>
            </div>
          </div>
        </HoloPanel>
      </section>
    </div>
  );
}

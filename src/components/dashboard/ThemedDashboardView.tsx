"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Activity,
  Award,
  BarChart3,
  Bell,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Circle,
  Clock,
  Cpu,
  Crosshair,
  Crown,
  Dumbbell,
  Flame,
  Flower2,
  Gem,
  Heart,
  HeartPulse,
  History,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  Salad,
  Settings,
  Shield,
  ShieldAlert,
  Snowflake,
  Sparkles,
  Swords,
  Target,
  Trophy,
  TrendingUp,
  User,
  X,
  Zap,
} from "lucide-react";
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { signOutAction } from "@/app/auth/actions";
import type { CharacterProfile } from "@/lib/characters";
import type { CharacterDashboardTheme } from "@/lib/themes/character-themes";
import { CharacterAtmosphere } from "./CharacterAtmosphere";
import { cn } from "@/lib/utils";

export interface DashboardWeeklyPoint {
  day: string;
  date: string;
  workouts: number;
  isToday: boolean;
  isRecovery: boolean;
}

export interface DashboardWeeklyScheduleDay {
  dayOfWeek: number;
  label: string;
  shortLabel: string;
  title: string;
  isRestDay: boolean;
  isToday: boolean;
  exerciseCount: number;
}

export interface DashboardAchievementItem {
  id: string;
  title: string;
  description: string;
  xpBonus: number;
  earnedAt: string | null;
}

export interface ThemedDashboardProps {
  theme: CharacterDashboardTheme;
  activeCharacter: CharacterProfile | null;
  availablePreviewThemes: readonly {
    slug: string;
    name: string;
    dashboardTitle: string;
    primaryHex: string;
  }[];
  isPreviewingOtherTheme: boolean;
  displayName: string;
  username: string | null;
  level: number;
  rankCode: string;
  rankTitle: string;
  totalXp: number;
  xpIntoLevel: number;
  xpForNextLevel: number;
  progressPercent: number;
  currentStreak: number;
  longestStreak: number;
  missionsCompleted: number;
  workoutsLogged7d: number;
  workoutMinutes7d: number;
  recoveryDays7d: number;
  onboardingDone: boolean;
  awakeningDone: boolean;
  hasCharacter: boolean;
  needsMedicalClearance: boolean;
  dailyQuest: {
    title: string;
    status: string;
    isRestDay: boolean;
    exerciseCount: number;
    completedCount: number;
    completionPercent: number;
    estimatedMinutes: number;
  };
  weeklyActivity: DashboardWeeklyPoint[];
  weeklyConsistencyPercent: number;
  weeklySchedule: DashboardWeeklyScheduleDay[];
  nutrition: {
    targetCalories: number;
    proteinG: number;
    carbsG: number;
    fatG: number;
    completedMeals: number;
    totalMeals: number;
    cuisineLabel: string;
  } | null;
  healthCheckIn: {
    checkedInToday: boolean;
    severity: string | null;
    summary: string;
    recoveryRecommended: boolean;
    cycleTrackingOptedIn: boolean;
  };
  achievements: DashboardAchievementItem[];
  isAdmin: boolean;
  evolution: {
    hunterRank: string;
    arcName: string;
    difficultyStatus: string;
    targetRpe: string;
    hasPendingUnlock: boolean;
    pendingArcName: string | null;
    nextTargetSummary: string;
    canSwitchCharacter: boolean;
  };
}

function ThemeMotifIcon({
  icon,
  className,
  style,
}: {
  icon: CharacterDashboardTheme["motifIcon"];
  className?: string;
  style?: React.CSSProperties;
}) {
  switch (icon) {
    case "crown":
      return <Crown className={className} style={style} aria-hidden="true" />;
    case "flame":
      return <Flame className={className} style={style} aria-hidden="true" />;
    case "crosshair":
      return <Crosshair className={className} style={style} aria-hidden="true" />;
    case "zap":
      return <Zap className={className} style={style} aria-hidden="true" />;
    case "swords":
      return <Swords className={className} style={style} aria-hidden="true" />;
    case "sparkles":
      return <Sparkles className={className} style={style} aria-hidden="true" />;
    case "shield":
      return <Shield className={className} style={style} aria-hidden="true" />;
    case "target":
      return <Target className={className} style={style} aria-hidden="true" />;
    case "flower":
      return <Flower2 className={className} style={style} aria-hidden="true" />;
    case "award":
      return <Award className={className} style={style} aria-hidden="true" />;
    case "cpu":
      return <Cpu className={className} style={style} aria-hidden="true" />;
    case "heart":
      return <Heart className={className} style={style} aria-hidden="true" />;
    case "gem":
      return <Gem className={className} style={style} aria-hidden="true" />;
    case "snowflake":
      return <Snowflake className={className} style={style} aria-hidden="true" />;
  }
}

function panelShapeClass(style: CharacterDashboardTheme["panelStyle"]): string {
  switch (style) {
    case "chamfered":
      return "theme-panel-chamfered";
    case "armor":
      return "theme-panel-armor";
    case "sharp":
    case "tactical":
      return "rounded-[4px]";
    case "frosted":
      return "rounded-2xl backdrop-blur-xl";
    case "rounded":
    default:
      return "rounded-xl";
  }
}

const SIDEBAR_NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/workouts", label: "Workout", icon: Dumbbell },
  { href: "/dashboard/evolution", label: "Evolution", icon: TrendingUp },
  { href: "/dashboard/quests", label: "Daily Quest", icon: Target },
  { href: "/dashboard/nutrition", label: "Nutrition", icon: Salad },
  { href: "/dashboard/progress", label: "Progress", icon: BarChart3 },
  { href: "/dashboard/health", label: "Health", icon: HeartPulse },
  { href: "/dashboard/history", label: "History", icon: History },
  { href: "/dashboard/achievements", label: "Badges", icon: Trophy },
  { href: "/dashboard/profile", label: "Profile", icon: User },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
] as const;

export function ThemedDashboardView(props: ThemedDashboardProps) {
  const { theme } = props;
  const [imgFailed, setImgFailed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [themeDrawerOpen, setThemeDrawerOpen] = useState(false);

  const shape = panelShapeClass(theme.panelStyle);
  const cardBaseStyle: React.CSSProperties = {
    backgroundColor: theme.panelBg,
    borderColor: `rgba(${theme.primaryRgb}, 0.36)`,
    boxShadow: `inset 0 1px 0 rgba(${theme.secondaryRgb}, 0.14), 0 18px 42px -26px rgba(${theme.primaryRgb}, 0.52)`,
  };

  const attributeEntries = [
    { label: "Strength", value: theme.focusAttributes.strength },
    { label: "Endurance", value: theme.focusAttributes.endurance },
    { label: "Agility", value: theme.focusAttributes.agility },
    { label: "Discipline", value: theme.focusAttributes.discipline },
    { label: "Recovery", value: theme.focusAttributes.recovery },
  ];

  const unlockedCount = props.achievements.filter((a) => Boolean(a.earnedAt)).length;

  return (
    <div
      className="relative min-h-[calc(100vh-76px)] overflow-x-clip pb-20 text-slate-100 lg:pb-10"
      style={{ background: theme.backdropCss }}
    >
      {/* Unique 14-Character Atmosphere & Particle Layer */}
      <CharacterAtmosphere theme={theme} />

      <div className="relative z-10 mx-auto flex max-w-[1460px] gap-5 px-3 py-5 sm:px-5 lg:px-6 lg:py-6">
        {/* =======================================================
            LEFT SIDEBAR (Desktop lg+)
            ======================================================= */}
        <aside
          className={cn(
            "sticky top-[92px] hidden h-[calc(100vh-116px)] w-56 shrink-0 flex-col justify-between border p-4 backdrop-blur-md lg:flex",
            shape,
          )}
          style={cardBaseStyle}
          aria-label="Dashboard navigation"
        >
          <div className="space-y-4 overflow-y-auto pr-1">
            <div className="flex items-center gap-2.5 border-b border-white/10 pb-3.5">
              <div
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border"
                style={{
                  borderColor: `rgba(${theme.primaryRgb}, 0.65)`,
                  background: `rgba(${theme.primaryRgb}, 0.16)`,
                }}
              >
                <ThemeMotifIcon
                  icon={theme.motifIcon}
                  className="h-5 w-5"
                  style={{ color: theme.primaryHex }}
                />
              </div>
              <div className="min-w-0">
                <p className="truncate font-display text-xs font-extrabold uppercase tracking-[0.14em] text-white">
                  {theme.dashboardTitle}
                </p>
                <p
                  className="truncate font-hud text-[10px] font-bold uppercase tracking-[0.16em]"
                  style={{ color: theme.primaryHex }}
                >
                  Lv. {props.level} · {props.evolution.hunterRank}-Rank
                </p>
              </div>
            </div>

            <nav className="space-y-1">
              {SIDEBAR_NAV.map((item) => {
                const Icon = item.icon;
                const active = item.href === "/dashboard";
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2 font-hud text-xs font-bold uppercase tracking-[0.14em] transition",
                      active ? "text-white" : "text-slate-300 hover:bg-white/5 hover:text-white",
                    )}
                    style={
                      active
                        ? {
                            background: theme.accentGradientCss,
                            boxShadow: `0 0 22px -6px rgba(${theme.primaryRgb}, 0.9)`,
                          }
                        : undefined
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {item.label}
                  </Link>
                );
              })}
              {props.isAdmin && (
                <Link
                  href="/admin"
                  className="flex items-center gap-3 rounded-lg px-3 py-2 font-hud text-xs font-bold uppercase tracking-[0.14em] text-amber-300/90 transition hover:bg-amber-500/10 hover:text-amber-200"
                >
                  <Shield className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Admin Panel
                </Link>
              )}
            </nav>
          </div>

          <div className="space-y-2 border-t border-white/10 pt-3">
            {props.evolution.canSwitchCharacter ? (
              <Link
                href="/characters"
                className="flex w-full items-center justify-center gap-1.5 rounded-lg border px-3 py-2 font-hud text-[11px] font-bold uppercase tracking-[0.14em] text-white transition hover:brightness-115"
                style={{
                  borderColor: `rgba(${theme.primaryRgb}, 0.5)`,
                  background: `rgba(${theme.primaryRgb}, 0.14)`,
                }}
              >
                Switch Character
              </Link>
            ) : (
              <div
                className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-amber-400/35 bg-amber-500/10 px-3 py-2 font-hud text-[10px] font-bold uppercase tracking-[0.14em] text-amber-200"
                title="Character switching is locked once you reach Rank B on your current character."
              >
                <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
                Locked ({props.evolution.hunterRank}-Rank)
              </div>
            )}
            <form action={signOutAction}>
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-2 font-hud text-[11px] font-bold uppercase tracking-[0.14em] text-slate-300 transition hover:border-rose-400/50 hover:text-rose-200"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Sign Out
              </button>
            </form>
          </div>
        </aside>

        {/* =======================================================
            MAIN THEMED DASHBOARD CONTENT
            ======================================================= */}
        <div className="min-w-0 flex-1 space-y-5">
          {/* HEADER BAR */}
          <header
            className={cn(
              "flex flex-wrap items-center justify-between gap-3 border px-4 py-3 backdrop-blur-md sm:px-5",
              shape,
            )}
            style={cardBaseStyle}
          >
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open dashboard menu"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-slate-200 lg:hidden"
              >
                <Menu className="h-4 w-4" aria-hidden="true" />
              </button>
              <div>
                <p
                  className="font-hud text-[10px] font-bold uppercase tracking-[0.26em]"
                  style={{ color: theme.primaryHex }}
                >
                  {props.isPreviewingOtherTheme
                    ? `Theme Preview · ${theme.dashboardTitle}`
                    : `Your Character · ${theme.dashboardTitle}`}
                </p>
                <p className="font-hud text-sm font-bold text-white sm:text-base">
                  Welcome back, {props.displayName}
                  {props.username ? (
                    <span className="ml-2 font-mono text-xs font-normal text-slate-400">
                      @{props.username}
                    </span>
                  ) : null}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {props.availablePreviewThemes.length > 1 && (
                <button
                  type="button"
                  onClick={() => setThemeDrawerOpen((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-3 py-1.5 font-hud text-[11px] font-bold uppercase tracking-[0.14em] text-slate-200 transition hover:border-white/45"
                >
                  <Sparkles className="h-3.5 w-3.5" style={{ color: theme.primaryHex }} aria-hidden="true" />
                  Themes ({props.availablePreviewThemes.length})
                </button>
              )}
              <Link
                href="/dashboard/health"
                aria-label="Health and recovery status"
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-slate-200 transition hover:border-white/40"
              >
                <Bell className="h-4 w-4" aria-hidden="true" />
                {!props.healthCheckIn.checkedInToday && (
                  <span
                    className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full"
                    style={{ background: theme.primaryHex }}
                  />
                )}
              </Link>
              <Link
                href="/dashboard/profile"
                className="inline-flex items-center gap-2 rounded-full border px-3 py-1 font-hud text-xs font-bold uppercase tracking-[0.14em] text-white"
                style={{
                  borderColor: `rgba(${theme.primaryRgb}, 0.55)`,
                  background: `rgba(${theme.primaryRgb}, 0.14)`,
                }}
              >
                <User className="h-3.5 w-3.5" aria-hidden="true" />
                Lv. {props.level}
              </Link>
            </div>
          </header>

          {/* Optional read-only theme preview switcher */}
          {themeDrawerOpen && (
            <div
              className={cn("border p-4 backdrop-blur-md", shape)}
              style={cardBaseStyle}
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <p className="font-hud text-xs font-bold uppercase tracking-[0.18em] text-white">
                  Preview Character Dashboard Themes (read-only — does not change your saved character)
                </p>
                <button
                  type="button"
                  onClick={() => setThemeDrawerOpen(false)}
                  aria-label="Close theme switcher"
                  className="text-slate-400 hover:text-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {props.availablePreviewThemes.map((t) => {
                  const active = t.slug === theme.slug;
                  return (
                    <Link
                      key={t.slug}
                      href={
                        props.activeCharacter?.slug === t.slug
                          ? "/dashboard"
                          : `/dashboard?theme=${t.slug}`
                      }
                      onClick={() => setThemeDrawerOpen(false)}
                      className={cn(
                        "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 font-hud text-[11px] font-bold uppercase tracking-[0.14em] transition",
                        active
                          ? "text-white"
                          : "border-white/15 bg-white/5 text-slate-300 hover:border-white/40 hover:text-white",
                      )}
                      style={
                        active
                          ? {
                              borderColor: t.primaryHex,
                              background: `rgba(${theme.primaryRgb}, 0.25)`,
                            }
                          : undefined
                      }
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: t.primaryHex }}
                      />
                      {t.name}
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          {/* Medical clearance banner if flagged */}
          {props.needsMedicalClearance && (
            <div className="flex flex-wrap items-center justify-between gap-4 border border-amber-400/45 bg-amber-500/10 px-5 py-3.5 text-xs text-amber-100">
              <div className="flex items-start gap-3">
                <ShieldAlert
                  className="mt-0.5 h-5 w-5 shrink-0 text-amber-300"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-hud font-bold uppercase tracking-[0.16em] text-amber-200">
                    Gentle Activity Mode Active
                  </p>
                  <p className="mt-0.5 leading-relaxed">
                    Your health screening flagged an item requiring medical clearance advice.
                    Plans remain restricted to gentle activity until cleared.
                  </p>
                </div>
              </div>
              <Link
                href="/onboarding?edit=1"
                className="rounded-full border border-amber-300/60 px-4 py-1.5 font-hud text-[11px] font-bold uppercase tracking-[0.16em] text-amber-100 hover:bg-amber-400/15"
              >
                Update Screening
              </Link>
            </div>
          )}

          {/* Incomplete journey banner */}
          {(!props.hasCharacter || !props.onboardingDone || !props.awakeningDone) && (
            <div className={cn("border p-4 backdrop-blur-md", shape)} style={cardBaseStyle}>
              <p className="font-hud text-xs font-bold uppercase tracking-[0.22em]" style={{ color: theme.primaryHex }}>
                Complete Your Awakening Path
              </p>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
                {[
                  {
                    href: "/onboarding",
                    done: props.onboardingDone,
                    label: "1. Assessment",
                    sub: props.onboardingDone ? "Completed" : "Resume wizard",
                  },
                  {
                    href: "/characters",
                    done: props.hasCharacter,
                    label: "2. Character",
                    sub: props.hasCharacter ? props.activeCharacter?.name ?? "Selected" : "Choose now",
                  },
                  {
                    href: "/awakening",
                    done: props.awakeningDone,
                    label: "3. Awakening",
                    sub: props.awakeningDone ? "Accepted" : "Enter sequence",
                  },
                ].map((step) => (
                  <Link
                    key={step.href}
                    href={step.href}
                    className="flex items-center gap-2.5 rounded-lg border border-white/10 bg-black/35 p-3 transition hover:border-white/35"
                  >
                    {step.done ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" aria-hidden="true" />
                    ) : (
                      <Circle className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
                    )}
                    <div>
                      <p className="font-hud text-[11px] font-bold uppercase tracking-[0.14em] text-white">
                        {step.label}
                      </p>
                      <p className="text-[11px] text-slate-400">{step.sub}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* =======================================================
              ROW 1: CHARACTER HERO + PLAYER STATUS TRIO
              ======================================================= */}
          <section
            className={cn(
              "relative grid overflow-hidden border backdrop-blur-md lg:grid-cols-12",
              shape,
            )}
            style={cardBaseStyle}
          >
            {/* Ambient hero aura */}
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background: `radial-gradient(ellipse 48% 85% at 18% 55%, rgba(${theme.primaryRgb}, 0.34), transparent 72%), radial-gradient(ellipse 40% 60% at 88% 20%, rgba(${theme.secondaryRgb}, 0.16), transparent 65%)`,
              }}
              aria-hidden="true"
            />

            {/* Character artwork column */}
            <div className="relative flex min-h-[250px] items-end justify-center px-4 pt-5 lg:col-span-4 lg:min-h-[300px]">
              <div
                className="pointer-events-none absolute bottom-3 h-10 w-44 rounded-[50%] blur-xl"
                style={{ background: `rgba(${theme.primaryRgb}, 0.55)` }}
                aria-hidden="true"
              />
              {!imgFailed ? (
                <div className="relative h-[260px] w-full max-w-[260px] lg:h-[295px]">
                  <Image
                    src={theme.characterArtwork}
                    alt={`${theme.name} full-body artwork`}
                    fill
                    priority
                    sizes="(max-width: 1024px) 260px, 280px"
                    onError={() => setImgFailed(true)}
                    className="object-contain object-bottom drop-shadow-[0_12px_28px_rgba(0,0,0,0.8)]"
                  />
                </div>
              ) : (
                <div className="flex h-[220px] w-44 flex-col items-center justify-center rounded-xl border border-white/15 bg-black/40 p-4 text-center">
                  <ThemeMotifIcon
                    icon={theme.motifIcon}
                    className="h-12 w-12"
                    style={{ color: theme.primaryHex }}
                  />
                  <p className="mt-2 font-display text-xs font-bold uppercase text-white">
                    {theme.name}
                  </p>
                </div>
              )}
            </div>

            {/* Hero title, quote & status cards */}
            <div className="relative z-10 flex flex-col justify-between gap-5 p-5 sm:p-6 lg:col-span-8 lg:pl-2">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-hud text-[10px] font-bold uppercase tracking-[0.22em]"
                    style={{
                      borderColor: `rgba(${theme.primaryRgb}, 0.6)`,
                      background: `rgba(${theme.primaryRgb}, 0.16)`,
                      color: theme.secondaryHex,
                    }}
                  >
                    <ThemeMotifIcon icon={theme.motifIcon} className="h-3 w-3" />
                    {theme.programmeLabel}
                  </span>
                  <h1 className="mt-2.5 font-display text-3xl font-extrabold uppercase tracking-[0.06em] text-white sm:text-4xl">
                    {theme.name}
                  </h1>
                  <p
                    className="mt-0.5 font-hud text-xs font-bold uppercase tracking-[0.28em]"
                    style={{ color: theme.primaryHex }}
                  >
                    {theme.franchise} · {theme.dashboardTitle}
                  </p>
                  <p className="mt-3 max-w-xl text-sm italic leading-relaxed text-slate-200 sm:text-base">
                    &ldquo;{theme.motivationalMessage}&rdquo;{" "}
                    <span className="not-italic text-slate-400">
                      — {theme.secondaryQuote}
                    </span>
                  </p>
                </div>
              </div>

              {/* Player Status Trio: Rank / XP / Streak */}
              <div className="grid gap-3 sm:grid-cols-3">
                {/* Rank Card — Separate from XP Level Tier! */}
                <div
                  className="rounded-lg border bg-black/45 p-3.5"
                  style={{ borderColor: `rgba(${theme.primaryRgb}, 0.35)` }}
                >
                  <p className="font-hud text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
                    Training Rank (Measured)
                  </p>
                  <div className="mt-1.5 flex items-center gap-2.5">
                    <ThemeMotifIcon
                      icon={theme.motifIcon}
                      className="h-6 w-6 shrink-0"
                      style={{ color: theme.primaryHex }}
                    />
                    <div className="min-w-0">
                      <p className="font-display text-lg font-extrabold text-white">
                        {props.evolution.hunterRank}-Rank
                      </p>
                      <p className="truncate text-[11px] text-slate-300">
                        {props.evolution.arcName}
                      </p>
                    </div>
                  </div>
                </div>

                {/* XP Progress Card — Game Reward Only */}
                <div
                  className="rounded-lg border bg-black/45 p-3.5"
                  style={{ borderColor: `rgba(${theme.primaryRgb}, 0.35)` }}
                >
                  <div className="flex items-center justify-between">
                    <p className="font-hud text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
                      Level {props.level} · {props.rankTitle}
                    </p>
                    <p className="font-mono text-[10px] text-slate-300">
                      XP Tier
                    </p>
                  </div>
                  <p className="mt-1 font-display text-sm font-bold text-white tabular-nums">
                    {props.xpIntoLevel.toLocaleString()} /{" "}
                    {props.xpForNextLevel.toLocaleString()} XP
                  </p>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${props.progressPercent}%`,
                        background: theme.accentGradientCss,
                      }}
                    />
                  </div>
                </div>

                {/* Streak Card */}
                <div
                  className="rounded-lg border bg-black/45 p-3.5"
                  style={{ borderColor: `rgba(${theme.primaryRgb}, 0.35)` }}
                >
                  <p className="font-hud text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
                    Training Streak
                  </p>
                  <p className="mt-1.5 flex items-center gap-1.5 font-display text-2xl font-extrabold text-white tabular-nums">
                    <Flame className="h-5 w-5 text-amber-400" aria-hidden="true" />
                    {props.currentStreak}{" "}
                    <span className="font-hud text-xs font-bold uppercase text-slate-400">
                      {props.currentStreak === 1 ? "Day" : "Days"}
                    </span>
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Best: {props.longestStreak} · Rest days never penalised
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* =======================================================
              ROW 2: DAILY QUEST + HEALTH CHECK-IN + REAL SNAPSHOT
              ======================================================= */}
          <div className="grid gap-5 lg:grid-cols-12">
            {/* Daily Mission */}
            <section
              className={cn("flex flex-col justify-between border p-5 backdrop-blur-md lg:col-span-5", shape)}
              style={cardBaseStyle}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <p
                    className="flex items-center gap-1.5 font-hud text-xs font-bold uppercase tracking-[0.2em]"
                    style={{ color: theme.primaryHex }}
                  >
                    <Target className="h-4 w-4" aria-hidden="true" />
                    Daily Mission
                  </p>
                  <span
                    className="rounded-full border px-2.5 py-0.5 font-hud text-[10px] font-bold uppercase tracking-[0.14em]"
                    style={{
                      borderColor: `rgba(${theme.primaryRgb}, 0.45)`,
                      color:
                        props.dailyQuest.status === "completed"
                          ? "#6ee7b7"
                          : props.dailyQuest.isRestDay
                            ? "#7dd3fc"
                            : "#e2e8f0",
                    }}
                  >
                    {props.dailyQuest.isRestDay
                      ? "Rest Day"
                      : props.dailyQuest.status}
                  </span>
                </div>
                <h2 className="mt-2 font-display text-lg font-extrabold uppercase text-white">
                  {theme.programmeLabel}: {props.dailyQuest.title}
                </h2>
                <p className="mt-1 text-xs text-slate-300">
                  {props.dailyQuest.isRestDay
                    ? "Scheduled recovery — zero XP deduction and streak protected."
                    : `${props.dailyQuest.exerciseCount} exercises · ~${props.dailyQuest.estimatedMinutes} min estimated`}
                </p>

                <div className="mt-4">
                  <div className="flex justify-between font-hud text-[11px] font-bold uppercase tracking-[0.14em] text-slate-300">
                    <span>Completion</span>
                    <span className="tabular-nums">
                      {props.dailyQuest.completedCount} / {props.dailyQuest.exerciseCount} (
                      {props.dailyQuest.completionPercent}%)
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${props.dailyQuest.completionPercent}%`,
                        background: theme.accentGradientCss,
                      }}
                    />
                  </div>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-2.5">
                <Link
                  href="/dashboard/workouts"
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-5 py-2.5 font-hud text-xs font-extrabold uppercase tracking-[0.18em] text-white transition hover:brightness-115"
                  style={{
                    background: theme.accentGradientCss,
                    boxShadow: `0 0 24px -6px rgba(${theme.primaryRgb}, 0.85)`,
                  }}
                >
                  Start Workout
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/dashboard/quests"
                  className="inline-flex items-center justify-center rounded-full border border-white/20 bg-white/5 px-4 py-2.5 font-hud text-xs font-bold uppercase tracking-[0.14em] text-slate-200 hover:border-white/45"
                >
                  Quest Log
                </Link>
              </div>
            </section>

            {/* Health & Recovery */}
            <section
              className={cn("flex flex-col justify-between border p-5 backdrop-blur-md lg:col-span-4", shape)}
              style={cardBaseStyle}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <p className="flex items-center gap-1.5 font-hud text-xs font-bold uppercase tracking-[0.2em] text-rose-300">
                    <HeartPulse className="h-4 w-4" aria-hidden="true" />
                    Health &amp; Recovery
                  </p>
                  <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 font-hud text-[10px] font-bold uppercase tracking-[0.14em] text-slate-300">
                    {props.healthCheckIn.checkedInToday ? "Checked In" : "Today"}
                  </span>
                </div>
                <p className="mt-2 text-sm font-semibold text-white">
                  {props.healthCheckIn.checkedInToday
                    ? props.healthCheckIn.summary
                    : "How are you feeling today?"}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  {props.healthCheckIn.recoveryRecommended
                    ? "Recovery or lighter intensity recommended — zero penalties applied."
                    : "Private check-in adapts your workout intensity safely to your symptoms and energy."}
                </p>

                <div className="mt-4 grid grid-cols-3 gap-2">
                  {["Normal", "Fatigue", "Recovery"].map((label) => (
                    <Link
                      key={label}
                      href="/dashboard/health"
                      className="rounded-lg border border-white/12 bg-black/40 px-2 py-2 text-center font-hud text-[10px] font-bold uppercase tracking-[0.12em] text-slate-200 transition hover:border-rose-400/55 hover:text-white"
                    >
                      {label}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/10 pt-3">
                <span className="inline-flex items-center gap-1 text-[10px] text-slate-400">
                  <Lock className="h-3 w-3" aria-hidden="true" />
                  {props.healthCheckIn.cycleTrackingOptedIn
                    ? "Optional tracking private"
                    : "Private health records"}
                </span>
                <Link
                  href="/dashboard/health"
                  className="font-hud text-[11px] font-bold uppercase tracking-[0.16em] hover:underline"
                  style={{ color: theme.primaryHex }}
                >
                  Open Check-In →
                </Link>
              </div>
            </section>

            {/* Real Activity Snapshot (strictly measured logs — zero fake steps/calories) */}
            <section
              className={cn("grid grid-cols-1 gap-2.5 border p-4 backdrop-blur-md lg:col-span-3", shape)}
              style={cardBaseStyle}
            >
              <div className="flex items-center gap-3 rounded-lg border border-white/10 bg-black/40 px-3.5 py-2.5">
                <Dumbbell className="h-5 w-5 shrink-0" style={{ color: theme.primaryHex }} aria-hidden="true" />
                <div>
                  <p className="font-hud text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                    Logged (7d)
                  </p>
                  <p className="font-display text-lg font-extrabold text-white tabular-nums">
                    {props.workoutsLogged7d} sets
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-lg border border-white/10 bg-black/40 px-3.5 py-2.5">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" />
                <div>
                  <p className="font-hud text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                    Missions Done
                  </p>
                  <p className="font-display text-lg font-extrabold text-white tabular-nums">
                    {props.missionsCompleted}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-lg border border-white/10 bg-black/40 px-3.5 py-2.5">
                <Clock className="h-5 w-5 shrink-0 text-sky-300" aria-hidden="true" />
                <div>
                  <p className="font-hud text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                    Time Logged (7d)
                  </p>
                  <p className="font-display text-lg font-extrabold text-white tabular-nums">
                    {props.workoutMinutes7d} min
                  </p>
                </div>
              </div>
            </section>
          </div>

          {/* =======================================================
              ROW 3: WEEKLY PROGRESS + NUTRITION + FITNESS ATTRIBUTES
              ======================================================= */}
          <div className="grid gap-5 lg:grid-cols-12">
            {/* Weekly Progress Recharts Bar */}
            <section
              className={cn("border p-5 backdrop-blur-md lg:col-span-5", shape)}
              style={cardBaseStyle}
            >
              <div className="flex items-center justify-between gap-2">
                <p
                  className="flex items-center gap-1.5 font-hud text-xs font-bold uppercase tracking-[0.2em]"
                  style={{ color: theme.primaryHex }}
                >
                  <Activity className="h-4 w-4" aria-hidden="true" />
                  Weekly Progress
                </p>
                <span className="font-mono text-[11px] text-slate-300">
                  {props.weeklyConsistencyPercent}% active · {props.recoveryDays7d} recovery
                </span>
              </div>

              <div className="mt-4 h-44 w-full">
                {props.workoutsLogged7d > 0 || props.recoveryDays7d > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={props.weeklyActivity}>
                      <XAxis
                        dataKey="day"
                        stroke="#94a3b8"
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis
                        stroke="#64748b"
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                        allowDecimals={false}
                        width={24}
                      />
                      <Tooltip
                        cursor={{ fill: "rgba(255,255,255,0.05)" }}
                        contentStyle={{
                          background: "#070d1b",
                          border: `1px solid rgba(${theme.primaryRgb}, 0.5)`,
                          borderRadius: 8,
                          fontSize: 12,
                          color: "#f8fafc",
                        }}
                      />
                      <Bar
                        dataKey="workouts"
                        name="Logged sets"
                        fill={theme.primaryHex}
                        radius={[6, 6, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-full flex-col items-center justify-center rounded-lg border border-dashed border-white/15 bg-black/30 px-4 text-center">
                    <BarChart3 className="h-7 w-7 text-slate-500" aria-hidden="true" />
                    <p className="mt-2 text-xs font-semibold text-slate-300">
                      Not enough data yet
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      Log a workout set to populate your 7-day chart.
                    </p>
                  </div>
                )}
              </div>
            </section>

            {/* Nutrition Panel */}
            <section
              className={cn("flex flex-col justify-between border p-5 backdrop-blur-md lg:col-span-4", shape)}
              style={cardBaseStyle}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <p className="flex items-center gap-1.5 font-hud text-xs font-bold uppercase tracking-[0.2em] text-emerald-300">
                    <Salad className="h-4 w-4" aria-hidden="true" />
                    Nutrition Plan
                  </p>
                  {props.nutrition && (
                    <span className="font-mono text-[11px] text-slate-300">
                      {props.nutrition.completedMeals} / {props.nutrition.totalMeals} meals
                    </span>
                  )}
                </div>

                {props.nutrition ? (
                  <div className="mt-4 space-y-3">
                    <div className="rounded-lg border border-white/10 bg-black/40 p-3">
                      <p className="font-hud text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                        Daily Target ({props.nutrition.cuisineLabel})
                      </p>
                      <p className="mt-1 font-display text-2xl font-extrabold text-white tabular-nums">
                        {props.nutrition.targetCalories.toLocaleString()}{" "}
                        <span className="font-hud text-xs font-bold uppercase text-slate-400">
                          kcal
                        </span>
                      </p>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="rounded-lg border border-white/10 bg-black/35 py-2">
                        <p className="font-display text-sm font-bold text-white tabular-nums">
                          {props.nutrition.proteinG}g
                        </p>
                        <p className="font-hud text-[10px] uppercase tracking-[0.12em] text-slate-400">
                          Protein
                        </p>
                      </div>
                      <div className="rounded-lg border border-white/10 bg-black/35 py-2">
                        <p className="font-display text-sm font-bold text-white tabular-nums">
                          {props.nutrition.carbsG}g
                        </p>
                        <p className="font-hud text-[10px] uppercase tracking-[0.12em] text-slate-400">
                          Carbs
                        </p>
                      </div>
                      <div className="rounded-lg border border-white/10 bg-black/35 py-2">
                        <p className="font-display text-sm font-bold text-white tabular-nums">
                          {props.nutrition.fatG}g
                        </p>
                        <p className="font-hud text-[10px] uppercase tracking-[0.12em] text-slate-400">
                          Fat
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="mt-4 rounded-lg border border-dashed border-white/15 bg-black/30 p-4 text-xs text-slate-400">
                    Complete onboarding to generate your personalized meal plan and macros.
                  </p>
                )}
              </div>

              <Link
                href="/dashboard/nutrition"
                className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-emerald-400/50 bg-emerald-500/15 py-2.5 font-hud text-xs font-bold uppercase tracking-[0.16em] text-emerald-100 transition hover:bg-emerald-500/25"
              >
                View Meal Plan
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </section>

            {/* Fitness Attributes (clearly marked Game Score — NOT medical measurements) */}
            <section
              className={cn("border p-5 backdrop-blur-md lg:col-span-3", shape)}
              style={cardBaseStyle}
            >
              <div className="flex items-center justify-between gap-2">
                <p
                  className="font-hud text-xs font-bold uppercase tracking-[0.18em]"
                  style={{ color: theme.primaryHex }}
                >
                  Attributes
                </p>
                <span className="rounded border border-white/15 bg-white/5 px-1.5 py-0.5 font-mono text-[9px] uppercase text-slate-400">
                  Game Score
                </span>
              </div>
              <p className="mt-1 text-[10px] text-slate-500">
                Character programme emphasis (not measured biometrics).
              </p>

              <div className="mt-3.5 space-y-2.5">
                {attributeEntries.map((attr) => (
                  <div key={attr.label}>
                    <div className="flex justify-between font-hud text-[11px] font-bold uppercase tracking-[0.12em]">
                      <span className="text-slate-300">{attr.label}</span>
                      <span className="tabular-nums text-white">{attr.value}</span>
                    </div>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${attr.value}%`,
                          background: theme.accentGradientCss,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* =======================================================
              ROW 4: WEEKLY SCHEDULE + ACHIEVEMENTS
              ======================================================= */}
          <div className="grid gap-5 lg:grid-cols-12">
            {/* Weekly Schedule */}
            <section
              className={cn("border p-5 backdrop-blur-md lg:col-span-8", shape)}
              style={cardBaseStyle}
            >
              <div className="flex items-center justify-between gap-2">
                <p
                  className="flex items-center gap-1.5 font-hud text-xs font-bold uppercase tracking-[0.2em]"
                  style={{ color: theme.primaryHex }}
                >
                  <CalendarDays className="h-4 w-4" aria-hidden="true" />
                  Weekly Schedule
                </p>
                <Link
                  href="/dashboard/workouts"
                  className="font-hud text-[11px] font-bold uppercase tracking-[0.14em] text-slate-300 hover:text-white"
                >
                  Full Roadmap →
                </Link>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
                {props.weeklySchedule.map((day) => (
                  <div
                    key={day.dayOfWeek}
                    className={cn(
                      "rounded-lg border p-2.5 text-center transition",
                      day.isToday ? "text-white" : "border-white/10 bg-black/35 text-slate-300",
                    )}
                    style={
                      day.isToday
                        ? {
                            borderColor: theme.primaryHex,
                            background: `rgba(${theme.primaryRgb}, 0.18)`,
                            boxShadow: `0 0 20px -6px rgba(${theme.primaryRgb}, 0.75)`,
                          }
                        : undefined
                    }
                  >
                    <p className="font-hud text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                      {day.shortLabel}
                    </p>
                    <p className="mt-1.5 line-clamp-2 text-[11px] font-semibold leading-tight text-white">
                      {day.isRestDay ? "Rest Day" : day.title}
                    </p>
                    <p className="mt-1 font-mono text-[10px] text-slate-400">
                      {day.isRestDay ? "No penalty" : `${day.exerciseCount} ex`}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Achievements */}
            <section
              className={cn("border p-5 backdrop-blur-md lg:col-span-4", shape)}
              style={cardBaseStyle}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="flex items-center gap-1.5 font-hud text-xs font-bold uppercase tracking-[0.2em] text-amber-300">
                  <Trophy className="h-4 w-4" aria-hidden="true" />
                  Achievements ({unlockedCount}/{props.achievements.length})
                </p>
                <Link
                href="/dashboard/achievements"
                className="font-hud text-[11px] font-bold uppercase tracking-[0.14em] text-slate-300 hover:text-white"
              >
                View All →
              </Link>
            </div>

            <div className="mt-3.5 space-y-2">
                {props.achievements.length > 0 ? (
                  props.achievements.slice(0, 3).map((ach) => {
                    const unlocked = Boolean(ach.earnedAt);
                    return (
                      <div
                        key={ach.id}
                        className={cn(
                          "flex items-center gap-3 rounded-lg border px-3 py-2",
                          unlocked
                            ? "border-amber-400/40 bg-amber-500/10"
                            : "border-white/10 bg-black/35 opacity-65",
                        )}
                      >
                        {unlocked ? (
                          <Trophy className="h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
                        ) : (
                          <Lock className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-hud text-xs font-bold uppercase text-white">
                            {ach.title}
                          </p>
                          <p className="truncate text-[10px] text-slate-400">
                            +{ach.xpBonus} XP · {unlocked ? "Unlocked" : "Locked"}
                          </p>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p className="rounded-lg border border-dashed border-white/15 bg-black/30 p-3 text-xs text-slate-400">
                    No badges loaded yet — complete your first daily quest to start unlocking milestones.
                  </p>
                )}
              </div>
            </section>
          </div>
          {/* =======================================================
              ROW 5: SYSTEM – TRAINING EVOLUTION & DIFFICULTY STATUS
              ======================================================= */}
          <section
            className={cn(
              "flex flex-wrap items-center justify-between gap-4 border p-5 backdrop-blur-md",
              shape,
            )}
            style={
              props.evolution.hasPendingUnlock
                ? {
                    ...cardBaseStyle,
                    borderColor: theme.primaryHex,
                    boxShadow: `0 0 36px -8px rgba(${theme.primaryRgb}, 0.8)`,
                  }
                : cardBaseStyle
            }
          >
            <div className="space-y-1">
              <p
                className="flex items-center gap-1.5 font-hud text-xs font-bold uppercase tracking-[0.2em]"
                style={{ color: theme.primaryHex }}
              >
                <TrendingUp className="h-4 w-4" aria-hidden="true" />
                {props.evolution.hasPendingUnlock
                  ? "[ System Notification ] · New Training Arc Unlocked"
                  : "Training Evolution · Real Fitness Rank"}
              </p>
              <h2 className="font-display text-lg font-extrabold uppercase text-white">
                {props.evolution.hunterRank}-Rank · {props.evolution.arcName}{" "}
                <span className="ml-2 rounded border border-white/15 bg-white/5 px-2 py-0.5 font-hud text-[10px] font-bold uppercase tracking-[0.14em] text-slate-200">
                  {props.evolution.difficultyStatus}
                </span>
              </h2>
              <p className="text-xs text-slate-300">
                {props.evolution.hasPendingUnlock && props.evolution.pendingArcName
                  ? `Eligible for ${props.evolution.pendingArcName}. Review objectives and recovery requirements before accepting.`
                  : `${props.evolution.targetRpe} · ${props.evolution.nextTargetSummary}`}
              </p>
            </div>
            <Link
              href="/dashboard/evolution"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-5 py-2.5 font-hud text-xs font-extrabold uppercase tracking-[0.18em] text-white transition hover:brightness-115"
              style={{
                background: theme.accentGradientCss,
                boxShadow: `0 0 22px -6px rgba(${theme.primaryRgb}, 0.85)`,
              }}
            >
              {props.evolution.hasPendingUnlock ? "View Challenge" : "Open Evolution"}
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </section>
        </div>
      </div>

      {/* =======================================================
          MOBILE BOTTOM NAVIGATION (< lg)
          ======================================================= */}
      <nav
        aria-label="Mobile dashboard shortcuts"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-white/15 bg-[#040711]/95 px-1 py-2 backdrop-blur-lg lg:hidden"
      >
        {[
          { href: "/dashboard", label: "Home", icon: LayoutDashboard },
          { href: "/dashboard/workouts", label: "Workout", icon: Dumbbell },
          { href: "/dashboard/quests", label: "Quests", icon: Target },
          { href: "/dashboard/nutrition", label: "Meals", icon: Salad },
          { href: "/dashboard/health", label: "Health", icon: HeartPulse },
        ].map((item) => {
          const Icon = item.icon;
          const active = item.href === "/dashboard";
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex flex-col items-center gap-0.5 py-1 text-[10px] font-bold uppercase tracking-wider"
              style={{ color: active ? theme.primaryHex : "#94a3b8" }}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Mobile full menu drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div
            className="relative z-10 flex w-72 max-w-[82vw] flex-col justify-between border-r p-5"
            style={{
              backgroundColor: "#060b18",
              borderColor: `rgba(${theme.primaryRgb}, 0.45)`,
            }}
          >
            <div className="space-y-4 overflow-y-auto">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <p className="font-display text-sm font-extrabold uppercase text-white">
                  {theme.dashboardTitle}
                </p>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close dashboard menu"
                  className="text-slate-400 hover:text-white"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
              <nav className="space-y-1">
                {SIDEBAR_NAV.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-3 rounded-lg px-3 py-2.5 font-hud text-xs font-bold uppercase tracking-[0.14em] text-slate-200 hover:bg-white/10"
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      {item.label}
                    </Link>
                  );
                })}
                {props.isAdmin && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 rounded-lg px-3 py-2.5 font-hud text-xs font-bold uppercase tracking-[0.14em] text-amber-300 hover:bg-amber-500/10"
                  >
                    <Shield className="h-4 w-4" aria-hidden="true" />
                    Admin Panel
                  </Link>
                )}
              </nav>
            </div>
            <div className="space-y-2 border-t border-white/10 pt-3">
              <Link
                href="/characters"
                onClick={() => setMobileMenuOpen(false)}
                className="flex w-full items-center justify-center rounded-lg border border-white/20 py-2 font-hud text-xs font-bold uppercase text-white"
              >
                Switch Character
              </Link>
              <form action={signOutAction}>
                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-rose-400/35 bg-rose-500/10 py-2 font-hud text-xs font-bold uppercase text-rose-200"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  Sign Out
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

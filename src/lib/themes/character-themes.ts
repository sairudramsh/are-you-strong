import type { CharacterSlug } from "@/lib/characters";

export type DashboardEffectType =
  | "shadow-wisps"
  | "arena-embers"
  | "urban-rain"
  | "kinetic-gold"
  | "blade-slashes"
  | "lightning-arcs"
  | "tactical-wings"
  | "cobalt-blades"
  | "rose-petals"
  | "forge-armor"
  | "hud-telemetry"
  | "crimson-petals"
  | "chakra-diamonds"
  | "ice-crystals";

export interface CharacterDashboardTheme {
  slug: CharacterSlug;
  name: string;
  franchise: string;
  gender: "male" | "female";
  dashboardTitle: string;
  rankBadgeTitle: string;
  programmeLabel: string;
  motivationalMessage: string;
  secondaryQuote: string;
  trainingPhilosophy: string;
  /** Primary accent hex */
  primaryHex: string;
  primaryRgb: string;
  /** Secondary accent hex */
  secondaryHex: string;
  secondaryRgb: string;
  /** Background gradient layers tailored to each character's world */
  backdropCss: string;
  /** Panel glass tint */
  panelBg: string;
  /** Header/hero accent gradient */
  accentGradientCss: string;
  /** Border radius / chamfer feel */
  panelStyle: "chamfered" | "sharp" | "frosted" | "armor" | "tactical" | "rounded";
  /** Unique decorative background/particle engine mode */
  effectType: DashboardEffectType;
  /** Transparent full-body artwork */
  characterArtwork: string;
  /** Optional close-up anime portrait (cropped awakening sheet where available) */
  portraitArtwork: string | null;
  /** Custom CSS utility class for atmospheric texture */
  surfacePattern: string;
  /** Character-specific icon key rendered in Lucide */
  motifIcon:
    | "crown"
    | "flame"
    | "crosshair"
    | "zap"
    | "swords"
    | "sparkles"
    | "shield"
    | "target"
    | "flower"
    | "award"
    | "cpu"
    | "heart"
    | "gem"
    | "snowflake";
  /** Gamified character emphasis labels (clearly labeled as Game Score, not medical metrics) */
  focusAttributes: {
    strength: number;
    endurance: number;
    agility: number;
    discipline: number;
    recovery: number;
  };
}

export const CHARACTER_DASHBOARD_THEMES: Record<
  CharacterSlug,
  CharacterDashboardTheme
> = {
  "sung-jin-woo": {
    slug: "sung-jin-woo",
    name: "Sung Jin-Woo",
    franchise: "Solo Leveling",
    gender: "male",
    dashboardTitle: "Shadow Monarch",
    rankBadgeTitle: "Shadow Sovereign",
    programmeLabel: "Shadow Conditioning",
    motivationalMessage: "Arise. Train. Evolve.",
    secondaryQuote: "I don't just work out... I evolve.",
    trainingPhilosophy:
      "Full-body progressive overload, core armor, and steady daily discipline.",
    primaryHex: "#a855f7",
    primaryRgb: "168, 85, 247",
    secondaryHex: "#38bdf8",
    secondaryRgb: "56, 189, 248",
    backdropCss:
      "radial-gradient(ellipse 75% 55% at 15% 18%, rgba(124, 58, 237, 0.34), transparent 62%), radial-gradient(ellipse 55% 45% at 88% 12%, rgba(56, 189, 248, 0.18), transparent 60%), radial-gradient(ellipse 70% 50% at 50% 95%, rgba(88, 28, 135, 0.28), transparent 65%), #04030d",
    panelBg: "rgba(11, 9, 29, 0.84)",
    accentGradientCss: "linear-gradient(90deg, #7c3aed 0%, #a855f7 55%, #38bdf8 100%)",
    panelStyle: "chamfered",
    effectType: "shadow-wisps",
    characterArtwork: "/images/characters/sung-jin-woo.png",
    portraitArtwork: null,
    surfacePattern: "theme-pattern-monarch",
    motifIcon: "crown",
    focusAttributes: {
      strength: 86,
      endurance: 84,
      agility: 88,
      discipline: 94,
      recovery: 82,
    },
  },
  "baki-hanma": {
    slug: "baki-hanma",
    name: "Baki Hanma",
    franchise: "Baki",
    gender: "male",
    dashboardTitle: "Combat Beast",
    rankBadgeTitle: "Arena Fighter",
    programmeLabel: "Combat Strength",
    motivationalMessage: "Strength is built through discipline.",
    secondaryQuote: "The stronger you get, the more you realize there's no limit.",
    trainingPhilosophy:
      "Explosive functional power, conditioning circuits, and relentless core work.",
    primaryHex: "#ef4444",
    primaryRgb: "239, 68, 68",
    secondaryHex: "#f97316",
    secondaryRgb: "249, 115, 22",
    backdropCss:
      "radial-gradient(ellipse 70% 55% at 20% 15%, rgba(220, 38, 38, 0.34), transparent 60%), radial-gradient(ellipse 60% 45% at 85% 80%, rgba(153, 27, 27, 0.28), transparent 62%), radial-gradient(ellipse 50% 40% at 65% 25%, rgba(249, 115, 22, 0.14), transparent 60%), #090304",
    panelBg: "rgba(24, 9, 11, 0.86)",
    accentGradientCss: "linear-gradient(90deg, #991b1b 0%, #ef4444 60%, #f97316 100%)",
    panelStyle: "sharp",
    effectType: "arena-embers",
    characterArtwork: "/images/characters/baki-hanma.png",
    portraitArtwork: "/images/awakening/baki-hanma.jpg",
    surfacePattern: "theme-pattern-arena",
    motifIcon: "flame",
    focusAttributes: {
      strength: 92,
      endurance: 84,
      agility: 80,
      discipline: 90,
      recovery: 78,
    },
  },
  "toji-fushiguro": {
    slug: "toji-fushiguro",
    name: "Toji Fushiguro",
    franchise: "Jujutsu Kaisen",
    gender: "male",
    dashboardTitle: "Predator",
    rankBadgeTitle: "Zero-Excuse Tactician",
    programmeLabel: "Predator Conditioning",
    motivationalMessage: "Results speak louder than excuses.",
    secondaryQuote: "No cursed energy. No excuses. Only results.",
    trainingPhilosophy:
      "Pure physical conditioning: speed, raw bodyweight power, and sharp athletic execution.",
    primaryHex: "#38bdf8",
    primaryRgb: "56, 189, 248",
    secondaryHex: "#94a3b8",
    secondaryRgb: "148, 163, 184",
    backdropCss:
      "radial-gradient(ellipse 65% 50% at 18% 15%, rgba(14, 165, 233, 0.28), transparent 60%), radial-gradient(ellipse 55% 45% at 88% 85%, rgba(71, 85, 105, 0.30), transparent 62%), #04070d",
    panelBg: "rgba(9, 14, 24, 0.88)",
    accentGradientCss: "linear-gradient(90deg, #0284c7 0%, #38bdf8 55%, #94a3b8 100%)",
    panelStyle: "sharp",
    effectType: "urban-rain",
    characterArtwork: "/images/characters/toji-fushiguro.png",
    portraitArtwork: "/images/awakening/toji-fushiguro.jpg",
    surfacePattern: "theme-pattern-urban",
    motifIcon: "crosshair",
    focusAttributes: {
      strength: 90,
      endurance: 82,
      agility: 94,
      discipline: 88,
      recovery: 80,
    },
  },
  saitama: {
    slug: "saitama",
    name: "Saitama",
    franchise: "One Punch Man",
    gender: "male",
    dashboardTitle: "Limit Breaker",
    rankBadgeTitle: "Everyday Hero",
    programmeLabel: "Limit Breaker Training",
    motivationalMessage: "Keep training. Keep improving.",
    secondaryQuote: "Simple habits done every single day beat flashy shortcuts.",
    trainingPhilosophy:
      "Consistent fundamentals: clean push-ups, squats, core stability, and aerobic rhythm.",
    primaryHex: "#facc15",
    primaryRgb: "250, 204, 21",
    secondaryHex: "#fb923c",
    secondaryRgb: "251, 146, 60",
    backdropCss:
      "radial-gradient(ellipse 70% 50% at 15% 20%, rgba(250, 204, 21, 0.26), transparent 60%), radial-gradient(ellipse 50% 45% at 86% 20%, rgba(251, 146, 60, 0.16), transparent 58%), #090805",
    panelBg: "rgba(22, 19, 10, 0.86)",
    accentGradientCss: "linear-gradient(90deg, #ca8a04 0%, #facc15 60%, #fb923c 100%)",
    panelStyle: "rounded",
    effectType: "kinetic-gold",
    characterArtwork: "/images/characters/saitama.png",
    portraitArtwork: "/images/awakening/saitama.jpg",
    surfacePattern: "theme-pattern-kinetic",
    motifIcon: "zap",
    focusAttributes: {
      strength: 88,
      endurance: 94,
      agility: 78,
      discipline: 98,
      recovery: 86,
    },
  },
  "roronoa-zoro": {
    slug: "roronoa-zoro",
    name: "Roronoa Zoro",
    franchise: "One Piece",
    gender: "male",
    dashboardTitle: "Warrior",
    rankBadgeTitle: "Blade Disciplinarian",
    programmeLabel: "Warrior Endurance",
    motivationalMessage: "Discipline never loses direction.",
    secondaryQuote: "Show up, finish the reps, keep walking the path.",
    trainingPhilosophy:
      "Grip, upper-body power, rotational core endurance, and unbreakable consistency.",
    primaryHex: "#10b981",
    primaryRgb: "16, 185, 129",
    secondaryHex: "#2dd4bf",
    secondaryRgb: "45, 212, 191",
    backdropCss:
      "radial-gradient(ellipse 70% 55% at 18% 20%, rgba(16, 185, 129, 0.30), transparent 62%), radial-gradient(ellipse 55% 45% at 88% 75%, rgba(6, 78, 59, 0.32), transparent 60%), #030907",
    panelBg: "rgba(7, 20, 15, 0.86)",
    accentGradientCss: "linear-gradient(90deg, #047857 0%, #10b981 55%, #2dd4bf 100%)",
    panelStyle: "chamfered",
    effectType: "blade-slashes",
    characterArtwork: "/images/characters/roronoa-zoro.png",
    portraitArtwork: "/images/awakening/roronoa-zoro.jpg",
    surfacePattern: "theme-pattern-blades",
    motifIcon: "swords",
    focusAttributes: {
      strength: 92,
      endurance: 90,
      agility: 76,
      discipline: 96,
      recovery: 80,
    },
  },
  "izuku-midoriya": {
    slug: "izuku-midoriya",
    name: "Izuku Midoriya",
    franchise: "My Hero Academia",
    gender: "male",
    dashboardTitle: "Hero Evolution",
    rankBadgeTitle: "Rising Hero",
    programmeLabel: "Hero Evolution Training",
    motivationalMessage: "Every step brings you closer to your potential.",
    secondaryQuote: "Build the foundation patiently so your power lasts.",
    trainingPhilosophy:
      "Progressive athleticism, mobility, explosive lower-body work, and disciplined recovery.",
    primaryHex: "#22d3ee",
    primaryRgb: "34, 211, 238",
    secondaryHex: "#34d399",
    secondaryRgb: "52, 211, 153",
    backdropCss:
      "radial-gradient(ellipse 70% 55% at 18% 20%, rgba(34, 211, 238, 0.28), transparent 60%), radial-gradient(ellipse 58% 48% at 85% 75%, rgba(16, 185, 129, 0.24), transparent 62%), #030a12",
    panelBg: "rgba(7, 19, 29, 0.86)",
    accentGradientCss: "linear-gradient(90deg, #0891b2 0%, #22d3ee 50%, #34d399 100%)",
    panelStyle: "chamfered",
    effectType: "lightning-arcs",
    characterArtwork: "/images/characters/izuku-midoriya.png",
    portraitArtwork: "/images/awakening/izuku-midoriya.jpg",
    surfacePattern: "theme-pattern-lightning",
    motifIcon: "sparkles",
    focusAttributes: {
      strength: 82,
      endurance: 88,
      agility: 90,
      discipline: 92,
      recovery: 84,
    },
  },
  "mikasa-ackerman": {
    slug: "mikasa-ackerman",
    name: "Mikasa Ackerman",
    franchise: "Attack on Titan",
    gender: "female",
    dashboardTitle: "Soldier",
    rankBadgeTitle: "Scout Vanguard",
    programmeLabel: "Soldier Conditioning",
    motivationalMessage: "Strength is built through consistency.",
    secondaryQuote: "Strength isn't a gift — it's a choice you make every day.",
    trainingPhilosophy:
      "Functional full-body strength, core stability, cardiovascular endurance, and agility.",
    primaryHex: "#a855f7",
    primaryRgb: "168, 85, 247",
    secondaryHex: "#cbd5e1",
    secondaryRgb: "203, 213, 225",
    backdropCss:
      "radial-gradient(ellipse 70% 55% at 18% 18%, rgba(147, 51, 234, 0.30), transparent 60%), radial-gradient(ellipse 55% 45% at 85% 80%, rgba(71, 85, 105, 0.28), transparent 60%), #07050c",
    panelBg: "rgba(17, 13, 24, 0.86)",
    accentGradientCss: "linear-gradient(90deg, #6d28d9 0%, #a855f7 65%, #cbd5e1 100%)",
    panelStyle: "tactical",
    effectType: "tactical-wings",
    characterArtwork: "/images/characters/mikasa-ackerman.png",
    portraitArtwork: "/images/awakening/mikasa-ackerman.jpg",
    surfacePattern: "theme-pattern-tactical",
    motifIcon: "shield",
    focusAttributes: {
      strength: 86,
      endurance: 88,
      agility: 92,
      discipline: 94,
      recovery: 84,
    },
  },
  "maki-zenin": {
    slug: "maki-zenin",
    name: "Maki Zenin",
    franchise: "Jujutsu Kaisen",
    gender: "female",
    dashboardTitle: "Warrior",
    rankBadgeTitle: "Zero-Limit Fighter",
    programmeLabel: "Warrior Strength",
    motivationalMessage: "Your limits are meant to be challenged safely.",
    secondaryQuote: "Even without a shortcut, relentless training takes you to the top.",
    trainingPhilosophy:
      "Progressive strength, explosive power, functional movement patterns, and athletic mobility.",
    primaryHex: "#3b82f6",
    primaryRgb: "59, 130, 246",
    secondaryHex: "#60a5fa",
    secondaryRgb: "96, 165, 250",
    backdropCss:
      "radial-gradient(ellipse 70% 55% at 16% 18%, rgba(37, 99, 235, 0.34), transparent 62%), radial-gradient(ellipse 55% 45% at 86% 78%, rgba(30, 58, 138, 0.30), transparent 60%), #03060f",
    panelBg: "rgba(8, 14, 30, 0.86)",
    accentGradientCss: "linear-gradient(90deg, #1d4ed8 0%, #3b82f6 60%, #93c5fd 100%)",
    panelStyle: "sharp",
    effectType: "cobalt-blades",
    characterArtwork: "/images/characters/maki-zenin.png",
    portraitArtwork: "/images/awakening/maki-zenin.jpg",
    surfacePattern: "theme-pattern-cobalt",
    motifIcon: "target",
    focusAttributes: {
      strength: 92,
      endurance: 84,
      agility: 88,
      discipline: 90,
      recovery: 80,
    },
  },
  "nobara-kugisaki": {
    slug: "nobara-kugisaki",
    name: "Nobara Kugisaki",
    franchise: "Jujutsu Kaisen",
    gender: "female",
    dashboardTitle: "Resolute",
    rankBadgeTitle: "Unshakable Spirit",
    programmeLabel: "Balanced Strength",
    motivationalMessage: "Believe in your own strength.",
    secondaryQuote: "Train on your own terms with confidence and poise.",
    trainingPhilosophy:
      "Balanced strength, coordination, cardiovascular conditioning, and mobility.",
    primaryHex: "#f43f5e",
    primaryRgb: "244, 63, 94",
    secondaryHex: "#f472b6",
    secondaryRgb: "244, 114, 182",
    backdropCss:
      "radial-gradient(ellipse 70% 52% at 18% 18%, rgba(225, 29, 72, 0.30), transparent 60%), radial-gradient(ellipse 55% 45% at 86% 78%, rgba(244, 114, 182, 0.22), transparent 60%), #0b0408",
    panelBg: "rgba(24, 10, 17, 0.86)",
    accentGradientCss: "linear-gradient(90deg, #be123c 0%, #f43f5e 55%, #f472b6 100%)",
    panelStyle: "chamfered",
    effectType: "rose-petals",
    characterArtwork: "/images/characters/nobara-kugisaki.png",
    portraitArtwork: "/images/awakening/nobara-kugisaki.jpg",
    surfacePattern: "theme-pattern-rose",
    motifIcon: "flower",
    focusAttributes: {
      strength: 80,
      endurance: 84,
      agility: 86,
      discipline: 90,
      recovery: 86,
    },
  },
  "erza-scarlet": {
    slug: "erza-scarlet",
    name: "Erza Scarlet",
    franchise: "Fairy Tail",
    gender: "female",
    dashboardTitle: "Knight",
    rankBadgeTitle: "Scarlet Vanguard",
    programmeLabel: "Knight Training",
    motivationalMessage: "Strength grows through perseverance.",
    secondaryQuote: "Real resilience is forged calmly through steady, safe effort.",
    trainingPhilosophy:
      "Progressive resistance training, muscular endurance, core stability, and conditioning.",
    primaryHex: "#ef4444",
    primaryRgb: "239, 68, 68",
    secondaryHex: "#fb923c",
    secondaryRgb: "251, 146, 60",
    backdropCss:
      "radial-gradient(ellipse 72% 52% at 18% 18%, rgba(220, 38, 38, 0.32), transparent 60%), radial-gradient(ellipse 52% 45% at 85% 22%, rgba(251, 146, 60, 0.22), transparent 60%), #0a0607",
    panelBg: "rgba(22, 13, 14, 0.88)",
    accentGradientCss: "linear-gradient(90deg, #b91c1c 0%, #ef4444 55%, #fb923c 100%)",
    panelStyle: "armor",
    effectType: "forge-armor",
    characterArtwork: "/images/characters/erza-scarlet.png",
    portraitArtwork: "/images/awakening/erza-scarlet.jpg",
    surfacePattern: "theme-pattern-armor",
    motifIcon: "award",
    focusAttributes: {
      strength: 92,
      endurance: 90,
      agility: 80,
      discipline: 95,
      recovery: 82,
    },
  },
  "android-18": {
    slug: "android-18",
    name: "Android 18",
    franchise: "Dragon Ball",
    gender: "female",
    dashboardTitle: "Perfect Control",
    rankBadgeTitle: "Precision Unit",
    programmeLabel: "Precision Conditioning",
    motivationalMessage: "Precision. Control. Progress.",
    secondaryQuote: "Measured effort, calm form, and sustainable output every session.",
    trainingPhilosophy:
      "Full-body functional strength, lower-body power, endurance, and controlled movement quality.",
    primaryHex: "#38bdf8",
    primaryRgb: "56, 189, 248",
    secondaryHex: "#e2e8f0",
    secondaryRgb: "226, 232, 240",
    backdropCss:
      "radial-gradient(ellipse 72% 52% at 16% 18%, rgba(56, 189, 248, 0.26), transparent 60%), radial-gradient(ellipse 55% 45% at 88% 82%, rgba(148, 163, 184, 0.22), transparent 62%), #04080f",
    panelBg: "rgba(10, 18, 30, 0.84)",
    accentGradientCss: "linear-gradient(90deg, #0284c7 0%, #38bdf8 60%, #e2e8f0 100%)",
    panelStyle: "tactical",
    effectType: "hud-telemetry",
    characterArtwork: "/images/characters/android-18.png",
    portraitArtwork: "/images/awakening/android-18.jpg",
    surfacePattern: "theme-pattern-telemetry",
    motifIcon: "cpu",
    focusAttributes: {
      strength: 86,
      endurance: 92,
      agility: 88,
      discipline: 92,
      recovery: 88,
    },
  },
  "yor-forger": {
    slug: "yor-forger",
    name: "Yor Forger",
    franchise: "Spy x Family",
    gender: "female",
    dashboardTitle: "Assassin",
    rankBadgeTitle: "Thorn Rose",
    programmeLabel: "Assassin Agility",
    motivationalMessage: "Grace, strength and determination.",
    secondaryQuote: "You can be composed, gentle, and unmistakably strong.",
    trainingPhilosophy:
      "Agility, balance, coordination, explosive functional power, and full-body mobility.",
    primaryHex: "#e11d48",
    primaryRgb: "225, 29, 72",
    secondaryHex: "#fda4af",
    secondaryRgb: "253, 164, 175",
    backdropCss:
      "radial-gradient(ellipse 70% 52% at 18% 18%, rgba(190, 18, 60, 0.34), transparent 60%), radial-gradient(ellipse 55% 45% at 88% 78%, rgba(136, 19, 55, 0.26), transparent 62%), #090306",
    panelBg: "rgba(21, 9, 13, 0.88)",
    accentGradientCss: "linear-gradient(90deg, #9f1239 0%, #e11d48 58%, #fda4af 100%)",
    panelStyle: "sharp",
    effectType: "crimson-petals",
    characterArtwork: "/images/characters/yor-forger.png",
    portraitArtwork: "/images/awakening/yor-forger.jpg",
    surfacePattern: "theme-pattern-assassin",
    motifIcon: "heart",
    focusAttributes: {
      strength: 84,
      endurance: 84,
      agility: 96,
      discipline: 90,
      recovery: 86,
    },
  },
  tsunade: {
    slug: "tsunade",
    name: "Tsunade",
    franchise: "Naruto",
    gender: "female",
    dashboardTitle: "Legendary Strength",
    rankBadgeTitle: "Grand Master",
    programmeLabel: "Legendary Strength",
    motivationalMessage: "Strength is earned through persistence.",
    secondaryQuote: "True strength knows when to push and when to recover.",
    trainingPhilosophy:
      "Lower-body power, core resilience, progressive resistance, and disciplined recovery.",
    primaryHex: "#eab308",
    primaryRgb: "234, 179, 8",
    secondaryHex: "#10b981",
    secondaryRgb: "16, 185, 129",
    backdropCss:
      "radial-gradient(ellipse 70% 55% at 18% 18%, rgba(234, 179, 8, 0.26), transparent 60%), radial-gradient(ellipse 58% 48% at 85% 78%, rgba(16, 185, 129, 0.24), transparent 62%), #0b0804",
    panelBg: "rgba(24, 18, 9, 0.86)",
    accentGradientCss: "linear-gradient(90deg, #a16207 0%, #eab308 55%, #10b981 100%)",
    panelStyle: "armor",
    effectType: "chakra-diamonds",
    characterArtwork: "/images/characters/tsunade.png",
    portraitArtwork: "/images/awakening/tsunade.jpg",
    surfacePattern: "theme-pattern-chakra",
    motifIcon: "gem",
    focusAttributes: {
      strength: 95,
      endurance: 86,
      agility: 78,
      discipline: 92,
      recovery: 94,
    },
  },
  "rukia-kuchiki": {
    slug: "rukia-kuchiki",
    name: "Rukia Kuchiki",
    franchise: "Bleach",
    gender: "female",
    dashboardTitle: "Ice Warrior",
    rankBadgeTitle: "Frost Sentinel",
    programmeLabel: "Ice Warrior Endurance",
    motivationalMessage: "Discipline creates lasting strength.",
    secondaryQuote: "Calm focus, steady breath, and enduring grace under effort.",
    trainingPhilosophy:
      "Cardiovascular endurance, mobility, flexibility, balance, and sustainable strength.",
    primaryHex: "#7dd3fc",
    primaryRgb: "125, 211, 252",
    secondaryHex: "#e0f2fe",
    secondaryRgb: "224, 242, 254",
    backdropCss:
      "radial-gradient(ellipse 72% 55% at 18% 18%, rgba(125, 211, 252, 0.28), transparent 60%), radial-gradient(ellipse 55% 48% at 85% 78%, rgba(56, 189, 248, 0.20), transparent 60%), #040916",
    panelBg: "rgba(10, 20, 42, 0.72)",
    accentGradientCss: "linear-gradient(90deg, #0284c7 0%, #7dd3fc 60%, #e0f2fe 100%)",
    panelStyle: "frosted",
    effectType: "ice-crystals",
    characterArtwork: "/images/characters/rukia-kuchiki.png",
    portraitArtwork: "/images/awakening/rukia-kuchiki.jpg",
    surfacePattern: "theme-pattern-ice",
    motifIcon: "snowflake",
    focusAttributes: {
      strength: 76,
      endurance: 92,
      agility: 90,
      discipline: 94,
      recovery: 92,
    },
  },
};

export const ALL_DASHBOARD_THEMES: readonly CharacterDashboardTheme[] =
  Object.values(CHARACTER_DASHBOARD_THEMES);

export function getCharacterDashboardTheme(
  slug: string | null | undefined,
): CharacterDashboardTheme {
  if (slug && slug in CHARACTER_DASHBOARD_THEMES) {
    return CHARACTER_DASHBOARD_THEMES[slug as CharacterSlug];
  }
  return CHARACTER_DASHBOARD_THEMES["sung-jin-woo"];
}

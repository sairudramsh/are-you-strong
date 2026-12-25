import { FEMALE_CHARACTERS } from "./female-characters";

export type CharacterGenderLibrary = "male" | "female";

export type CharacterSlug =
  | "sung-jin-woo"
  | "baki-hanma"
  | "toji-fushiguro"
  | "saitama"
  | "roronoa-zoro"
  | "izuku-midoriya"
  | "mikasa-ackerman"
  | "maki-zenin"
  | "nobara-kugisaki"
  | "erza-scarlet"
  | "android-18"
  | "yor-forger"
  | "tsunade"
  | "rukia-kuchiki";

export type CharacterDifficulty = "Beginner friendly" | "Intermediate" | "Hard";
export type ProgrammeDifficulty = "Beginner" | "Intermediate" | "Advanced";

export interface SplitDay {
  day: string;
  focus: string;
  notes: string;
}

export interface CharacterEmphasis {
  strength: number;
  endurance: number;
  agility: number;
  core: number;
  mobility: number;
}

export interface ProfileAttribute {
  label: string;
  value: number;
}

export interface CharacterProfile {
  slug: CharacterSlug;
  /** Optional on existing male entries (defaults to "male"). */
  genderLibrary?: CharacterGenderLibrary;
  codeName: string;
  name: string;
  franchise: string;
  archetype: string;
  emphasisSummary: string;
  programmeIdentity: string;
  difficulty: CharacterDifficulty;
  programmeDifficulty: ProgrammeDifficulty;
  difficultyLevel: number;
  accentHex: string;
  accentRgb: string;
  accentGradient: string;
  badgeClass: string;
  /** Database slot for future licensed artwork. Null until supplied in Supabase. */
  imagePath: string | null;
  /** Local original silhouette asset path (safe placeholder; replaceable with licensed art). */
  artworkPath: string;
  introduction: string;
  physiqueInspiration: string;
  athleticTraits: string[];
  trainingPhilosophy: string;
  weeklySplit: SplitDay[];
  signatureFocus: string[];
  /** Programme emphasis profile (0-100 scale, not fictional canon stats). */
  emphasis: CharacterEmphasis;
  /** Character-specific 4-bar attribute display shown ONLY after selection. */
  profileAttributes: readonly ProfileAttribute[];
  awakeningLines: string[];
  awakeningPrompt: string;
  awakeningAcceptLine: string;
  questTitleExample: string;
}

export const CHARACTERS: readonly CharacterProfile[] = [
  {
    slug: "sung-jin-woo",
    codeName: "SHADOW_HUNTER",
    name: "Sung Jin-Woo",
    franchise: "Solo Leveling",
    archetype: "Shadow Monarch Path",
    emphasisSummary: "Lean muscle, functional strength, conditioning",
    programmeIdentity: "Progressive full body and conditioning",
    difficulty: "Intermediate",
    programmeDifficulty: "Intermediate",
    difficultyLevel: 3,
    accentHex: "#a855f7",
    accentRgb: "168, 85, 247",
    accentGradient: "from-purple-500/35 via-violet-600/20 to-indigo-900/40",
    badgeClass: "border-purple-400/50 bg-purple-500/15 text-purple-200",
    imagePath: "/images/characters/sung-jin-woo.png",
    artworkPath: "/images/characters/sung-jin-woo.png",
    introduction:
      "Built for those starting from the bottom who refuse to stay there. Steady daily volume, disciplined progression, and calm composure under fatigue.",
    physiqueInspiration:
      "V-tapered, athletic, lean frame with sharp shoulder definition, functional core density, and high work capacity.",
    athleticTraits: [
      "Balanced strength-to-weight ratio",
      "Repeatable conditioning output",
      "High session consistency",
      "Full-body movement control",
    ],
    trainingPhilosophy:
      "Treat every session like a daily quest you can finish cleanly. Progress in small, earned increments after your targets and form are locked in.",
    weeklySplit: [
      { day: "Day 1", focus: "Full Body A + Core", notes: "Compound push, hinge, carry, trunk stability" },
      { day: "Day 2", focus: "Zone-2 Conditioning + Mobility", notes: "Steady aerobic engine and hip/thoracic flow" },
      { day: "Day 3", focus: "Full Body B + Pull", notes: "Rowing, vertical pull, squat pattern, posture" },
      { day: "Day 4", focus: "Active Recovery", notes: "Light walk, stretching, joint decompression" },
      { day: "Day 5", focus: "Full Body C + Power Finish", notes: "Controlled tempo lifts + short intervals" },
      { day: "Day 6", focus: "Metabolic Conditioning", notes: "Timed circuits scaled to experience level" },
      { day: "Day 7", focus: "Rest Day", notes: "Full recovery — never penalised" },
    ],
    signatureFocus: ["Progressive overload", "Balanced full-body splits", "Aerobic engine"],
    emphasis: { strength: 78, endurance: 84, agility: 74, core: 82, mobility: 72 },
    profileAttributes: [
      { label: "Strength", value: 82 },
      { label: "Endurance", value: 86 },
      { label: "Agility", value: 78 },
      { label: "Discipline", value: 92 },
    ],
    awakeningLines: [
      "PLAYER DETECTED",
      "ARE YOU READY?",
      "YOUR JOURNEY TOWARDS BECOMING STRONGER BEGINS HERE.",
    ],
    awakeningPrompt: "AWAKENING QUEST: Will you accept the challenge?",
    awakeningAcceptLine:
      "CONGRATULATIONS, PLAYER. YOUR TRAINING JOURNEY HAS BEGUN.",
    questTitleExample: "DAILY QUEST: SHADOW HUNTER, DAY 01",
  },
  {
    slug: "baki-hanma",
    codeName: "APEX_GRAPPLER",
    name: "Baki Hanma",
    franchise: "Baki",
    archetype: "Combat Conditioning Path",
    emphasisSummary: "Muscle, explosive strength, combat conditioning",
    programmeIdentity: "Strength, power and boxing rounds",
    difficulty: "Hard",
    programmeDifficulty: "Advanced",
    difficultyLevel: 5,
    accentHex: "#f43f5e",
    accentRgb: "244, 63, 94",
    accentGradient: "from-rose-500/35 via-red-600/20 to-slate-950/45",
    badgeClass: "border-rose-400/50 bg-rose-500/15 text-rose-200",
    imagePath: "/images/characters/baki-hanma.png",
    artworkPath: "/images/characters/baki-hanma.png",
    introduction:
      "For lifters drawn to explosive output, dense musculature, and combat-ready lungs. Heavy focus on power pairing and structured boxing-style round work.",
    physiqueInspiration:
      "Compact, muscular, coiled athletic build emphasizing explosive hips, thick upper back, and responsive footwork.",
    athleticTraits: [
      "Explosive rate of force",
      "Round-based anaerobic stamina",
      "Rotational core bracing",
      "Upper-body pulling power",
    ],
    trainingPhilosophy:
      "Intensity without ego. Pair crisp explosive reps with controlled strength work, then test your composure through timed shadowboxing and conditioning rounds.",
    weeklySplit: [
      { day: "Day 1", focus: "Upper Strength & Explosive Push", notes: "Heavy press, row, plyometric push variations" },
      { day: "Day 2", focus: "Boxing Rounds + Footwork", notes: "Structured work/rest rounds and core drills" },
      { day: "Day 3", focus: "Lower Power & Hinge", notes: "Squat/hinge strength paired with crisp jumps" },
      { day: "Day 4", focus: "Mobility & Recovery", notes: "Shoulders, hips, neck comfort, light walk" },
      { day: "Day 5", focus: "Full-Body Combat Strength", notes: "Pulls, carries, rotational power, grip" },
      { day: "Day 6", focus: "Interval Conditioning", notes: "Short high-effort bouts with full rest control" },
      { day: "Day 7", focus: "Rest Day", notes: "Full recovery — never penalised" },
    ],
    signatureFocus: ["Explosive strength", "Boxing rounds", "Dense hypertrophy"],
    emphasis: { strength: 90, endurance: 78, agility: 80, core: 86, mobility: 68 },
    profileAttributes: [
      { label: "Strength", value: 92 },
      { label: "Explosive Power", value: 94 },
      { label: "Combat Conditioning", value: 88 },
      { label: "Endurance", value: 80 },
    ],
    awakeningLines: [
      "COMBATANT PROFILE INITIALISED",
      "THE ARENA DOES NOT REWARD HESITATION.",
      "FORGE POWER THAT ANSWERS WHEN CALLED.",
    ],
    awakeningPrompt: "CHALLENGE ACCEPTED: Step into Round 01?",
    awakeningAcceptLine: "THE BELL HAS RUNG. YOUR CONDITIONING ARC BEGINS.",
    questTitleExample: "DAILY QUEST: APEX GRAPPLER, DAY 01",
  },
  {
    slug: "toji-fushiguro",
    codeName: "ZERO_RESTRICTION",
    name: "Toji Fushiguro",
    franchise: "Jujutsu Kaisen",
    archetype: "Physical Dominance Path",
    emphasisSummary: "Power, agility, functional strength",
    programmeIdentity: "Heavy compounds, sprints, agility",
    difficulty: "Hard",
    programmeDifficulty: "Advanced",
    difficultyLevel: 4,
    accentHex: "#6366f1",
    accentRgb: "99, 102, 241",
    accentGradient: "from-indigo-500/35 via-blue-600/20 to-slate-950/45",
    badgeClass: "border-indigo-400/50 bg-indigo-500/15 text-indigo-200",
    imagePath: "/images/characters/toji-fushiguro.png",
    artworkPath: "/images/characters/toji-fushiguro.png",
    introduction:
      "Pure physical craft with zero shortcuts. Built around crisp heavy compounds, acceleration mechanics, and rapid change-of-direction conditioning.",
    physiqueInspiration:
      "Broad-shouldered, dense, athletic sprinter-lifter frame with high upper-back thickness and low wasted motion.",
    athleticTraits: [
      "Maximal compound strength",
      "Acceleration and sprint mechanics",
      "Lateral agility and deceleration",
      "High-tension core control",
    ],
    trainingPhilosophy:
      "Every movement should feel sharp, deliberate, and athletic. Prioritise quality rest between heavy sets and sprints rather than chasing pointless exhaustion.",
    weeklySplit: [
      { day: "Day 1", focus: "Heavy Lower + Acceleration", notes: "Squat/deadlift focus + short sprint mechanics" },
      { day: "Day 2", focus: "Heavy Upper Push / Pull", notes: "Weighted pulls, presses, broad back work" },
      { day: "Day 3", focus: "Agility & Elasticity", notes: "Change of direction, lateral bounds, mobility" },
      { day: "Day 4", focus: "Active Recovery", notes: "Easy walk, posterior-chain decompression" },
      { day: "Day 5", focus: "Power Compound & Carries", notes: "Explosive hinge, loaded carries, trunk bracing" },
      { day: "Day 6", focus: "Sprint Conditioning + Mobility", notes: "Quality sprint intervals + hip opening" },
      { day: "Day 7", focus: "Rest Day", notes: "Full recovery — never penalised" },
    ],
    signatureFocus: ["Heavy compounds", "Sprint mechanics", "Agility drills"],
    emphasis: { strength: 92, endurance: 72, agility: 92, core: 80, mobility: 70 },
    profileAttributes: [
      { label: "Functional Strength", value: 92 },
      { label: "Agility", value: 90 },
      { label: "Speed", value: 88 },
      { label: "Athletic Conditioning", value: 84 },
    ],
    awakeningLines: [
      "LIMITERS OFFLINE",
      "NO SHORTCUTS. NO EXCUSES.",
      "PURE PHYSICAL OUTPUT STARTS TODAY.",
    ],
    awakeningPrompt: "PROTOCOL READY: Commit to the heavy path?",
    awakeningAcceptLine: "RESTRICTIONS LIFTED. EXECUTE YOUR FIRST SESSION.",
    questTitleExample: "DAILY QUEST: ZERO RESTRICTION, DAY 01",
  },
  {
    slug: "saitama",
    codeName: "BROKEN_LIMITER",
    name: "Saitama",
    franchise: "One Punch Man",
    archetype: "Unbreakable Consistency Path",
    emphasisSummary: "Foundation, cardio, consistency",
    programmeIdentity: "Simple bodyweight and running base",
    difficulty: "Beginner friendly",
    programmeDifficulty: "Beginner",
    difficultyLevel: 2,
    accentHex: "#facc15",
    accentRgb: "250, 204, 21",
    accentGradient: "from-amber-400/30 via-yellow-500/18 to-slate-950/45",
    badgeClass: "border-amber-300/50 bg-amber-400/15 text-amber-200",
    imagePath: "/images/characters/saitama.png",
    artworkPath: "/images/characters/saitama.png",
    introduction:
      "Inspired by the power of showing up every single week. Clean, approachable bodyweight fundamentals paired with progressive running and cardio — never extreme or reckless.",
    physiqueInspiration:
      "Lean, durable everyday athlete built for effortless stamina, clean posture, and bulletproof consistency.",
    athleticTraits: [
      "Sustainable daily habit loop",
      "Progressive aerobic base",
      "Bodyweight push, squat, and core mastery",
      "Low-barrier equipment requirements",
    ],
    trainingPhilosophy:
      "Complexity is optional; consistency is everything. This programme never copies fictional daily punishment routines — volume scales safely to your actual level and recovery.",
    weeklySplit: [
      { day: "Day 1", focus: "Bodyweight Foundations A", notes: "Push, squat, row substitute, trunk hold" },
      { day: "Day 2", focus: "Easy Run / Brisk Walk Base", notes: "Conversation-pace aerobic building" },
      { day: "Day 3", focus: "Bodyweight Foundations B + Core", notes: "Unilateral legs, upper endurance, plank flow" },
      { day: "Day 4", focus: "Rest / Light Mobility", notes: "Gentle joint flow — recovery first" },
      { day: "Day 5", focus: "Full-Body Endurance Circuit", notes: "Scaled rounds with clean tempo" },
      { day: "Day 6", focus: "Progressive Cardio Session", notes: "Steady distance or walk-jog progression" },
      { day: "Day 7", focus: "Rest Day", notes: "Full recovery — never penalised" },
    ],
    signatureFocus: ["Beginner-friendly base", "Running endurance", "Zero-equipment ready"],
    emphasis: { strength: 62, endurance: 94, agility: 68, core: 78, mobility: 76 },
    profileAttributes: [
      { label: "Foundational Strength", value: 72 },
      { label: "Stamina", value: 92 },
      { label: "Endurance", value: 94 },
      { label: "Consistency", value: 98 },
    ],
    awakeningLines: [
      "ORDINARY BEGINNINGS. EXTRAORDINARY DISCIPLINE.",
      "THE SECRET IS NEVER COMPLICATED.",
      "SHOW UP. BUILD THE BASE. REPEAT.",
    ],
    awakeningPrompt: "DAILY HABIT CHECK: Ready to start simple and stay consistent?",
    awakeningAcceptLine: "SYSTEM LOGGED. YOUR CONSISTENCY STREAK STARTS AT DAY 01.",
    questTitleExample: "DAILY QUEST: BROKEN LIMITER, DAY 01",
  },
  {
    slug: "roronoa-zoro",
    codeName: "IRON_BLADE",
    name: "Roronoa Zoro",
    franchise: "One Piece",
    archetype: "Iron Discipline Path",
    emphasisSummary: "Strength, grip, core",
    programmeIdentity: "Pulling, carries, rotation and core",
    difficulty: "Hard",
    programmeDifficulty: "Advanced",
    difficultyLevel: 4,
    accentHex: "#10b981",
    accentRgb: "16, 185, 129",
    accentGradient: "from-emerald-500/35 via-teal-600/20 to-slate-950/45",
    badgeClass: "border-emerald-400/50 bg-emerald-500/15 text-emerald-200",
    imagePath: "/images/characters/roronoa-zoro.png",
    artworkPath: "/images/characters/roronoa-zoro.png",
    introduction:
      "Resilience forged through heavy pulling, iron grip endurance, loaded carries, and unshakeable rotational core strength.",
    physiqueInspiration:
      "Broad, thick-backed, forearm-dominant frame with grounded lower-body stability and anti-rotation core power.",
    athleticTraits: [
      "Relentless grip and forearm stamina",
      "Heavy horizontal and vertical pulling",
      "Anti-rotation and rotational core",
      "Loaded carry mental toughness",
    ],
    trainingPhilosophy:
      "A strong core and grip transfer into every lift you touch. Build patience under heavy loads, respect your recovery, and keep every rep uncompromising.",
    weeklySplit: [
      { day: "Day 1", focus: "Pulling Strength & Grip", notes: "Weighted/assisted pull-ups, heavy rows, hangs" },
      { day: "Day 2", focus: "Lower Stability & Carries", notes: "Squat/split squat focus + farmer/suitcase carries" },
      { day: "Day 3", focus: "Rotational Core & Upper Push", notes: "Anti-rotation holds, controlled chops, overhead work" },
      { day: "Day 4", focus: "Mobility & Recovery", notes: "Forearms, wrists, shoulders, thoracic rotation" },
      { day: "Day 5", focus: "Posterior Chain & Pulling", notes: "Hinge patterns, rows, rear-delt durability" },
      { day: "Day 6", focus: "Grip & Work Capacity", notes: "Timed carry medley + core endurance" },
      { day: "Day 7", focus: "Rest Day", notes: "Full recovery — never penalised" },
    ],
    signatureFocus: ["Grip & forearms", "Loaded carries", "Rotational core"],
    emphasis: { strength: 90, endurance: 76, agility: 64, core: 94, mobility: 66 },
    profileAttributes: [
      { label: "Strength", value: 90 },
      { label: "Endurance", value: 80 },
      { label: "Core Stability", value: 95 },
      { label: "Resilience", value: 94 },
    ],
    awakeningLines: [
      "STANCE VERIFIED",
      "ENDURE THE LOAD. CONTROL THE CORE.",
      "NOTHING IS EARNED WITHOUT DISCIPLINE.",
    ],
    awakeningPrompt: "OATH OF IRON: Will you hold the line every week?",
    awakeningAcceptLine: "DISCIPLINE ACKNOWLEDGED. YOUR GRIP & CORE ARC BEGINS.",
    questTitleExample: "DAILY QUEST: IRON BLADE, DAY 01",
  },
  {
    slug: "izuku-midoriya",
    codeName: "RISING_VECTOR",
    name: "Izuku Midoriya",
    franchise: "My Hero Academia",
    archetype: "Full-Spectrum Athlete Path",
    emphasisSummary: "All-round athleticism, mobility",
    programmeIdentity: "Skill progressions and mobility",
    difficulty: "Intermediate",
    programmeDifficulty: "Intermediate",
    difficultyLevel: 3,
    accentHex: "#06b6d4",
    accentRgb: "6, 182, 212",
    accentGradient: "from-cyan-500/35 via-sky-600/20 to-slate-950/45",
    badgeClass: "border-cyan-400/50 bg-cyan-500/15 text-cyan-200",
    imagePath: "/images/characters/izuku-midoriya.png",
    artworkPath: "/images/characters/izuku-midoriya.png",
    introduction:
      "Designed for learners who love measurable skill trees, joint mobility, and resilient all-round athleticism — advancing deliberately so your body stays ready for more.",
    physiqueInspiration:
      "Well-proportioned, mobile, springy athlete capable of clean bodyweight control, balanced strength, and injury-resilient joints.",
    athleticTraits: [
      "Progressive skill acquisition",
      "Full-range joint mobility",
      "Balanced leg drive and landing control",
      "Methodical self-tracking mindset",
    ],
    trainingPhilosophy:
      "Master the basics before adding intensity. Document every step, respect joint feedback, and celebrate small measurable breakthroughs.",
    weeklySplit: [
      { day: "Day 1", focus: "Lower Control & Landing Mechanics", notes: "Single-leg balance, squat mastery, ankle/hip prep" },
      { day: "Day 2", focus: "Upper Skill Progression", notes: "Scapular control, push/pull progressions, core" },
      { day: "Day 3", focus: "Dedicated Mobility & Flow", notes: "Active end-range mobility and breathing work" },
      { day: "Day 4", focus: "Active Recovery", notes: "Light walk, posture reset, tissue care" },
      { day: "Day 5", focus: "All-Round Athletic Session", notes: "Tempo compounds, agility hops, controlled cardio" },
      { day: "Day 6", focus: "Skill Review & Core Stability", notes: "Form practice, hand/hip control, light engine work" },
      { day: "Day 7", focus: "Rest Day", notes: "Full recovery — never penalised" },
    ],
    signatureFocus: ["Skill progressions", "Mobility & joint health", "Balanced athleticism"],
    emphasis: { strength: 74, endurance: 80, agility: 84, core: 80, mobility: 95 },
    profileAttributes: [
      { label: "Strength", value: 76 },
      { label: "Agility", value: 86 },
      { label: "Endurance", value: 82 },
      { label: "Athletic Performance", value: 92 },
    ],
    awakeningLines: [
      "ANALYSIS COMPLETE",
      "EVERY MASTER STARTED AS A BEGINNER.",
      "BUILD YOUR BODY TO HANDLE YOUR AMBITION.",
    ],
    awakeningPrompt: "TRAINING LOG 01: Accept your foundational progression?",
    awakeningAcceptLine: "LOG INITIALISED. CONTROL, MOBILITY, AND GROWTH START NOW.",
    questTitleExample: "DAILY QUEST: RISING VECTOR, DAY 01",
  },
] as const;

export { FEMALE_CHARACTERS };

export const ALL_CHARACTERS: readonly CharacterProfile[] = [
  ...CHARACTERS,
  ...FEMALE_CHARACTERS,
];

export function getCharactersByLibrary(
  library: "male" | "female" | "all",
): readonly CharacterProfile[] {
  if (library === "female") return FEMALE_CHARACTERS;
  if (library === "all") return ALL_CHARACTERS;
  return CHARACTERS;
}

export function getCharacterBySlug(slug: string): CharacterProfile | undefined {
  return ALL_CHARACTERS.find((character) => character.slug === slug);
}

export const DIFFICULTY_STYLES: Record<CharacterDifficulty, string> = {
  "Beginner friendly": "border-emerald-400/40 bg-emerald-500/10 text-emerald-300",
  Intermediate: "border-sky-400/40 bg-sky-500/10 text-sky-300",
  Hard: "border-rose-400/40 bg-rose-500/10 text-rose-300",
};

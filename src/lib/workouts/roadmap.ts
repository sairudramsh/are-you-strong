import type { CharacterSlug } from "../characters";
import type { ExerciseDifficulty } from "./exercises";
import { FEMALE_ROADMAP_BLUEPRINTS } from "./female-roadmaps";

export type BodyTendency = "hard_gainer" | "easy_gainer" | "fluctuating" | null;

export interface RoadmapInput {
  characterSlug: CharacterSlug;
  experienceLevel: ExerciseDifficulty;
  heightCm?: number | null;
  weightKg?: number | null;
  goals?: string[];
  primaryGoal?: string | null;
  bodyTendency?: BodyTendency;
  equipmentPrimary: string[];
  homeEquipmentDetails?: string[];
  minutesPerDay: number;
  trainingDaysCount: number;
  hasLimitations?: boolean;
  medicalClearanceRequired?: boolean;
  medicalClearanceConfirmed?: boolean;
}

export interface TimelineFactor {
  label: string;
  deltaMonths: number;
  note: string;
}

export interface PhaseBlueprint {
  phaseNumber: number;
  title: string;
  weightRatio: number; // relative share of total months (sums to 1.0)
  focus: string;
  effortRange: string;
  volumeLabel: string;
  physiqueTarget: string;
  checkpoint: string;
  gymProgression: string;
  homeProgression: string;
  bodyweightProgression: string;
}

export interface CharacterRoadmapBlueprint {
  characterSlug: CharacterSlug;
  arcTitle: string;
  /** Baseline months for an intermediate lifter training 4–5 days/wk, 45–60 min/session */
  baseMonthsIntermediate: number;
  finalGoalSummary: string;
  phases: readonly [
    PhaseBlueprint,
    PhaseBlueprint,
    PhaseBlueprint,
    PhaseBlueprint,
  ];
}

export interface GeneratedRoadmapPhase {
  phaseNumber: number;
  title: string;
  startMonth: number;
  endMonth: number;
  durationMonths: number;
  focus: string;
  effortRange: string;
  volumeLabel: string;
  physiqueTarget: string;
  checkpoint: string;
  progressionStrategy: string;
  nutritionNote: string;
}

export interface GeneratedRoadmapMonth {
  monthNumber: number;
  phaseNumber: number;
  phaseTitle: string;
  focus: string;
  effortTarget: string;
  volumeMultiplier: string;
  estimatedWeeklyMinutes: number;
  keyProgression: string;
  checkpoint: string;
  deloadNote: string;
  nutritionFocus: string;
}

export interface GeneratedCharacterRoadmap {
  characterSlug: CharacterSlug;
  arcTitle: string;
  estimatedMonths: number;
  rangeMinMonths: number;
  rangeMaxMonths: number;
  totalPhases: number;
  finalGoalSummary: string;
  bmi: number | null;
  bmiCategoryNote: string;
  factors: TimelineFactor[];
  equipmentTierLabel: string;
  honestyDisclaimer: string;
  gentleRampActive: boolean;
  phases: GeneratedRoadmapPhase[];
  months: GeneratedRoadmapMonth[];
}

export const CHARACTER_ROADMAP_BLUEPRINTS: readonly CharacterRoadmapBlueprint[] = [
  {
    characterSlug: "sung-jin-woo",
    arcTitle: "Shadow Monarch Hybrid Arc",
    baseMonthsIntermediate: 12,
    finalGoalSummary:
      "Lean, V-tapered athletic physique with high work capacity, crisp pull-up & push-up strength, and durable Zone-2 conditioning.",
    phases: [
      {
        phaseNumber: 1,
        title: "Daily Quest Foundation",
        weightRatio: 0.2,
        focus: "Lock in exercise technique, balanced full-body habits, and consistent aerobic base.",
        effortRange: "RPE 6–7/10",
        volumeLabel: "Base Volume (1.0×)",
        physiqueTarget: "Sharper posture, steady energy, and joint readiness across all movement patterns.",
        checkpoint: "Complete 90% of scheduled sessions for 4 consecutive weeks with pain-free technique.",
        gymProgression: "Add 1–2 clean reps per set before bumping dumbbell/cable load by 2.5 kg.",
        homeProgression: "Use slower 3-second lowering tempo and add band tension as reps climb.",
        bodyweightProgression: "Progress incline → full push-ups and deepen controlled squats.",
      },
      {
        phaseNumber: 2,
        title: "Lean Strength & Back Width",
        weightRatio: 0.3,
        focus: "Build upper-back, shoulder, and leg strength while steadily lifting weekly volume.",
        effortRange: "RPE 7–8/10",
        volumeLabel: "Build Volume (1.15×)",
        physiqueTarget: "Noticeable shoulder framing, firmer chest/lats, and stronger lower-body base.",
        checkpoint: "8+ strict pull-ups (or inverted rows), 20+ clean push-ups, and 60s plank hold.",
        gymProgression: "Progress goblet/split squats, rows, and overhead presses via double progression.",
        homeProgression: "Move to heavier dumbbell pairs, weighted backpacks, or tighter band tension.",
        bodyweightProgression: "Advance to decline push-ups, archer progressions, and Bulgarian split squats.",
      },
      {
        phaseNumber: 3,
        title: "Hybrid Conditioning & Definition",
        weightRatio: 0.3,
        focus: "Pair dense hypertrophy sessions with Zone-2 runs and sharp metabolic circuits.",
        effortRange: "RPE 7.5–8.5/10",
        volumeLabel: "Peak Build (1.25×)",
        physiqueTarget: "Athletic V-taper silhouette with visible core bracing and repeatable stamina.",
        checkpoint: "35 min unbroken Zone-2 jog + 12+ strict chin-ups or equivalent pulling sets.",
        gymProgression: "Add tempo pauses on compounds and shave 10–15s off conditioning rests.",
        homeProgression: "Superset pushing + core circuits while holding strict form.",
        bodyweightProgression: "Increase circuit density and add single-leg lunge/carry variations.",
      },
      {
        phaseNumber: 4,
        title: "Monarch Mastery & Recomposition",
        weightRatio: 0.2,
        focus: "Consolidate lean mass, peak conditioning, and sustainable maintenance rhythm.",
        effortRange: "RPE 7–8.5/10",
        volumeLabel: "Consolidation (1.1×)",
        physiqueTarget: "Balanced, agile, lean athletic build you can maintain year-round.",
        checkpoint: "Sustain target strength reps at controlled bodyweight with fast post-workout recovery.",
        gymProgression: "Wave load every 3 weeks with a mandatory deload on Week 4.",
        homeProgression: "Rotate movement variations every 6–8 weeks to stay challenged.",
        bodyweightProgression: "Maintain full-range tempo mastery and challenge endurance benchmarks.",
      },
    ],
  },
  {
    characterSlug: "baki-hanma",
    arcTitle: "Apex Grappler Combat Arc",
    baseMonthsIntermediate: 16,
    finalGoalSummary:
      "Compact, muscular, explosive build with thick upper back, dense core armor, and multi-round combat conditioning.",
    phases: [
      {
        phaseNumber: 1,
        title: "Fighter Structural Armor",
        weightRatio: 0.2,
        focus: "Bulletproof shoulders, wrists, hips, and trunk before pushing explosive output.",
        effortRange: "RPE 6.5–7.5/10",
        volumeLabel: "Base Volume (1.0×)",
        physiqueTarget: "Tighter trunk stability, resilient joints, and cleaner push/pull mechanics.",
        checkpoint: "4 crisp 3-min shadowboxing rounds + pain-free dipping/rowing mechanics.",
        gymProgression: "Build controlled barbell bench & row technique with crisp bar speed.",
        homeProgression: "Focus on explosive concentric, 3s eccentric dumbbell rows and presses.",
        bodyweightProgression: "Master hollow-body holds, diamond push-ups, and clean jump-rope rhythm.",
      },
      {
        phaseNumber: 2,
        title: "Upper Density & Power Pairing",
        weightRatio: 0.3,
        focus: "Drive upper-body muscle thickness alongside crisp hip-hinge explosiveness.",
        effortRange: "RPE 7.5–8.5/10",
        volumeLabel: "Build Volume (1.2×)",
        physiqueTarget: "Thicker lats, chest, arms, and stronger athletic hip drive.",
        checkpoint: "10+ clean dips & chin-ups, crisp kettlebell swings, and 5×3-min boxing rounds.",
        gymProgression: "Pair heavy strength sets (6–10 reps) with crisp accessory volume.",
        homeProgression: "Push higher reps with shorter rests and heavier carry/row implements.",
        bodyweightProgression: "Elevate plyo/explosive push-ups and single-leg hip power drills.",
      },
      {
        phaseNumber: 3,
        title: "Combat Engine & Anaerobic Capacity",
        weightRatio: 0.3,
        focus: "Build dense fighter conditioning, hanging core strength, and grip endurance.",
        effortRange: "RPE 8–8.5/10",
        volumeLabel: "Peak Volume (1.3×)",
        physiqueTarget: "Coiled, muscular combat physique with high repeat-effort power.",
        checkpoint: "6×3-min high-output shadowboxing rounds + 12 hanging leg raises unbroken.",
        gymProgression: "Introduce weighted pull-up progressions and heavier farmer carries.",
        homeProgression: "Combine timed round intervals with dense strength supersets.",
        bodyweightProgression: "High-cadence footwork + unbroken calisthenics endurance sets.",
      },
      {
        phaseNumber: 4,
        title: "Grappler Peak & Durability",
        weightRatio: 0.2,
        focus: "Refine strength-to-speed ratio while protecting recovery and connective tissue.",
        effortRange: "RPE 7.5–8.5/10",
        volumeLabel: "Consolidation (1.15×)",
        physiqueTarget: "Muscular, responsive, athletic fighter frame built for longevity.",
        checkpoint: "Repeat peak round & strength benchmarks cleanly with zero joint flare-ups.",
        gymProgression: "Periodize 3-week heavy waves followed by Week-4 recovery deloads.",
        homeProgression: "Maintain peak density while rotating explosive accessory angles.",
        bodyweightProgression: "Cycle high-tempo rounds with slower high-tension strength blocks.",
      },
    ],
  },
  {
    characterSlug: "toji-fushiguro",
    arcTitle: "Zero Restriction Heavy & Agile Arc",
    baseMonthsIntermediate: 18,
    finalGoalSummary:
      "Wide, muscular, low-body-fat power frame combining heavy compound strength with sharp sprint & agility mechanics.",
    phases: [
      {
        phaseNumber: 1,
        title: "Heavy Compound Mechanics",
        weightRatio: 0.2,
        focus: "Build neutral-spine bracing, squat/hinge depth, and hip elasticity.",
        effortRange: "RPE 6.5–7.5/10",
        volumeLabel: "Base Volume (1.0×)",
        physiqueTarget: "Solid base stability, better hip mobility, and strong bracing habits.",
        checkpoint: "Clean controlled squat, RDL, and pull-up patterns across full range.",
        gymProgression: "Dial in barbell back squat, bench, and deadlift setup before loading up.",
        homeProgression: "Master loaded Bulgarian split squats, heavy goblet squats, and RDLs.",
        bodyweightProgression: "Build pistol-squat prep, deep pull-ups, and brisk footwork drills.",
      },
      {
        phaseNumber: 2,
        title: "Maximal Strength & Shoulder Frame",
        weightRatio: 0.3,
        focus: "Prioritise heavy compound progression across upper back, chest, and posterior chain.",
        effortRange: "RPE 7.5–8.5/10",
        volumeLabel: "Strength Build (1.2×)",
        physiqueTarget: "Noticeably broader upper back, thicker arms, and powerful legs.",
        checkpoint: "Consistent strength gains across squats, hinges, presses, and weighted pulls.",
        gymProgression: "Add 2.5 kg to lower/upper compounds when all target reps stay crisp.",
        homeProgression: "Use unilateral slow-eccentric work and added resistance bands/packs.",
        bodyweightProgression: "Advance to weighted/slow-tempo pull-ups, dips, and split squats.",
      },
      {
        phaseNumber: 3,
        title: "Agility, Carries & Power Trim",
        weightRatio: 0.3,
        focus: "Layer sprint strides, heavy carries, and elastic jump-rope footwork onto strength.",
        effortRange: "RPE 8–8.5/10",
        volumeLabel: "Power Peak (1.25×)",
        physiqueTarget: "Lean, dense, imposing frame moving effortlessly with athletic speed.",
        checkpoint: "Strong heavy carries (40m+) + crisp relaxed sprint strides + 4×10+ pulls.",
        gymProgression: "Hold heavy top sets while trimming rest on agility and carry blocks.",
        homeProgression: "Alternate heavy unilateral strength days with brisk agility circuits.",
        bodyweightProgression: "Blend explosive footwork, hill/stair strides, and high-tension holds.",
      },
      {
        phaseNumber: 4,
        title: "Zero Restriction Peak Balance",
        weightRatio: 0.2,
        focus: "Maintain maximal strength, fast elasticity, and lean athletic composition.",
        effortRange: "RPE 7.5–8.5/10",
        volumeLabel: "Consolidation (1.1×)",
        physiqueTarget: "Peak strength-to-weight balance with durable joints and explosive pop.",
        checkpoint: "Sustain heavy compound standards alongside effortless agility sessions.",
        gymProgression: "Rotate 3-week heavy/speed blocks with mandatory Week-4 deloads.",
        homeProgression: "Keep progressive tension while prioritizing full 7–9h recovery.",
        bodyweightProgression: "Maintain full-range skill strength and sprint readiness year-round.",
      },
    ],
  },
  {
    characterSlug: "saitama",
    arcTitle: "Broken Limiter Consistency Arc",
    baseMonthsIntermediate: 9,
    finalGoalSummary:
      "Resilient, lean, high-stamina bodyweight athlete forged through unbreakable daily consistency and aerobic endurance.",
    phases: [
      {
        phaseNumber: 1,
        title: "Unbreakable Habit Base",
        weightRatio: 0.25,
        focus: "Show up calmly every week, master push-ups, squats, planks, and easy running.",
        effortRange: "RPE 6–7/10",
        volumeLabel: "Base Volume (1.0×)",
        physiqueTarget: "Noticeable energy boost, smoother breathing, and clean joint rhythm.",
        checkpoint: "Zero skipped non-excused weeks for a full month; 20+ min steady jog/walk.",
        gymProgression: "Light full-body machines/dumbbells paired with bodyweight consistency.",
        homeProgression: "Steady push-up, squat, towel-row, and core progression.",
        bodyweightProgression: "Build clean unbroken sets of push-ups, squats, and forearm planks.",
      },
      {
        phaseNumber: 2,
        title: "Volume Climbing Engine",
        weightRatio: 0.25,
        focus: "Gradually stack clean bodyweight reps and lengthen Zone-2 aerobic runs.",
        effortRange: "RPE 6.5–7.5/10",
        volumeLabel: "Volume Build (1.2×)",
        physiqueTarget: "Leaner waistline, defined arms/shoulders, and stronger running legs.",
        checkpoint: "30+ unbroken push-ups (total 60+ per day), 40+ squats, and 30 min jog.",
        gymProgression: "Increase reps and circuit stamina with modest resistance.",
        homeProgression: "Trim rest periods gradually while keeping flawless rep quality.",
        bodyweightProgression: "Stack diamond & decline push-ups plus walking lunges.",
      },
      {
        phaseNumber: 3,
        title: "Stamina & Limiter Push",
        weightRatio: 0.3,
        focus: "Approach high-volume hero benchmarks safely without rushing joint recovery.",
        effortRange: "RPE 7–8/10",
        volumeLabel: "Endurance Peak (1.35×)",
        physiqueTarget: "Crisp, wiry, durable physique with effortless cardiovascular recovery.",
        checkpoint: "40+ min continuous Zone-2 run + strong high-volume push-up/squat session.",
        gymProgression: "Blend higher-rep endurance compounds with steady treadmill/road runs.",
        homeProgression: "Cycle high-volume endurance days with mobility and plank holds.",
        bodyweightProgression: "Complete full endurance circuits with calm nasal breathing.",
      },
      {
        phaseNumber: 4,
        title: "Effortless Daily Mastery",
        weightRatio: 0.2,
        focus: "Make strong bodyweight & running output feel like second nature.",
        effortRange: "RPE 6.5–7.5/10",
        volumeLabel: "Consolidation (1.1×)",
        physiqueTarget: "Sustainable, lean, all-day stamina and rock-solid routine discipline.",
        checkpoint: "Repeat hero-inspired endurance benchmarks cleanly while feeling energized.",
        gymProgression: "Maintain strength/endurance balance with flexible monthly variations.",
        homeProgression: "Add light progressive challenges or new running distance goals.",
        bodyweightProgression: "Transition seamlessly into harder calisthenics progressions if desired.",
      },
    ],
  },
  {
    characterSlug: "roronoa-zoro",
    arcTitle: "Iron Blade Grip & Core Arc",
    baseMonthsIntermediate: 15,
    finalGoalSummary:
      "Dense upper back, iron forearms & grip, thick rotational core, and rooted lower-body stability.",
    phases: [
      {
        phaseNumber: 1,
        title: "Grip, Posture & Rooted Stance",
        weightRatio: 0.2,
        focus: "Prepare forearms, shoulders, and spine for heavy pulling and carries.",
        effortRange: "RPE 6.5–7.5/10",
        volumeLabel: "Base Volume (1.0×)",
        physiqueTarget: "Stronger posture, firmer grip endurance, and stable single-leg stance.",
        checkpoint: "45s+ dead hang, crisp Pallof presses, and solid dumbbell rows.",
        gymProgression: "Build clean lat/row volume plus 35–40m farmer carries.",
        homeProgression: "Use thick-grip towels on rows/dumbbells and extended hang holds.",
        bodyweightProgression: "Build inverted row endurance, towel hangs, and hollow holds.",
      },
      {
        phaseNumber: 2,
        title: "Heavy Pulling & Back Armor",
        weightRatio: 0.3,
        focus: "Drive vertical and horizontal pulling strength alongside rooted squats.",
        effortRange: "RPE 7.5–8.5/10",
        volumeLabel: "Density Build (1.2×)",
        physiqueTarget: "Wider lats, denser traps/upper back, and stronger biceps/forearms.",
        checkpoint: "10+ strict chin-ups/pull-ups and 60s unbroken dead hang.",
        gymProgression: "Progress barbell rows, weighted pull-ups, and seated cable rows.",
        homeProgression: "Add heavy unilateral rows, curls, and loaded carry distance.",
        bodyweightProgression: "Master slow-negative pull-ups, archer rows, and hanging core lifts.",
      },
      {
        phaseNumber: 3,
        title: "Rotational Core & Carry Capacity",
        weightRatio: 0.3,
        focus: "Build unshakeable anti-rotation core strength and heavy posterior chain.",
        effortRange: "RPE 8–8.5/10",
        volumeLabel: "Peak Volume (1.25×)",
        physiqueTarget: "Thick, battle-ready torso, carved forearms, and powerful pulling frame.",
        checkpoint: "4×45m heavy carries + strict hanging leg raises + heavy controlled RDLs.",
        gymProgression: "Push progressive load on RDLs, carries, and rotational cable work.",
        homeProgression: "Increase single-arm suitcase carry load to hammer anti-tilt core.",
        bodyweightProgression: "Extend L-sit/hollow progressions, slow hangs, and split squats.",
      },
      {
        phaseNumber: 4,
        title: "Iron Resilience Mastery",
        weightRatio: 0.2,
        focus: "Cement upper-back mass, grip stamina, and resilient core durability.",
        effortRange: "RPE 7.5–8.5/10",
        volumeLabel: "Consolidation (1.1×)",
        physiqueTarget: "Broad, strong, rooted physique built around iron grip and core.",
        checkpoint: "Maintain pulling, hang, and carry standards cleanly with pain-free elbows.",
        gymProgression: "Alternate heavy strength weeks with forearm-recovery deloads.",
        homeProgression: "Keep pulling balance high and rotate carry angles each month.",
        bodyweightProgression: "Challenge strict unilateral hang and calisthenics pulling skills.",
      },
    ],
  },
  {
    characterSlug: "izuku-midoriya",
    arcTitle: "Rising Vector Athletic Arc",
    baseMonthsIntermediate: 12,
    finalGoalSummary:
      "Agile, well-rounded athletic physique with strong single-leg drive, shoulder mobility, and clean skill progressions.",
    phases: [
      {
        phaseNumber: 1,
        title: "Mobility & Control Foundations",
        weightRatio: 0.25,
        focus: "Unlock hip/thoracic mobility, silent landings, and solid single-leg control.",
        effortRange: "RPE 6–7/10",
        volumeLabel: "Base Volume (1.0×)",
        physiqueTarget: "Fluid joint movement, crisp balance, and stronger foundational legs.",
        checkpoint: "Controlled 90/90 hip flow, clean split squats, and steady plank bracing.",
        gymProgression: "Build balanced unilateral leg strength with upper-body pulling balance.",
        homeProgression: "Use band rows, pike push-up prep, and slow-tempo lunges.",
        bodyweightProgression: "Prioritise full-range squats, hollow holds, and clean landings.",
      },
      {
        phaseNumber: 2,
        title: "Skill Strength & Upper Balance",
        weightRatio: 0.25,
        focus: "Level up pike push-ups, pull-ups, and explosive lower-body balance.",
        effortRange: "RPE 7–8/10",
        volumeLabel: "Build Volume (1.15×)",
        physiqueTarget: "Athletic, compact definition across shoulders, legs, and core.",
        checkpoint: "10+ clean pike push-ups, 8+ pull-ups, and strong Bulgarian split squats.",
        gymProgression: "Progress incline presses, rows, and loaded unilateral leg drills.",
        homeProgression: "Elevate feet on pike push-ups and load split squats steadily.",
        bodyweightProgression: "Build stricter vertical push/pull leverage and crisp core holds.",
      },
      {
        phaseNumber: 3,
        title: "Athletic Power & Aerobic Engine",
        weightRatio: 0.3,
        focus: "Blend agile jump-rope conditioning, running stamina, and dense full-body strength.",
        effortRange: "RPE 7.5–8.5/10",
        volumeLabel: "Peak Volume (1.25×)",
        physiqueTarget: "Fast, capable, proportional athletic build ready for any sport or challenge.",
        checkpoint: "30 min steady Zone-2 run + sharp jump-rope rounds + strong full-body circuit.",
        gymProgression: "Pair crisp strength compounds with reactive footwork conditioning.",
        homeProgression: "Run athletic circuit blocks keeping joint landings quiet and controlled.",
        bodyweightProgression: "Push skill density across upper, lower, and elastic cardio.",
      },
      {
        phaseNumber: 4,
        title: "All-Round Hero Mastery",
        weightRatio: 0.2,
        focus: "Consolidate speed, skill strength, and mobile joint longevity.",
        effortRange: "RPE 7–8/10",
        volumeLabel: "Consolidation (1.1×)",
        physiqueTarget: "Agile, resilient, balanced athlete with crisp mobility and strength.",
        checkpoint: "Sustain strength, skill, and cardio standards together without burnout.",
        gymProgression: "Wave athletic strength and skill blocks around Week-4 deloads.",
        homeProgression: "Rotate skill benchmarks each 6-week block to keep climbing.",
        bodyweightProgression: "Progress smoothly toward handstand/pistol skill milestones.",
      },
    ],
  },
] as const;

export const ALL_ROADMAP_BLUEPRINTS: readonly CharacterRoadmapBlueprint[] = [
  ...CHARACTER_ROADMAP_BLUEPRINTS,
  ...FEMALE_ROADMAP_BLUEPRINTS,
];

export function getRoadmapBlueprint(
  characterSlug: CharacterSlug,
): CharacterRoadmapBlueprint {
  return (
    ALL_ROADMAP_BLUEPRINTS.find((b) => b.characterSlug === characterSlug) ??
    CHARACTER_ROADMAP_BLUEPRINTS[0]!
  );
}

function computeBmi(
  heightCm?: number | null,
  weightKg?: number | null,
): number | null {
  if (!heightCm || !weightKg || heightCm < 100 || weightKg < 25) return null;
  const hM = heightCm / 100;
  return Number((weightKg / (hM * hM)).toFixed(1));
}

function getNutritionNote(
  tendency: BodyTendency,
  bmi: number | null,
  phaseNumber: number,
): string {
  if (bmi !== null && bmi < 18.5) {
    return "Steady nourishment focus: prioritize gentle surplus meals, quality protein, and sleep (never a calorie cut).";
  }
  if (tendency === "hard_gainer") {
    return phaseNumber <= 2
      ? "Hard gainer focus: small consistent calorie surplus (+5–10%) with calorie-dense staples and full rest days."
      : "Hard gainer focus: protect protein intake every meal so strength gains translate into lean mass.";
  }
  if (tendency === "easy_gainer") {
    return phaseNumber === 3
      ? "Easy gainer focus: keep protein high with gentle steady daily steps — never crash diets or punishment cardio."
      : "Easy gainer focus: build muscle around balanced maintenance meals and high-fiber whole foods.";
  }
  if (tendency === "fluctuating") {
    return "Fluctuating focus: keep meal timing and portions steady all week to prevent big weight/energy swings.";
  }
  return "Balanced protein-forward meals with hydration and 7–9 hours of sleep to drive recovery.";
}

function getEquipmentTier(
  equipmentPrimary: string[],
  homeDetails: string[] = [],
): { tier: "gym" | "home" | "bodyweight"; label: string } {
  if (
    equipmentPrimary.includes("gym") ||
    equipmentPrimary.includes("full_gym")
  ) {
    return { tier: "gym", label: "Full Gym Progression" };
  }
  if (
    equipmentPrimary.includes("home_equipment") ||
    equipmentPrimary.includes("home_gym") ||
    homeDetails.length > 0
  ) {
    return { tier: "home", label: "Home Equipment Progression" };
  }
  return { tier: "bodyweight", label: "Bodyweight Progression" };
}

/**
 * Generates a realistic, transparent, personalized multi-month roadmap
 * adapting each character's 4-phase arc to the user's onboarding profile.
 */
export function generateCharacterRoadmap(
  input: RoadmapInput,
): GeneratedCharacterRoadmap {
  const blueprint = getRoadmapBlueprint(input.characterSlug);
  const factors: TimelineFactor[] = [];
  let months = blueprint.baseMonthsIntermediate;

  // 1. Experience level adjustment
  if (input.experienceLevel === "beginner") {
    months += 3;
    factors.push({
      label: "Beginner starting base",
      deltaMonths: 3,
      note: "Extra time builds safe joint prep, technique, and foundational strength first.",
    });
  } else if (input.experienceLevel === "advanced") {
    months -= 3;
    factors.push({
      label: "Advanced training base",
      deltaMonths: -3,
      note: "Existing strength and movement skill lets you enter heavier phases sooner.",
    });
  } else {
    factors.push({
      label: "Intermediate base",
      deltaMonths: 0,
      note: "Matches the baseline cadence for this character arc.",
    });
  }

  // 2. Medical clearance gentle ramp
  const gentleRampActive =
    Boolean(input.medicalClearanceRequired) &&
    !Boolean(input.medicalClearanceConfirmed);
  if (gentleRampActive) {
    months += 2;
    factors.push({
      label: "Gentle medical-clearance ramp",
      deltaMonths: 2,
      note: "Unconfirmed clearance starts gently until you confirm readiness with a doctor.",
    });
  }

  // 3. Injuries / mobility limitations
  if (input.hasLimitations) {
    months += 1;
    factors.push({
      label: "Joint/limitation protection",
      deltaMonths: 1,
      note: "Substitutions and slower progression protect stated limitations.",
    });
  }

  // 4. Training frequency
  const days = Math.max(1, Math.min(7, input.trainingDaysCount || 4));
  if (days <= 2) {
    months += 4;
    factors.push({
      label: `${days} training days/week`,
      deltaMonths: 4,
      note: "Fewer weekly sessions build progress safely at a steadier pace.",
    });
  } else if (days === 3) {
    months += 2;
    factors.push({
      label: "3 training days/week",
      deltaMonths: 2,
      note: "Solid sustainable frequency with slightly longer phase durations.",
    });
  } else if (days >= 6) {
    months -= 1;
    factors.push({
      label: `${days} training days/week`,
      deltaMonths: -1,
      note: "Higher weekly frequency accelerates conditioning (rest day still protected).",
    });
  }

  // 5. Session duration
  if (input.minutesPerDay < 35) {
    months += 2;
    factors.push({
      label: `Short ${input.minutesPerDay}-min sessions`,
      deltaMonths: 2,
      note: "Tighter sessions trim accessory volume, extending total build time.",
    });
  }

  // 6. Body tendency
  if (input.bodyTendency === "hard_gainer") {
    months += 2;
    factors.push({
      label: "Hard gainer tendency",
      deltaMonths: 2,
      note: "Adding lean tissue naturally takes steadier strength & recovery months.",
    });
  } else if (input.bodyTendency === "fluctuating") {
    months += 1;
    factors.push({
      label: "Fluctuating weight tendency",
      deltaMonths: 1,
      note: "Prioritises steady habit lock-in before aggressive progression.",
    });
  }

  // 7. BMI range adjustment (safe, never extreme)
  const bmi = computeBmi(input.heightCm, input.weightKg);
  let bmiCategoryNote = "No height/weight saved yet — timeline uses standard baseline.";
  if (bmi !== null) {
    if (bmi < 18.5) {
      months += 2;
      bmiCategoryNote = `BMI ${bmi} (underweight range): focuses strictly on safe strength & steady nourishment — no deficit.`;
      factors.push({
        label: "Underweight starting range",
        deltaMonths: 2,
        note: "Prioritises healthy, gradual mass & strength building safely.",
      });
    } else if (bmi >= 30) {
      months += 3;
      bmiCategoryNote = `BMI ${bmi} (higher starting mass): uses gradual, joint-friendly conditioning and strength recomposition.`;
      factors.push({
        label: "Gradual recomposition pacing",
        deltaMonths: 3,
        note: "Safe sustainable pacing avoids crash diets and protects joints.",
      });
    } else if (bmi >= 26) {
      months += 1;
      bmiCategoryNote = `BMI ${bmi}: pairs steady muscle building with gentle aerobic consistency.`;
      factors.push({
        label: "Recomposition pacing",
        deltaMonths: 1,
        note: "Balanced strength & aerobic focus for crisp athletic definition.",
      });
    } else {
      bmiCategoryNote = `BMI ${bmi} (baseline athletic range): standard progression pacing applies.`;
    }
  }

  // 8. Equipment adjustment
  const equip = getEquipmentTier(
    input.equipmentPrimary,
    input.homeEquipmentDetails,
  );
  if (
    equip.tier === "bodyweight" &&
    (input.characterSlug === "toji-fushiguro" ||
      input.characterSlug === "baki-hanma" ||
      input.characterSlug === "roronoa-zoro")
  ) {
    months += 2;
    factors.push({
      label: "No-equipment loading limit",
      deltaMonths: 2,
      note: "Building heavy strength via leverage & tempo takes slightly longer than loaded weights.",
    });
  }

  // Clamp to sensible real-world natural training bounds (6–30 months)
  const estimatedMonths = Math.max(6, Math.min(30, Math.round(months)));
  const rangeMinMonths = Math.max(5, estimatedMonths - 2);
  const rangeMaxMonths = estimatedMonths + 3;

  // Allocate exact contiguous month ranges across the 4 phases
  let remainingMonths = estimatedMonths;
  const phaseDurations = blueprint.phases.map((p, idx) => {
    if (idx === blueprint.phases.length - 1) {
      return Math.max(1, remainingMonths);
    }
    const raw = Math.max(1, Math.round(estimatedMonths * p.weightRatio));
    const maxAllowed = remainingMonths - (blueprint.phases.length - 1 - idx);
    const chosen = Math.max(1, Math.min(raw, maxAllowed));
    remainingMonths -= chosen;
    return chosen;
  });

  const phases: GeneratedRoadmapPhase[] = [];
  const generatedMonths: GeneratedRoadmapMonth[] = [];
  let cursor = 1;
  const baseWeeklyMinutes = Math.max(
    60,
    Math.min(420, days * Math.min(input.minutesPerDay || 50, 75)),
  );

  blueprint.phases.forEach((p, idx) => {
    const duration = phaseDurations[idx] ?? 1;
    const startMonth = cursor;
    const endMonth = cursor + duration - 1;
    cursor = endMonth + 1;

    const progressionStrategy =
      equip.tier === "gym"
        ? p.gymProgression
        : equip.tier === "home"
          ? p.homeProgression
          : p.bodyweightProgression;

    const nutritionNote = getNutritionNote(
      input.bodyTendency ?? null,
      bmi,
      p.phaseNumber,
    );

    phases.push({
      phaseNumber: p.phaseNumber,
      title: p.title,
      startMonth,
      endMonth,
      durationMonths: duration,
      focus: p.focus,
      effortRange: p.effortRange,
      volumeLabel: p.volumeLabel,
      physiqueTarget: p.physiqueTarget,
      checkpoint: p.checkpoint,
      progressionStrategy,
      nutritionNote,
    });

    for (let m = startMonth; m <= endMonth; m++) {
      const monthInPhase = m - startMonth + 1;
      const volumeScale =
        p.phaseNumber === 1
          ? 1.0 + (monthInPhase - 1) * 0.05
          : p.phaseNumber === 2
            ? 1.1 + (monthInPhase - 1) * 0.04
            : p.phaseNumber === 3
              ? 1.2 + (monthInPhase - 1) * 0.04
              : 1.1;
      const clampedScale = Math.min(1.35, Number(volumeScale.toFixed(2)));

      generatedMonths.push({
        monthNumber: m,
        phaseNumber: p.phaseNumber,
        phaseTitle: p.title,
        focus:
          gentleRampActive && m <= 2
            ? "Gentle foundation & clearance ramp — low-impact movement only until cleared."
            : `${p.focus} (Month ${monthInPhase} of ${duration} in this phase.)`,
        effortTarget: gentleRampActive && m <= 2 ? "RPE 4–5/10 (Gentle)" : p.effortRange,
        volumeMultiplier: `${clampedScale}× base`,
        estimatedWeeklyMinutes: Math.round(baseWeeklyMinutes * Math.min(1.15, clampedScale)),
        keyProgression:
          monthInPhase === 1
            ? `Establish baseline targets: ${progressionStrategy}`
            : monthInPhase === duration
              ? `Phase checkpoint & consolidation before advancing. ${progressionStrategy}`
              : `Earn small load/rep increases (+1–2 reps or +2.5 kg when RPE ≤ 7 & pain-free).`,
        checkpoint:
          monthInPhase === duration
            ? p.checkpoint
            : `Track clean logs across all ${days} weekly sessions and keep pain-flag zero.`,
        deloadNote:
          "Week 4 of this month: lighten volume/load 10–15% if fatigue rises so recovery stays sharp.",
        nutritionFocus: nutritionNote,
      });
    }
  });

  return {
    characterSlug: input.characterSlug,
    arcTitle: blueprint.arcTitle,
    estimatedMonths,
    rangeMinMonths,
    rangeMaxMonths,
    totalPhases: phases.length,
    finalGoalSummary: blueprint.finalGoalSummary,
    bmi,
    bmiCategoryNote,
    factors,
    equipmentTierLabel: equip.label,
    honestyDisclaimer:
      "Honest note: No training program can make any human literally identical to a fictional anime character — real-world genetics, bone structure, height, sleep, and nutrition shape the final result. This timeline is a realistic natural estimate to build a strong, character-inspired athletic physique safely.",
    gentleRampActive,
    phases,
    months: generatedMonths,
  };
}

/**
 * Pure helper computing the user's current month number from character selection date.
 */
export function getCurrentRoadmapMonth(
  selectedAtIso: string | null | undefined,
  totalMonths: number,
): number {
  if (!selectedAtIso) return 1;
  const startMs = new Date(selectedAtIso).getTime();
  if (Number.isNaN(startMs)) return 1;
  const elapsedDays = Math.max(0, Math.floor((Date.now() - startMs) / 86_400_000));
  const monthIdx = Math.floor(elapsedDays / 30) + 1;
  return Math.max(1, Math.min(totalMonths, monthIdx));
}

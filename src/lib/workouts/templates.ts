import type { CharacterSlug } from "../characters";
import type { ExerciseCategory, MovementPattern } from "./exercises";

export interface TemplateSlot {
  preferredExerciseSlug: string;
  movementPattern: MovementPattern;
  category: ExerciseCategory;
  sets: number;
  repsOrDuration: string;
  restSeconds: number;
  progressionHint: string;
}

export interface TemplateDay {
  dayNumber: number; // 1 = Mon ... 7 = Sun
  title: string;
  category: ExerciseCategory;
  isRestDay: boolean;
  slots: TemplateSlot[];
}

export interface CharacterWorkoutTemplate {
  characterSlug: CharacterSlug;
  slug: string;
  name: string;
  identity: string;
  days: readonly TemplateDay[];
}

export const CHARACTER_WORKOUT_TEMPLATES: readonly CharacterWorkoutTemplate[] = [
  // 1. Sung Jin-Woo: Progressive full body & conditioning
  {
    characterSlug: "sung-jin-woo",
    slug: "shadow-hunter-progressive-fullbody",
    name: "Shadow Hunter — Progressive Full Body",
    identity: "Balanced full-body lifts + steady conditioning",
    days: [
      {
        dayNumber: 1,
        title: "Full Body A + Core",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "goblet-squat", movementPattern: "squat", category: "strength", sets: 3, repsOrDuration: "8–12 reps", restSeconds: 75, progressionHint: "Add 1–2 reps before weight" },
          { preferredExerciseSlug: "push-up", movementPattern: "horizontal_push", category: "strength", sets: 3, repsOrDuration: "8–15 reps", restSeconds: 60, progressionHint: "Pause 1s at bottom" },
          { preferredExerciseSlug: "dumbbell-row", movementPattern: "horizontal_pull", category: "strength", sets: 3, repsOrDuration: "10–12 reps/side", restSeconds: 60, progressionHint: "Squeeze scapula cleanly" },
          { preferredExerciseSlug: "forearm-plank", movementPattern: "core", category: "core", sets: 3, repsOrDuration: "30–45s", restSeconds: 45, progressionHint: "+5s when solid" },
        ],
      },
      {
        dayNumber: 2,
        title: "Zone-2 Conditioning + Mobility",
        category: "cardio",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "zone2-jog", movementPattern: "cardio", category: "cardio", sets: 1, repsOrDuration: "25–35 min", restSeconds: 0, progressionHint: "+2–3 min steady base" },
          { preferredExerciseSlug: "thoracic-open-book", movementPattern: "mobility", category: "mobility", sets: 2, repsOrDuration: "8 reps/side", restSeconds: 30, progressionHint: "Smooth slow exhale" },
        ],
      },
      {
        dayNumber: 3,
        title: "Full Body B + Pull Focus",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "dumbbell-rdl", movementPattern: "hinge", category: "strength", sets: 3, repsOrDuration: "10–12 reps", restSeconds: 75, progressionHint: "Slow 3s lowering" },
          { preferredExerciseSlug: "pull-up", movementPattern: "vertical_pull", category: "strength", sets: 3, repsOrDuration: "6–10 reps", restSeconds: 90, progressionHint: "Add clean dead-hang rep" },
          { preferredExerciseSlug: "dumbbell-overhead-press", movementPattern: "vertical_push", category: "strength", sets: 3, repsOrDuration: "8–12 reps", restSeconds: 60, progressionHint: "Ribs stacked down" },
          { preferredExerciseSlug: "dead-bug", movementPattern: "core", category: "core", sets: 3, repsOrDuration: "8 reps/side", restSeconds: 45, progressionHint: "Lower back stays flat" },
        ],
      },
      { dayNumber: 4, title: "Active Recovery", category: "recovery", isRestDay: true, slots: [{ preferredExerciseSlug: "recovery-walk-stretch", movementPattern: "recovery", category: "recovery", sets: 1, repsOrDuration: "20 min easy", restSeconds: 0, progressionHint: "Keep effort light" }] },
      {
        dayNumber: 5,
        title: "Full Body C + Finish",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "dumbbell-split-squat", movementPattern: "lunge", category: "strength", sets: 3, repsOrDuration: "8–10 reps/leg", restSeconds: 60, progressionHint: "Control bottom inch" },
          { preferredExerciseSlug: "dumbbell-bench-press", movementPattern: "horizontal_push", category: "strength", sets: 3, repsOrDuration: "8–12 reps", restSeconds: 75, progressionHint: "2s controlled eccentric" },
          { preferredExerciseSlug: "farmer-carry", movementPattern: "carry", category: "strength", sets: 3, repsOrDuration: "30–40m", restSeconds: 60, progressionHint: "Tall upright posture" },
        ],
      },
      {
        dayNumber: 6,
        title: "Conditioning Engine",
        category: "cardio",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "brisk-walk", movementPattern: "cardio", category: "cardio", sets: 1, repsOrDuration: "25 min steady", restSeconds: 0, progressionHint: "Slight pace bump" },
          { preferredExerciseSlug: "hip-90-90-flow", movementPattern: "mobility", category: "mobility", sets: 2, repsOrDuration: "6 reps/side", restSeconds: 30, progressionHint: "Unforced clean range" },
        ],
      },
      { dayNumber: 7, title: "Protected Rest Day", category: "recovery", isRestDay: true, slots: [] },
    ],
  },

  // 2. Baki Hanma: Explosive strength & boxing rounds
  {
    characterSlug: "baki-hanma",
    slug: "apex-grappler-combat-power",
    name: "Apex Grappler — Combat Power",
    identity: "Upper/lower strength paired with boxing rounds",
    days: [
      {
        dayNumber: 1,
        title: "Upper Combat Strength",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "barbell-bench-press", movementPattern: "horizontal_push", category: "strength", sets: 4, repsOrDuration: "6–10 reps", restSeconds: 90, progressionHint: "Crisp bar speed" },
          { preferredExerciseSlug: "cable-seated-row", movementPattern: "horizontal_pull", category: "strength", sets: 4, repsOrDuration: "8–12 reps", restSeconds: 75, progressionHint: "Hold peak squeeze 1s" },
          { preferredExerciseSlug: "pike-push-up", movementPattern: "vertical_push", category: "strength", sets: 3, repsOrDuration: "8–12 reps", restSeconds: 60, progressionHint: "Smooth shoulder drive" },
          { preferredExerciseSlug: "pallof-press", movementPattern: "rotation", category: "core", sets: 3, repsOrDuration: "10 reps/side", restSeconds: 45, progressionHint: "Resist all twist" },
        ],
      },
      {
        dayNumber: 2,
        title: "Boxing Rounds + Footwork",
        category: "cardio",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "shadowboxing-rounds", movementPattern: "power", category: "cardio", sets: 5, repsOrDuration: "3 min round", restSeconds: 60, progressionHint: "Add 1 clean round" },
          { preferredExerciseSlug: "jump-rope", movementPattern: "cardio", category: "cardio", sets: 3, repsOrDuration: "2 min", restSeconds: 45, progressionHint: "Lighter faster cadence" },
        ],
      },
      {
        dayNumber: 3,
        title: "Lower Explosive & Hinge",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "kettlebell-swing", movementPattern: "power", category: "strength", sets: 4, repsOrDuration: "12–15 reps", restSeconds: 75, progressionHint: "Snappy hip lockout" },
          { preferredExerciseSlug: "goblet-squat", movementPattern: "squat", category: "strength", sets: 3, repsOrDuration: "8–12 reps", restSeconds: 75, progressionHint: "Drive briskly upward" },
          { preferredExerciseSlug: "glute-bridge", movementPattern: "hinge", category: "strength", sets: 3, repsOrDuration: "12–15 reps", restSeconds: 45, progressionHint: "2s glute squeeze" },
        ],
      },
      { dayNumber: 4, title: "Recovery & Mobility", category: "recovery", isRestDay: true, slots: [{ preferredExerciseSlug: "recovery-walk-stretch", movementPattern: "recovery", category: "recovery", sets: 1, repsOrDuration: "20 min easy", restSeconds: 0, progressionHint: "Relax shoulders & jaw" }] },
      {
        dayNumber: 5,
        title: "Full-Body Fighter Conditioning",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "pull-up", movementPattern: "vertical_pull", category: "strength", sets: 3, repsOrDuration: "6–10 reps", restSeconds: 90, progressionHint: "Full hang every rep" },
          { preferredExerciseSlug: "farmer-carry", movementPattern: "carry", category: "strength", sets: 3, repsOrDuration: "35m", restSeconds: 60, progressionHint: "Zero torso sway" },
          { preferredExerciseSlug: "forearm-plank", movementPattern: "core", category: "core", sets: 3, repsOrDuration: "45s", restSeconds: 45, progressionHint: "Braced belly exhale" },
        ],
      },
      {
        dayNumber: 6,
        title: "Round Intervals",
        category: "cardio",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "shadowboxing-rounds", movementPattern: "power", category: "cardio", sets: 4, repsOrDuration: "2 min high-focus", restSeconds: 60, progressionHint: "Stay loose under fatigue" },
          { preferredExerciseSlug: "thoracic-open-book", movementPattern: "mobility", category: "mobility", sets: 2, repsOrDuration: "8 reps/side", restSeconds: 30, progressionHint: "Restore rotation" },
        ],
      },
      { dayNumber: 7, title: "Protected Rest Day", category: "recovery", isRestDay: true, slots: [] },
    ],
  },

  // 3. Toji Fushiguro: Heavy compounds, sprints, agility
  {
    characterSlug: "toji-fushiguro",
    slug: "zero-restriction-heavy-agility",
    name: "Zero Restriction — Heavy & Agile",
    identity: "Heavy compound lifts + sharp athletic conditioning",
    days: [
      {
        dayNumber: 1,
        title: "Heavy Lower Foundation",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "barbell-back-squat", movementPattern: "squat", category: "strength", sets: 4, repsOrDuration: "5–8 reps", restSeconds: 120, progressionHint: "Small 2.5kg bump when crisp" },
          { preferredExerciseSlug: "dumbbell-rdl", movementPattern: "hinge", category: "strength", sets: 3, repsOrDuration: "8–10 reps", restSeconds: 90, progressionHint: "Control stretch tightly" },
          { preferredExerciseSlug: "dead-bug", movementPattern: "core", category: "core", sets: 3, repsOrDuration: "8 reps/side", restSeconds: 45, progressionHint: "Steady core brace" },
        ],
      },
      {
        dayNumber: 2,
        title: "Heavy Upper Push / Pull",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "barbell-bench-press", movementPattern: "horizontal_push", category: "strength", sets: 4, repsOrDuration: "5–8 reps", restSeconds: 120, progressionHint: "Maintain tight shoulder blades" },
          { preferredExerciseSlug: "pull-up", movementPattern: "vertical_pull", category: "strength", sets: 4, repsOrDuration: "6–10 reps", restSeconds: 90, progressionHint: "Smooth eccentric" },
          { preferredExerciseSlug: "dumbbell-row", movementPattern: "horizontal_pull", category: "strength", sets: 3, repsOrDuration: "8–10 reps/side", restSeconds: 60, progressionHint: "Pause top rep" },
        ],
      },
      {
        dayNumber: 3,
        title: "Agility & Hip Elasticity",
        category: "mobility",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "jump-rope", movementPattern: "cardio", category: "cardio", sets: 4, repsOrDuration: "90s", restSeconds: 60, progressionHint: "Sharp quick foot contact" },
          { preferredExerciseSlug: "hip-90-90-flow", movementPattern: "mobility", category: "mobility", sets: 3, repsOrDuration: "6 reps/side", restSeconds: 30, progressionHint: "Tall upright spine" },
          { preferredExerciseSlug: "split-squat", movementPattern: "lunge", category: "strength", sets: 3, repsOrDuration: "8 reps/leg", restSeconds: 60, progressionHint: "Crisp deceleration" },
        ],
      },
      { dayNumber: 4, title: "Active Recovery", category: "recovery", isRestDay: true, slots: [{ preferredExerciseSlug: "recovery-walk-stretch", movementPattern: "recovery", category: "recovery", sets: 1, repsOrDuration: "20 min easy", restSeconds: 0, progressionHint: "Full nervous-system reset" }] },
      {
        dayNumber: 5,
        title: "Heavy Hinge & Carries",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "barbell-deadlift", movementPattern: "hinge", category: "strength", sets: 3, repsOrDuration: "5 reps", restSeconds: 150, progressionHint: "Clean neutral spine only" },
          { preferredExerciseSlug: "dumbbell-overhead-press", movementPattern: "vertical_push", category: "strength", sets: 3, repsOrDuration: "8–10 reps", restSeconds: 75, progressionHint: "No lower-back lean" },
          { preferredExerciseSlug: "farmer-carry", movementPattern: "carry", category: "strength", sets: 4, repsOrDuration: "30m", restSeconds: 60, progressionHint: "Move briskly & tall" },
        ],
      },
      {
        dayNumber: 6,
        title: "Sprint Conditioning Base",
        category: "cardio",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "zone2-jog", movementPattern: "cardio", category: "cardio", sets: 1, repsOrDuration: "20–25 min easy", restSeconds: 0, progressionHint: "Include 4×15s relaxed strides" },
          { preferredExerciseSlug: "thoracic-open-book", movementPattern: "mobility", category: "mobility", sets: 2, repsOrDuration: "8 reps/side", restSeconds: 30, progressionHint: "Smooth breathing" },
        ],
      },
      { dayNumber: 7, title: "Protected Rest Day", category: "recovery", isRestDay: true, slots: [] },
    ],
  },

  // 4. Saitama: Simple bodyweight & running consistency base
  {
    characterSlug: "saitama",
    slug: "broken-limiter-base-consistency",
    name: "Broken Limiter — Bodyweight & Running",
    identity: "Approachable daily bodyweight base + steady cardio",
    days: [
      {
        dayNumber: 1,
        title: "Bodyweight Foundations A",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "incline-push-up", movementPattern: "horizontal_push", category: "strength", sets: 3, repsOrDuration: "8–12 reps", restSeconds: 60, progressionHint: "Lower surface over weeks" },
          { preferredExerciseSlug: "bodyweight-squat", movementPattern: "squat", category: "strength", sets: 3, repsOrDuration: "10–15 reps", restSeconds: 60, progressionHint: "Smooth full depth" },
          { preferredExerciseSlug: "towel-door-row", movementPattern: "horizontal_pull", category: "strength", sets: 3, repsOrDuration: "8–12 reps", restSeconds: 60, progressionHint: "Squeeze shoulder blades" },
          { preferredExerciseSlug: "forearm-plank", movementPattern: "core", category: "core", sets: 3, repsOrDuration: "25–40s", restSeconds: 45, progressionHint: "+5s per clean week" },
        ],
      },
      {
        dayNumber: 2,
        title: "Easy Walk / Jog Base",
        category: "cardio",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "brisk-walk", movementPattern: "cardio", category: "cardio", sets: 1, repsOrDuration: "25–30 min", restSeconds: 0, progressionHint: "Sprinkle light jog intervals" },
        ],
      },
      {
        dayNumber: 3,
        title: "Bodyweight Foundations B",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "split-squat", movementPattern: "lunge", category: "strength", sets: 3, repsOrDuration: "8–10 reps/leg", restSeconds: 60, progressionHint: "Steady controlled balance" },
          { preferredExerciseSlug: "glute-bridge", movementPattern: "hinge", category: "strength", sets: 3, repsOrDuration: "12–15 reps", restSeconds: 45, progressionHint: "Pause 2s at top" },
          { preferredExerciseSlug: "prone-yt-raise", movementPattern: "vertical_pull", category: "strength", sets: 2, repsOrDuration: "10 reps", restSeconds: 45, progressionHint: "Light clean posture lift" },
          { preferredExerciseSlug: "dead-bug", movementPattern: "core", category: "core", sets: 3, repsOrDuration: "8 reps/side", restSeconds: 45, progressionHint: "Slow controlled limbs" },
        ],
      },
      { dayNumber: 4, title: "Rest & Mobility", category: "recovery", isRestDay: true, slots: [{ preferredExerciseSlug: "recovery-walk-stretch", movementPattern: "recovery", category: "recovery", sets: 1, repsOrDuration: "15 min gentle", restSeconds: 0, progressionHint: "Consistency over intensity" }] },
      {
        dayNumber: 5,
        title: "Endurance Bodyweight Flow",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "push-up", movementPattern: "horizontal_push", category: "strength", sets: 3, repsOrDuration: "8–12 reps", restSeconds: 60, progressionHint: "Stay crisp, zero rushing" },
          { preferredExerciseSlug: "bodyweight-squat", movementPattern: "squat", category: "strength", sets: 3, repsOrDuration: "12–16 reps", restSeconds: 60, progressionHint: "Add 2 reps next week" },
          { preferredExerciseSlug: "bird-dog", movementPattern: "rotation", category: "core", sets: 2, repsOrDuration: "8 reps/side", restSeconds: 45, progressionHint: "Level hips throughout" },
        ],
      },
      {
        dayNumber: 6,
        title: "Progressive Cardio",
        category: "cardio",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "zone2-jog", movementPattern: "cardio", category: "cardio", sets: 1, repsOrDuration: "20–30 min easy", restSeconds: 0, progressionHint: "Build aerobic comfort" },
        ],
      },
      { dayNumber: 7, title: "Protected Rest Day", category: "recovery", isRestDay: true, slots: [] },
    ],
  },

  // 5. Roronoa Zoro: Pulling, grip, carries, rotation & core
  {
    characterSlug: "roronoa-zoro",
    slug: "iron-blade-grip-core",
    name: "Iron Blade — Pull, Grip & Core",
    identity: "Heavy pulling, carries, grip stamina & rotational core",
    days: [
      {
        dayNumber: 1,
        title: "Pulling Strength & Grip",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "pull-up", movementPattern: "vertical_pull", category: "strength", sets: 4, repsOrDuration: "6–10 reps", restSeconds: 90, progressionHint: "Strong full squeeze" },
          { preferredExerciseSlug: "dumbbell-row", movementPattern: "horizontal_pull", category: "strength", sets: 4, repsOrDuration: "8–12 reps/side", restSeconds: 75, progressionHint: "Slow lowering control" },
          { preferredExerciseSlug: "dead-hang", movementPattern: "carry", category: "strength", sets: 3, repsOrDuration: "30–45s", restSeconds: 60, progressionHint: "+5s grip endurance" },
        ],
      },
      {
        dayNumber: 2,
        title: "Lower Stability & Carries",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "goblet-squat", movementPattern: "squat", category: "strength", sets: 4, repsOrDuration: "8–12 reps", restSeconds: 75, progressionHint: "Solid rooted stance" },
          { preferredExerciseSlug: "dumbbell-split-squat", movementPattern: "lunge", category: "strength", sets: 3, repsOrDuration: "8–10 reps/leg", restSeconds: 60, progressionHint: "Balanced ankle/hip control" },
          { preferredExerciseSlug: "farmer-carry", movementPattern: "carry", category: "strength", sets: 4, repsOrDuration: "35m", restSeconds: 60, progressionHint: "Crush handles evenly" },
        ],
      },
      {
        dayNumber: 3,
        title: "Rotational Core & Upper Push",
        category: "core",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "pallof-press", movementPattern: "rotation", category: "core", sets: 4, repsOrDuration: "10 reps/side", restSeconds: 45, progressionHint: "2s extended hold" },
          { preferredExerciseSlug: "dumbbell-overhead-press", movementPattern: "vertical_push", category: "strength", sets: 3, repsOrDuration: "8–12 reps", restSeconds: 75, progressionHint: "Lock core tight" },
          { preferredExerciseSlug: "bird-dog", movementPattern: "rotation", category: "core", sets: 3, repsOrDuration: "8 reps/side", restSeconds: 45, progressionHint: "Zero hip tilt" },
        ],
      },
      { dayNumber: 4, title: "Forearm & Thoracic Recovery", category: "recovery", isRestDay: true, slots: [{ preferredExerciseSlug: "thoracic-open-book", movementPattern: "mobility", category: "mobility", sets: 2, repsOrDuration: "8 reps/side", restSeconds: 30, progressionHint: "Restore spine twist" }] },
      {
        dayNumber: 5,
        title: "Posterior Chain & Pulling",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "dumbbell-rdl", movementPattern: "hinge", category: "strength", sets: 4, repsOrDuration: "8–12 reps", restSeconds: 90, progressionHint: "Grip holds firm" },
          { preferredExerciseSlug: "cable-seated-row", movementPattern: "horizontal_pull", category: "strength", sets: 3, repsOrDuration: "10–12 reps", restSeconds: 75, progressionHint: "Strict upright torso" },
          { preferredExerciseSlug: "forearm-plank", movementPattern: "core", category: "core", sets: 3, repsOrDuration: "45s", restSeconds: 45, progressionHint: "Maximum tension" },
        ],
      },
      {
        dayNumber: 6,
        title: "Grip Work Capacity",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "farmer-carry", movementPattern: "carry", category: "strength", sets: 3, repsOrDuration: "40m", restSeconds: 60, progressionHint: "Steady calm breath" },
          { preferredExerciseSlug: "brisk-walk", movementPattern: "cardio", category: "cardio", sets: 1, repsOrDuration: "20 min easy", restSeconds: 0, progressionHint: "Decompress hands & legs" },
        ],
      },
      { dayNumber: 7, title: "Protected Rest Day", category: "recovery", isRestDay: true, slots: [] },
    ],
  },

  // 6. Izuku Midoriya: All-round athleticism, skill progressions & mobility
  {
    characterSlug: "izuku-midoriya",
    slug: "rising-vector-athletic-mobility",
    name: "Rising Vector — Skill & Mobility",
    identity: "Skill progressions, joint mobility & balanced athleticism",
    days: [
      {
        dayNumber: 1,
        title: "Lower Control & Landing",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "split-squat", movementPattern: "lunge", category: "strength", sets: 3, repsOrDuration: "8–10 reps/leg", restSeconds: 60, progressionHint: "Pause 2s bottom" },
          { preferredExerciseSlug: "bodyweight-squat", movementPattern: "squat", category: "strength", sets: 3, repsOrDuration: "12–15 reps", restSeconds: 60, progressionHint: "Crisp even knees" },
          { preferredExerciseSlug: "hip-90-90-flow", movementPattern: "mobility", category: "mobility", sets: 2, repsOrDuration: "6 reps/side", restSeconds: 30, progressionHint: "Smooth end-range" },
        ],
      },
      {
        dayNumber: 2,
        title: "Upper Skill Progression",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "pike-push-up", movementPattern: "vertical_push", category: "strength", sets: 3, repsOrDuration: "6–10 reps", restSeconds: 75, progressionHint: "Clean scapular upward tilt" },
          { preferredExerciseSlug: "prone-yt-raise", movementPattern: "vertical_pull", category: "strength", sets: 3, repsOrDuration: "10 reps", restSeconds: 45, progressionHint: "2s squeeze at top" },
          { preferredExerciseSlug: "dead-bug", movementPattern: "core", category: "core", sets: 3, repsOrDuration: "10 reps/side", restSeconds: 45, progressionHint: "Zero rib flare" },
        ],
      },
      {
        dayNumber: 3,
        title: "Dedicated Mobility & Flow",
        category: "mobility",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "thoracic-open-book", movementPattern: "mobility", category: "mobility", sets: 3, repsOrDuration: "8 reps/side", restSeconds: 30, progressionHint: "Deep calm breathing" },
          { preferredExerciseSlug: "hip-90-90-flow", movementPattern: "mobility", category: "mobility", sets: 3, repsOrDuration: "8 reps/side", restSeconds: 30, progressionHint: "Sit tall without hands" },
          { preferredExerciseSlug: "bird-dog", movementPattern: "rotation", category: "core", sets: 3, repsOrDuration: "8 reps/side", restSeconds: 45, progressionHint: "Controlled hold" },
        ],
      },
      { dayNumber: 4, title: "Active Recovery", category: "recovery", isRestDay: true, slots: [{ preferredExerciseSlug: "recovery-walk-stretch", movementPattern: "recovery", category: "recovery", sets: 1, repsOrDuration: "20 min easy", restSeconds: 0, progressionHint: "Keep joints happy" }] },
      {
        dayNumber: 5,
        title: "All-Round Athletic Session",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "dumbbell-floor-press", movementPattern: "horizontal_push", category: "strength", sets: 3, repsOrDuration: "10–12 reps", restSeconds: 60, progressionHint: "Crisp pause on floor" },
          { preferredExerciseSlug: "band-seated-row", movementPattern: "horizontal_pull", category: "strength", sets: 3, repsOrDuration: "12–15 reps", restSeconds: 60, progressionHint: "Squeeze shoulder blades" },
          { preferredExerciseSlug: "glute-bridge", movementPattern: "hinge", category: "strength", sets: 3, repsOrDuration: "12–15 reps", restSeconds: 45, progressionHint: "Strong posterior lock" },
        ],
      },
      {
        dayNumber: 6,
        title: "Skill Review & Engine",
        category: "cardio",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "brisk-walk", movementPattern: "cardio", category: "cardio", sets: 1, repsOrDuration: "25 min steady", restSeconds: 0, progressionHint: "Maintain relaxed posture" },
          { preferredExerciseSlug: "forearm-plank", movementPattern: "core", category: "core", sets: 2, repsOrDuration: "35–45s", restSeconds: 45, progressionHint: "Consistent hollow brace" },
        ],
      },
      { dayNumber: 7, title: "Protected Rest Day", category: "recovery", isRestDay: true, slots: [] },
    ],
  },
] as const;

export function getTemplateForCharacter(
  characterSlug: CharacterSlug,
): CharacterWorkoutTemplate {
  return (
    CHARACTER_WORKOUT_TEMPLATES.find(
      (t) => t.characterSlug === characterSlug,
    ) ?? CHARACTER_WORKOUT_TEMPLATES[0]!
  );
}

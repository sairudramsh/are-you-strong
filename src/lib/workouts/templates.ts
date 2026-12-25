import type { CharacterSlug } from "../characters";
import type { ExerciseCategory, MovementPattern } from "./exercises";
import { FEMALE_WORKOUT_TEMPLATES } from "./female-templates";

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
  // 1. Sung Jin-Woo: High-discipline progressive full body & conditioning (5–6 exercises/day)
  {
    characterSlug: "sung-jin-woo",
    slug: "shadow-hunter-progressive-fullbody",
    name: "Shadow Hunter — Progressive Full Body",
    identity: "Balanced full-body lifts + steady conditioning",
    days: [
      {
        dayNumber: 1,
        title: "Full Body A — Push, Squat & Core",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "goblet-squat", movementPattern: "squat", category: "strength", sets: 4, repsOrDuration: "8–12 reps", restSeconds: 75, progressionHint: "Add 1–2 reps before weight" },
          { preferredExerciseSlug: "decline-push-up", movementPattern: "horizontal_push", category: "strength", sets: 4, repsOrDuration: "10–15 reps", restSeconds: 60, progressionHint: "Pause 1s at bottom" },
          { preferredExerciseSlug: "dumbbell-row", movementPattern: "horizontal_pull", category: "strength", sets: 4, repsOrDuration: "10–12 reps/side", restSeconds: 60, progressionHint: "Squeeze scapula cleanly" },
          { preferredExerciseSlug: "diamond-push-up", movementPattern: "horizontal_push", category: "strength", sets: 3, repsOrDuration: "8–12 reps", restSeconds: 60, progressionHint: "Keep elbows tucked" },
          { preferredExerciseSlug: "hollow-body-hold", movementPattern: "core", category: "core", sets: 3, repsOrDuration: "30–45s", restSeconds: 45, progressionHint: "+5s when lower back stays glued" },
          { preferredExerciseSlug: "mountain-climbers", movementPattern: "power", category: "cardio", sets: 3, repsOrDuration: "40s brisk", restSeconds: 40, progressionHint: "Level hips throughout" },
        ],
      },
      {
        dayNumber: 2,
        title: "Zone-2 Conditioning + Core & Mobility",
        category: "cardio",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "zone2-jog", movementPattern: "cardio", category: "cardio", sets: 1, repsOrDuration: "25–35 min", restSeconds: 0, progressionHint: "+2–3 min steady base" },
          { preferredExerciseSlug: "mountain-climbers", movementPattern: "power", category: "cardio", sets: 3, repsOrDuration: "45s", restSeconds: 30, progressionHint: "Sharp cadence" },
          { preferredExerciseSlug: "forearm-plank", movementPattern: "core", category: "core", sets: 3, repsOrDuration: "45–60s", restSeconds: 45, progressionHint: "Tight glutes & exhale" },
          { preferredExerciseSlug: "thoracic-open-book", movementPattern: "mobility", category: "mobility", sets: 2, repsOrDuration: "8 reps/side", restSeconds: 30, progressionHint: "Smooth slow exhale" },
        ],
      },
      {
        dayNumber: 3,
        title: "Full Body B — Pull, Hinge & Arms",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "dumbbell-rdl", movementPattern: "hinge", category: "strength", sets: 4, repsOrDuration: "10–12 reps", restSeconds: 75, progressionHint: "Slow 3s lowering" },
          { preferredExerciseSlug: "pull-up", movementPattern: "vertical_pull", category: "strength", sets: 4, repsOrDuration: "6–12 reps", restSeconds: 90, progressionHint: "Add clean dead-hang rep" },
          { preferredExerciseSlug: "dumbbell-overhead-press", movementPattern: "vertical_push", category: "strength", sets: 3, repsOrDuration: "8–12 reps", restSeconds: 60, progressionHint: "Ribs stacked down" },
          { preferredExerciseSlug: "dumbbell-curl", movementPattern: "horizontal_pull", category: "strength", sets: 3, repsOrDuration: "10–12 reps", restSeconds: 45, progressionHint: "3s lowering control" },
          { preferredExerciseSlug: "tricep-overhead-extension", movementPattern: "vertical_push", category: "strength", sets: 3, repsOrDuration: "10–12 reps", restSeconds: 45, progressionHint: "Steady upper arms" },
          { preferredExerciseSlug: "dead-bug", movementPattern: "core", category: "core", sets: 3, repsOrDuration: "10 reps/side", restSeconds: 45, progressionHint: "Lower back stays flat" },
        ],
      },
      { dayNumber: 4, title: "Active Recovery", category: "recovery", isRestDay: true, slots: [{ preferredExerciseSlug: "recovery-walk-stretch", movementPattern: "recovery", category: "recovery", sets: 1, repsOrDuration: "20 min easy", restSeconds: 0, progressionHint: "Keep effort light" }] },
      {
        dayNumber: 5,
        title: "Full Body C — Hypertrophy & Carry",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "bulgarian-split-squat", movementPattern: "lunge", category: "strength", sets: 3, repsOrDuration: "8–10 reps/leg", restSeconds: 75, progressionHint: "Control bottom inch" },
          { preferredExerciseSlug: "incline-dumbbell-press", movementPattern: "horizontal_push", category: "strength", sets: 4, repsOrDuration: "8–12 reps", restSeconds: 75, progressionHint: "2s controlled eccentric" },
          { preferredExerciseSlug: "chin-up", movementPattern: "vertical_pull", category: "strength", sets: 3, repsOrDuration: "8–12 reps", restSeconds: 75, progressionHint: "Full hang every rep" },
          { preferredExerciseSlug: "farmer-carry", movementPattern: "carry", category: "strength", sets: 3, repsOrDuration: "40m", restSeconds: 60, progressionHint: "Tall upright posture" },
          { preferredExerciseSlug: "calf-raise", movementPattern: "squat", category: "strength", sets: 3, repsOrDuration: "15–20 reps", restSeconds: 45, progressionHint: "Pause 1s peak" },
        ],
      },
      {
        dayNumber: 6,
        title: "Metabolic Conditioning & Core",
        category: "cardio",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "shadowboxing-rounds", movementPattern: "power", category: "cardio", sets: 4, repsOrDuration: "3 min round", restSeconds: 60, progressionHint: "Stay crisp & loose" },
          { preferredExerciseSlug: "walking-lunge", movementPattern: "lunge", category: "strength", sets: 3, repsOrDuration: "12 steps/leg", restSeconds: 60, progressionHint: "Smooth steady stride" },
          { preferredExerciseSlug: "mountain-climbers", movementPattern: "power", category: "cardio", sets: 3, repsOrDuration: "45s", restSeconds: 30, progressionHint: "Drive knees briskly" },
          { preferredExerciseSlug: "hip-90-90-flow", movementPattern: "mobility", category: "mobility", sets: 2, repsOrDuration: "6 reps/side", restSeconds: 30, progressionHint: "Unforced clean range" },
        ],
      },
      { dayNumber: 7, title: "Protected Rest Day", category: "recovery", isRestDay: true, slots: [] },
    ],
  },

  // 2. Baki Hanma: Heavy explosive combat strength & boxing rounds
  {
    characterSlug: "baki-hanma",
    slug: "apex-grappler-combat-power",
    name: "Apex Grappler — Combat Power",
    identity: "Upper/lower explosive strength paired with boxing rounds",
    days: [
      {
        dayNumber: 1,
        title: "Upper Combat Strength & Power",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "barbell-bench-press", movementPattern: "horizontal_push", category: "strength", sets: 4, repsOrDuration: "6–10 reps", restSeconds: 90, progressionHint: "Crisp bar speed" },
          { preferredExerciseSlug: "barbell-row", movementPattern: "horizontal_pull", category: "strength", sets: 4, repsOrDuration: "6–10 reps", restSeconds: 90, progressionHint: "Hold peak squeeze 1s" },
          { preferredExerciseSlug: "dips", movementPattern: "horizontal_push", category: "strength", sets: 3, repsOrDuration: "8–12 reps", restSeconds: 75, progressionHint: "Full controlled range" },
          { preferredExerciseSlug: "weighted-pull-up", movementPattern: "vertical_pull", category: "strength", sets: 3, repsOrDuration: "6–10 reps", restSeconds: 90, progressionHint: "No kipping" },
          { preferredExerciseSlug: "pallof-press", movementPattern: "rotation", category: "core", sets: 3, repsOrDuration: "12 reps/side", restSeconds: 45, progressionHint: "Resist all twist" },
        ],
      },
      {
        dayNumber: 2,
        title: "Boxing Rounds + Footwork Engine",
        category: "cardio",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "shadowboxing-rounds", movementPattern: "power", category: "cardio", sets: 6, repsOrDuration: "3 min round", restSeconds: 60, progressionHint: "Keep guard high" },
          { preferredExerciseSlug: "jump-rope", movementPattern: "cardio", category: "cardio", sets: 4, repsOrDuration: "2 min", restSeconds: 45, progressionHint: "Lighter faster cadence" },
          { preferredExerciseSlug: "mountain-climbers", movementPattern: "power", category: "cardio", sets: 3, repsOrDuration: "45s", restSeconds: 30, progressionHint: "Fast fighter sprint" },
          { preferredExerciseSlug: "hollow-body-hold", movementPattern: "core", category: "core", sets: 3, repsOrDuration: "40s", restSeconds: 45, progressionHint: "Tough core brace" },
        ],
      },
      {
        dayNumber: 3,
        title: "Lower Explosive Power & Hinge",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "kettlebell-swing", movementPattern: "power", category: "strength", sets: 4, repsOrDuration: "15 reps", restSeconds: 75, progressionHint: "Snappy hip lockout" },
          { preferredExerciseSlug: "goblet-squat", movementPattern: "squat", category: "strength", sets: 4, repsOrDuration: "8–12 reps", restSeconds: 75, progressionHint: "Drive briskly upward" },
          { preferredExerciseSlug: "walking-lunge", movementPattern: "lunge", category: "strength", sets: 3, repsOrDuration: "12 steps/leg", restSeconds: 60, progressionHint: "Balanced explosive step" },
          { preferredExerciseSlug: "glute-bridge", movementPattern: "hinge", category: "strength", sets: 3, repsOrDuration: "15 reps", restSeconds: 45, progressionHint: "2s glute squeeze" },
          { preferredExerciseSlug: "calf-raise", movementPattern: "squat", category: "strength", sets: 3, repsOrDuration: "20 reps", restSeconds: 45, progressionHint: "Fighter bounce elasticity" },
        ],
      },
      { dayNumber: 4, title: "Recovery & Mobility", category: "recovery", isRestDay: true, slots: [{ preferredExerciseSlug: "recovery-walk-stretch", movementPattern: "recovery", category: "recovery", sets: 1, repsOrDuration: "20 min easy", restSeconds: 0, progressionHint: "Relax shoulders & jaw" }] },
      {
        dayNumber: 5,
        title: "Full-Body Fighter Conditioning",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "chin-up", movementPattern: "vertical_pull", category: "strength", sets: 4, repsOrDuration: "8–12 reps", restSeconds: 90, progressionHint: "Full hang every rep" },
          { preferredExerciseSlug: "diamond-push-up", movementPattern: "horizontal_push", category: "strength", sets: 4, repsOrDuration: "12–15 reps", restSeconds: 60, progressionHint: "Crisp lockout speed" },
          { preferredExerciseSlug: "farmer-carry", movementPattern: "carry", category: "strength", sets: 4, repsOrDuration: "40m", restSeconds: 60, progressionHint: "Zero torso sway" },
          { preferredExerciseSlug: "hanging-leg-raise", movementPattern: "core", category: "core", sets: 3, repsOrDuration: "10–15 reps", restSeconds: 60, progressionHint: "Curl pelvis cleanly" },
          { preferredExerciseSlug: "face-pull", movementPattern: "horizontal_pull", category: "strength", sets: 3, repsOrDuration: "15 reps", restSeconds: 45, progressionHint: "Strong shoulder armor" },
        ],
      },
      {
        dayNumber: 6,
        title: "Round Intervals & Conditioning",
        category: "cardio",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "shadowboxing-rounds", movementPattern: "power", category: "cardio", sets: 5, repsOrDuration: "2 min high-focus", restSeconds: 45, progressionHint: "Stay loose under fatigue" },
          { preferredExerciseSlug: "jump-rope", movementPattern: "cardio", category: "cardio", sets: 3, repsOrDuration: "90s", restSeconds: 45, progressionHint: "Quick foot rhythm" },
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
        title: "Heavy Lower Dominance",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "barbell-back-squat", movementPattern: "squat", category: "strength", sets: 4, repsOrDuration: "5–8 reps", restSeconds: 120, progressionHint: "Small 2.5kg bump when crisp" },
          { preferredExerciseSlug: "dumbbell-rdl", movementPattern: "hinge", category: "strength", sets: 4, repsOrDuration: "8–10 reps", restSeconds: 90, progressionHint: "Control stretch tightly" },
          { preferredExerciseSlug: "bulgarian-split-squat", movementPattern: "lunge", category: "strength", sets: 3, repsOrDuration: "8–10 reps/leg", restSeconds: 75, progressionHint: "Powerful single-leg drive" },
          { preferredExerciseSlug: "calf-raise", movementPattern: "squat", category: "strength", sets: 3, repsOrDuration: "15 reps", restSeconds: 45, progressionHint: "Full stretch pause" },
          { preferredExerciseSlug: "hanging-leg-raise", movementPattern: "core", category: "core", sets: 3, repsOrDuration: "10–12 reps", restSeconds: 60, progressionHint: "Zero body swing" },
        ],
      },
      {
        dayNumber: 2,
        title: "Heavy Upper Push / Pull",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "barbell-bench-press", movementPattern: "horizontal_push", category: "strength", sets: 4, repsOrDuration: "5–8 reps", restSeconds: 120, progressionHint: "Tight shoulder blades" },
          { preferredExerciseSlug: "weighted-pull-up", movementPattern: "vertical_pull", category: "strength", sets: 4, repsOrDuration: "6–10 reps", restSeconds: 90, progressionHint: "Smooth eccentric" },
          { preferredExerciseSlug: "barbell-row", movementPattern: "horizontal_pull", category: "strength", sets: 4, repsOrDuration: "8–10 reps", restSeconds: 75, progressionHint: "Pause top rep" },
          { preferredExerciseSlug: "dips", movementPattern: "horizontal_push", category: "strength", sets: 3, repsOrDuration: "8–12 reps", restSeconds: 75, progressionHint: "Deep controlled press" },
          { preferredExerciseSlug: "face-pull", movementPattern: "horizontal_pull", category: "strength", sets: 3, repsOrDuration: "15 reps", restSeconds: 45, progressionHint: "Upper-back density" },
        ],
      },
      {
        dayNumber: 3,
        title: "Agility & Hip Elasticity",
        category: "mobility",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "jump-rope", movementPattern: "cardio", category: "cardio", sets: 5, repsOrDuration: "90s", restSeconds: 45, progressionHint: "Sharp quick foot contact" },
          { preferredExerciseSlug: "walking-lunge", movementPattern: "lunge", category: "strength", sets: 3, repsOrDuration: "12 steps/leg", restSeconds: 60, progressionHint: "Crisp deceleration" },
          { preferredExerciseSlug: "mountain-climbers", movementPattern: "power", category: "cardio", sets: 3, repsOrDuration: "45s", restSeconds: 30, progressionHint: "Explosive knee drive" },
          { preferredExerciseSlug: "hip-90-90-flow", movementPattern: "mobility", category: "mobility", sets: 3, repsOrDuration: "6 reps/side", restSeconds: 30, progressionHint: "Tall upright spine" },
        ],
      },
      { dayNumber: 4, title: "Active Recovery", category: "recovery", isRestDay: true, slots: [{ preferredExerciseSlug: "recovery-walk-stretch", movementPattern: "recovery", category: "recovery", sets: 1, repsOrDuration: "20 min easy", restSeconds: 0, progressionHint: "Full nervous-system reset" }] },
      {
        dayNumber: 5,
        title: "Heavy Hinge, Arms & Carries",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "barbell-deadlift", movementPattern: "hinge", category: "strength", sets: 3, repsOrDuration: "5 reps", restSeconds: 150, progressionHint: "Clean neutral spine only" },
          { preferredExerciseSlug: "dumbbell-overhead-press", movementPattern: "vertical_push", category: "strength", sets: 4, repsOrDuration: "8–10 reps", restSeconds: 75, progressionHint: "No lower-back lean" },
          { preferredExerciseSlug: "farmer-carry", movementPattern: "carry", category: "strength", sets: 4, repsOrDuration: "40m", restSeconds: 60, progressionHint: "Move briskly & tall" },
          { preferredExerciseSlug: "dumbbell-curl", movementPattern: "horizontal_pull", category: "strength", sets: 3, repsOrDuration: "10–12 reps", restSeconds: 45, progressionHint: "Strict arm control" },
          { preferredExerciseSlug: "tricep-overhead-extension", movementPattern: "vertical_push", category: "strength", sets: 3, repsOrDuration: "10–12 reps", restSeconds: 45, progressionHint: "Full tricep stretch" },
        ],
      },
      {
        dayNumber: 6,
        title: "Sprint Conditioning Base",
        category: "cardio",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "zone2-jog", movementPattern: "cardio", category: "cardio", sets: 1, repsOrDuration: "20–30 min easy", restSeconds: 0, progressionHint: "Include 4×15s relaxed strides" },
          { preferredExerciseSlug: "forearm-plank", movementPattern: "core", category: "core", sets: 3, repsOrDuration: "45–60s", restSeconds: 45, progressionHint: "Zero lower-back sag" },
          { preferredExerciseSlug: "thoracic-open-book", movementPattern: "mobility", category: "mobility", sets: 2, repsOrDuration: "8 reps/side", restSeconds: 30, progressionHint: "Smooth breathing" },
        ],
      },
      { dayNumber: 7, title: "Protected Rest Day", category: "recovery", isRestDay: true, slots: [] },
    ],
  },

  // 4. Saitama: Classic high-consistency bodyweight & cardio base
  {
    characterSlug: "saitama",
    slug: "broken-limiter-base-consistency",
    name: "Broken Limiter — Bodyweight & Running",
    identity: "Approachable full-volume bodyweight base + steady cardio",
    days: [
      {
        dayNumber: 1,
        title: "Bodyweight Foundations A",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "push-up", movementPattern: "horizontal_push", category: "strength", sets: 4, repsOrDuration: "10–20 reps", restSeconds: 60, progressionHint: "Add 2 reps per clean week" },
          { preferredExerciseSlug: "bodyweight-squat", movementPattern: "squat", category: "strength", sets: 4, repsOrDuration: "15–25 reps", restSeconds: 60, progressionHint: "Smooth full depth" },
          { preferredExerciseSlug: "towel-door-row", movementPattern: "horizontal_pull", category: "strength", sets: 3, repsOrDuration: "10–15 reps", restSeconds: 60, progressionHint: "Squeeze shoulder blades" },
          { preferredExerciseSlug: "forearm-plank", movementPattern: "core", category: "core", sets: 3, repsOrDuration: "40–60s", restSeconds: 45, progressionHint: "+5s per clean week" },
          { preferredExerciseSlug: "calf-raise", movementPattern: "squat", category: "strength", sets: 3, repsOrDuration: "20 reps", restSeconds: 45, progressionHint: "Strong running calves" },
        ],
      },
      {
        dayNumber: 2,
        title: "Steady Run / Walk Base",
        category: "cardio",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "zone2-jog", movementPattern: "cardio", category: "cardio", sets: 1, repsOrDuration: "25–35 min", restSeconds: 0, progressionHint: "Build effortless aerobic comfort" },
          { preferredExerciseSlug: "mountain-climbers", movementPattern: "power", category: "cardio", sets: 3, repsOrDuration: "30–40s", restSeconds: 45, progressionHint: "Steady breathing pace" },
          { preferredExerciseSlug: "dead-bug", movementPattern: "core", category: "core", sets: 3, repsOrDuration: "10 reps/side", restSeconds: 45, progressionHint: "Flat spine" },
        ],
      },
      {
        dayNumber: 3,
        title: "Bodyweight Foundations B",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "walking-lunge", movementPattern: "lunge", category: "strength", sets: 3, repsOrDuration: "12 steps/leg", restSeconds: 60, progressionHint: "Steady controlled balance" },
          { preferredExerciseSlug: "diamond-push-up", movementPattern: "horizontal_push", category: "strength", sets: 3, repsOrDuration: "8–15 reps", restSeconds: 60, progressionHint: "Clean full lockout" },
          { preferredExerciseSlug: "glute-bridge", movementPattern: "hinge", category: "strength", sets: 3, repsOrDuration: "15–20 reps", restSeconds: 45, progressionHint: "Pause 2s at top" },
          { preferredExerciseSlug: "prone-yt-raise", movementPattern: "vertical_pull", category: "strength", sets: 3, repsOrDuration: "12 reps", restSeconds: 45, progressionHint: "Clean posture lift" },
          { preferredExerciseSlug: "hollow-body-hold", movementPattern: "core", category: "core", sets: 3, repsOrDuration: "30–45s", restSeconds: 45, progressionHint: "Rock-solid trunk" },
        ],
      },
      { dayNumber: 4, title: "Rest & Mobility", category: "recovery", isRestDay: true, slots: [{ preferredExerciseSlug: "recovery-walk-stretch", movementPattern: "recovery", category: "recovery", sets: 1, repsOrDuration: "15 min gentle", restSeconds: 0, progressionHint: "Consistency over intensity" }] },
      {
        dayNumber: 5,
        title: "Endurance Bodyweight Circuit",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "decline-push-up", movementPattern: "horizontal_push", category: "strength", sets: 3, repsOrDuration: "10–15 reps", restSeconds: 60, progressionHint: "Stay crisp, zero rushing" },
          { preferredExerciseSlug: "bodyweight-squat", movementPattern: "squat", category: "strength", sets: 4, repsOrDuration: "15–25 reps", restSeconds: 60, progressionHint: "Add 2 reps next week" },
          { preferredExerciseSlug: "split-squat", movementPattern: "lunge", category: "strength", sets: 3, repsOrDuration: "10 reps/leg", restSeconds: 60, progressionHint: "Controlled tempo" },
          { preferredExerciseSlug: "bird-dog", movementPattern: "rotation", category: "core", sets: 3, repsOrDuration: "10 reps/side", restSeconds: 45, progressionHint: "Level hips throughout" },
        ],
      },
      {
        dayNumber: 6,
        title: "Progressive Cardio & Core",
        category: "cardio",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "zone2-jog", movementPattern: "cardio", category: "cardio", sets: 1, repsOrDuration: "25–40 min easy", restSeconds: 0, progressionHint: "Build aerobic comfort" },
          { preferredExerciseSlug: "forearm-plank", movementPattern: "core", category: "core", sets: 3, repsOrDuration: "45s", restSeconds: 45, progressionHint: "Unbroken hold" },
        ],
      },
      { dayNumber: 7, title: "Protected Rest Day", category: "recovery", isRestDay: true, slots: [] },
    ],
  },

  // 5. Roronoa Zoro: Heavy pulling, iron grip, carries, rotation & core
  {
    characterSlug: "roronoa-zoro",
    slug: "iron-blade-grip-core",
    name: "Iron Blade — Pull, Grip & Core",
    identity: "Heavy pulling, carries, grip stamina & rotational core",
    days: [
      {
        dayNumber: 1,
        title: "Pulling Strength & Grip Endurance",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "weighted-pull-up", movementPattern: "vertical_pull", category: "strength", sets: 4, repsOrDuration: "6–12 reps", restSeconds: 90, progressionHint: "Strong full squeeze" },
          { preferredExerciseSlug: "barbell-row", movementPattern: "horizontal_pull", category: "strength", sets: 4, repsOrDuration: "8–12 reps", restSeconds: 75, progressionHint: "Slow lowering control" },
          { preferredExerciseSlug: "dumbbell-curl", movementPattern: "horizontal_pull", category: "strength", sets: 3, repsOrDuration: "10–12 reps", restSeconds: 45, progressionHint: "Iron forearm squeeze" },
          { preferredExerciseSlug: "dead-hang", movementPattern: "carry", category: "strength", sets: 4, repsOrDuration: "35–60s", restSeconds: 60, progressionHint: "+5s grip endurance" },
          { preferredExerciseSlug: "face-pull", movementPattern: "horizontal_pull", category: "strength", sets: 3, repsOrDuration: "15 reps", restSeconds: 45, progressionHint: "Rear-delt durability" },
        ],
      },
      {
        dayNumber: 2,
        title: "Lower Stability & Heavy Carries",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "goblet-squat", movementPattern: "squat", category: "strength", sets: 4, repsOrDuration: "8–12 reps", restSeconds: 75, progressionHint: "Solid rooted stance" },
          { preferredExerciseSlug: "bulgarian-split-squat", movementPattern: "lunge", category: "strength", sets: 3, repsOrDuration: "8–10 reps/leg", restSeconds: 75, progressionHint: "Balanced hip control" },
          { preferredExerciseSlug: "farmer-carry", movementPattern: "carry", category: "strength", sets: 4, repsOrDuration: "45m", restSeconds: 60, progressionHint: "Crush handles evenly" },
          { preferredExerciseSlug: "calf-raise", movementPattern: "squat", category: "strength", sets: 3, repsOrDuration: "20 reps", restSeconds: 45, progressionHint: "Rooted ankle strength" },
        ],
      },
      {
        dayNumber: 3,
        title: "Rotational Core & Upper Push",
        category: "core",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "pallof-press", movementPattern: "rotation", category: "core", sets: 4, repsOrDuration: "12 reps/side", restSeconds: 45, progressionHint: "2s extended hold" },
          { preferredExerciseSlug: "dumbbell-overhead-press", movementPattern: "vertical_push", category: "strength", sets: 4, repsOrDuration: "8–12 reps", restSeconds: 75, progressionHint: "Lock core tight" },
          { preferredExerciseSlug: "hanging-leg-raise", movementPattern: "core", category: "core", sets: 4, repsOrDuration: "10–15 reps", restSeconds: 60, progressionHint: "Zero torso swing" },
          { preferredExerciseSlug: "bird-dog", movementPattern: "rotation", category: "core", sets: 3, repsOrDuration: "10 reps/side", restSeconds: 45, progressionHint: "Zero hip tilt" },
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
          { preferredExerciseSlug: "chin-up", movementPattern: "vertical_pull", category: "strength", sets: 4, repsOrDuration: "8–12 reps", restSeconds: 75, progressionHint: "Strict upright torso" },
          { preferredExerciseSlug: "cable-seated-row", movementPattern: "horizontal_pull", category: "strength", sets: 3, repsOrDuration: "10–12 reps", restSeconds: 75, progressionHint: "Full shoulder blade squeeze" },
          { preferredExerciseSlug: "hollow-body-hold", movementPattern: "core", category: "core", sets: 3, repsOrDuration: "45s", restSeconds: 45, progressionHint: "Maximum core tension" },
        ],
      },
      {
        dayNumber: 6,
        title: "Grip Work Capacity & Endurance",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "farmer-carry", movementPattern: "carry", category: "strength", sets: 4, repsOrDuration: "45m", restSeconds: 60, progressionHint: "Steady calm breath" },
          { preferredExerciseSlug: "dead-hang", movementPattern: "carry", category: "strength", sets: 3, repsOrDuration: "45s", restSeconds: 60, progressionHint: "Fight the burn safely" },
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
        title: "Lower Control & Explosive Drive",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "bulgarian-split-squat", movementPattern: "lunge", category: "strength", sets: 3, repsOrDuration: "8–10 reps/leg", restSeconds: 60, progressionHint: "Pause 2s bottom" },
          { preferredExerciseSlug: "bodyweight-squat", movementPattern: "squat", category: "strength", sets: 4, repsOrDuration: "15 reps", restSeconds: 60, progressionHint: "Crisp even knees" },
          { preferredExerciseSlug: "walking-lunge", movementPattern: "lunge", category: "strength", sets: 3, repsOrDuration: "12 steps/leg", restSeconds: 60, progressionHint: "Silent soft landings" },
          { preferredExerciseSlug: "calf-raise", movementPattern: "squat", category: "strength", sets: 3, repsOrDuration: "20 reps", restSeconds: 45, progressionHint: "Strong ankle elasticity" },
          { preferredExerciseSlug: "hip-90-90-flow", movementPattern: "mobility", category: "mobility", sets: 2, repsOrDuration: "6 reps/side", restSeconds: 30, progressionHint: "Smooth end-range" },
        ],
      },
      {
        dayNumber: 2,
        title: "Upper Skill Progression & Arms",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "pike-push-up", movementPattern: "vertical_push", category: "strength", sets: 4, repsOrDuration: "8–12 reps", restSeconds: 75, progressionHint: "Clean scapular upward tilt" },
          { preferredExerciseSlug: "pull-up", movementPattern: "vertical_pull", category: "strength", sets: 3, repsOrDuration: "6–10 reps", restSeconds: 75, progressionHint: "Controlled full descent" },
          { preferredExerciseSlug: "diamond-push-up", movementPattern: "horizontal_push", category: "strength", sets: 3, repsOrDuration: "10–12 reps", restSeconds: 60, progressionHint: "Elbows pinned nicely" },
          { preferredExerciseSlug: "face-pull", movementPattern: "horizontal_pull", category: "strength", sets: 3, repsOrDuration: "15 reps", restSeconds: 45, progressionHint: "Bulletproof shoulders" },
          { preferredExerciseSlug: "hollow-body-hold", movementPattern: "core", category: "core", sets: 3, repsOrDuration: "35–45s", restSeconds: 45, progressionHint: "Zero rib flare" },
        ],
      },
      {
        dayNumber: 3,
        title: "Dedicated Mobility, Core & Flow",
        category: "mobility",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "thoracic-open-book", movementPattern: "mobility", category: "mobility", sets: 3, repsOrDuration: "8 reps/side", restSeconds: 30, progressionHint: "Deep calm breathing" },
          { preferredExerciseSlug: "hip-90-90-flow", movementPattern: "mobility", category: "mobility", sets: 3, repsOrDuration: "8 reps/side", restSeconds: 30, progressionHint: "Sit tall without hands" },
          { preferredExerciseSlug: "dead-bug", movementPattern: "core", category: "core", sets: 3, repsOrDuration: "10 reps/side", restSeconds: 45, progressionHint: "Controlled slow reach" },
          { preferredExerciseSlug: "bird-dog", movementPattern: "rotation", category: "core", sets: 3, repsOrDuration: "10 reps/side", restSeconds: 45, progressionHint: "Controlled hold" },
        ],
      },
      { dayNumber: 4, title: "Active Recovery", category: "recovery", isRestDay: true, slots: [{ preferredExerciseSlug: "recovery-walk-stretch", movementPattern: "recovery", category: "recovery", sets: 1, repsOrDuration: "20 min easy", restSeconds: 0, progressionHint: "Keep joints happy" }] },
      {
        dayNumber: 5,
        title: "All-Round Athletic Session",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "incline-dumbbell-press", movementPattern: "horizontal_push", category: "strength", sets: 3, repsOrDuration: "10–12 reps", restSeconds: 60, progressionHint: "Crisp controlled tempo" },
          { preferredExerciseSlug: "band-seated-row", movementPattern: "horizontal_pull", category: "strength", sets: 4, repsOrDuration: "12–15 reps", restSeconds: 60, progressionHint: "Squeeze shoulder blades" },
          { preferredExerciseSlug: "glute-bridge", movementPattern: "hinge", category: "strength", sets: 3, repsOrDuration: "15 reps", restSeconds: 45, progressionHint: "Strong posterior lock" },
          { preferredExerciseSlug: "mountain-climbers", movementPattern: "power", category: "cardio", sets: 3, repsOrDuration: "45s", restSeconds: 30, progressionHint: "Fast athletic cadence" },
          { preferredExerciseSlug: "dumbbell-curl", movementPattern: "horizontal_pull", category: "strength", sets: 3, repsOrDuration: "10–12 reps", restSeconds: 45, progressionHint: "Full clean range" },
        ],
      },
      {
        dayNumber: 6,
        title: "Skill Review & Cardio Engine",
        category: "cardio",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "zone2-jog", movementPattern: "cardio", category: "cardio", sets: 1, repsOrDuration: "25–30 min steady", restSeconds: 0, progressionHint: "Maintain relaxed posture" },
          { preferredExerciseSlug: "jump-rope", movementPattern: "cardio", category: "cardio", sets: 3, repsOrDuration: "90s", restSeconds: 45, progressionHint: "Light elastic bounce" },
          { preferredExerciseSlug: "forearm-plank", movementPattern: "core", category: "core", sets: 3, repsOrDuration: "45s", restSeconds: 45, progressionHint: "Consistent hollow brace" },
        ],
      },
      { dayNumber: 7, title: "Protected Rest Day", category: "recovery", isRestDay: true, slots: [] },
    ],
  },
] as const;

export const ALL_WORKOUT_TEMPLATES: readonly CharacterWorkoutTemplate[] = [
  ...CHARACTER_WORKOUT_TEMPLATES,
  ...FEMALE_WORKOUT_TEMPLATES,
];

export function getTemplateForCharacter(
  characterSlug: CharacterSlug,
): CharacterWorkoutTemplate {
  return (
    ALL_WORKOUT_TEMPLATES.find(
      (t) => t.characterSlug === characterSlug,
    ) ?? CHARACTER_WORKOUT_TEMPLATES[0]!
  );
}

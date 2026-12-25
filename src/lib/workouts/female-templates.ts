import type { CharacterWorkoutTemplate } from "./templates";

export const FEMALE_WORKOUT_TEMPLATES: readonly CharacterWorkoutTemplate[] = [
  // 1. Mikasa Ackerman — Mon Full-body, Tue Cardio/core, Wed Mobility, Thu Upper, Fri Lower, Sat Endurance/core, Sun Rest
  {
    characterSlug: "mikasa-ackerman",
    slug: "crimson-scout-functional",
    name: "Crimson Scout — Functional Strength & Core",
    identity: "Full-body strength, sharp core stability & endurance",
    days: [
      {
        dayNumber: 1,
        title: "Full-Body Strength",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "goblet-squat", movementPattern: "squat", category: "strength", sets: 4, repsOrDuration: "8–12 reps", restSeconds: 75, progressionHint: "Control full depth" },
          { preferredExerciseSlug: "push-up", movementPattern: "horizontal_push", category: "strength", sets: 4, repsOrDuration: "10–15 reps", restSeconds: 60, progressionHint: "Crisp hollow torso" },
          { preferredExerciseSlug: "dumbbell-row", movementPattern: "horizontal_pull", category: "strength", sets: 4, repsOrDuration: "10–12 reps/side", restSeconds: 60, progressionHint: "Squeeze mid back" },
          { preferredExerciseSlug: "hollow-body-hold", movementPattern: "core", category: "core", sets: 3, repsOrDuration: "35–45s", restSeconds: 45, progressionHint: "Lower back glued flat" },
        ],
      },
      {
        dayNumber: 2,
        title: "Cardio & Core Engine",
        category: "cardio",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "zone2-jog", movementPattern: "cardio", category: "cardio", sets: 1, repsOrDuration: "25–35 min", restSeconds: 0, progressionHint: "Steady nasal breath" },
          { preferredExerciseSlug: "pallof-press", movementPattern: "rotation", category: "core", sets: 3, repsOrDuration: "12 reps/side", restSeconds: 45, progressionHint: "Zero torso twist" },
          { preferredExerciseSlug: "mountain-climbers", movementPattern: "power", category: "cardio", sets: 3, repsOrDuration: "40s", restSeconds: 40, progressionHint: "Fast calm cadence" },
        ],
      },
      {
        dayNumber: 3,
        title: "Mobility & Recovery",
        category: "mobility",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "thoracic-open-book", movementPattern: "mobility", category: "mobility", sets: 3, repsOrDuration: "8 reps/side", restSeconds: 30, progressionHint: "Slow deep exhales" },
          { preferredExerciseSlug: "hip-90-90-flow", movementPattern: "mobility", category: "mobility", sets: 3, repsOrDuration: "6 reps/side", restSeconds: 30, progressionHint: "Tall spine" },
          { preferredExerciseSlug: "recovery-walk-stretch", movementPattern: "recovery", category: "recovery", sets: 1, repsOrDuration: "20 min easy", restSeconds: 0, progressionHint: "Decompress joints" },
        ],
      },
      {
        dayNumber: 4,
        title: "Upper-Body Strength",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "pull-up", movementPattern: "vertical_pull", category: "strength", sets: 4, repsOrDuration: "6–10 reps", restSeconds: 90, progressionHint: "Full dead hang" },
          { preferredExerciseSlug: "dumbbell-overhead-press", movementPattern: "vertical_push", category: "strength", sets: 3, repsOrDuration: "8–12 reps", restSeconds: 60, progressionHint: "Ribs stacked down" },
          { preferredExerciseSlug: "face-pull", movementPattern: "horizontal_pull", category: "strength", sets: 3, repsOrDuration: "15 reps", restSeconds: 45, progressionHint: "Strong posture" },
          { preferredExerciseSlug: "decline-push-up", movementPattern: "horizontal_push", category: "strength", sets: 3, repsOrDuration: "8–12 reps", restSeconds: 60, progressionHint: "Pause 1s bottom" },
        ],
      },
      {
        dayNumber: 5,
        title: "Lower-Body Strength",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "bulgarian-split-squat", movementPattern: "lunge", category: "strength", sets: 3, repsOrDuration: "8–10 reps/leg", restSeconds: 75, progressionHint: "Steady front knee" },
          { preferredExerciseSlug: "dumbbell-rdl", movementPattern: "hinge", category: "strength", sets: 4, repsOrDuration: "10–12 reps", restSeconds: 75, progressionHint: "3s controlled lower" },
          { preferredExerciseSlug: "calf-raise", movementPattern: "squat", category: "strength", sets: 3, repsOrDuration: "15–20 reps", restSeconds: 45, progressionHint: "Full peak squeeze" },
        ],
      },
      {
        dayNumber: 6,
        title: "Endurance & Core",
        category: "cardio",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "shadowboxing-rounds", movementPattern: "power", category: "cardio", sets: 4, repsOrDuration: "3 min round", restSeconds: 60, progressionHint: "Light footwork" },
          { preferredExerciseSlug: "hanging-leg-raise", movementPattern: "core", category: "core", sets: 3, repsOrDuration: "10–12 reps", restSeconds: 60, progressionHint: "Curl pelvis cleanly" },
          { preferredExerciseSlug: "forearm-plank", movementPattern: "core", category: "core", sets: 3, repsOrDuration: "45–60s", restSeconds: 45, progressionHint: "Unbroken tension" },
        ],
      },
      { dayNumber: 7, title: "Protected Rest Day", category: "recovery", isRestDay: true, slots: [] },
    ],
  },

  // 2. Maki Zenin — Mon Lower, Tue Upper, Wed Active Recovery, Thu Agility/power, Fri Full-body, Sat Conditioning, Sun Rest
  {
    characterSlug: "maki-zenin",
    slug: "iron-spear-explosive-strength",
    name: "Iron Spear — Explosive Power & Mobility",
    identity: "Lower/upper heavy power, agility & mobility",
    days: [
      {
        dayNumber: 1,
        title: "Lower-Body Strength",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "barbell-back-squat", movementPattern: "squat", category: "strength", sets: 4, repsOrDuration: "6–8 reps", restSeconds: 120, progressionHint: "Crisp neutral spine" },
          { preferredExerciseSlug: "dumbbell-rdl", movementPattern: "hinge", category: "strength", sets: 4, repsOrDuration: "8–10 reps", restSeconds: 90, progressionHint: "Strong hamstring stretch" },
          { preferredExerciseSlug: "walking-lunge", movementPattern: "lunge", category: "strength", sets: 3, repsOrDuration: "12 steps/leg", restSeconds: 60, progressionHint: "Explosive drive" },
          { preferredExerciseSlug: "calf-raise", movementPattern: "squat", category: "strength", sets: 3, repsOrDuration: "15 reps", restSeconds: 45, progressionHint: "Elastic bounce" },
        ],
      },
      {
        dayNumber: 2,
        title: "Upper-Body Strength",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "barbell-bench-press", movementPattern: "horizontal_push", category: "strength", sets: 4, repsOrDuration: "6–10 reps", restSeconds: 90, progressionHint: "Packed shoulders" },
          { preferredExerciseSlug: "weighted-pull-up", movementPattern: "vertical_pull", category: "strength", sets: 4, repsOrDuration: "6–10 reps", restSeconds: 90, progressionHint: "Zero kipping" },
          { preferredExerciseSlug: "barbell-row", movementPattern: "horizontal_pull", category: "strength", sets: 3, repsOrDuration: "8–10 reps", restSeconds: 75, progressionHint: "Pause top rep" },
          { preferredExerciseSlug: "face-pull", movementPattern: "horizontal_pull", category: "strength", sets: 3, repsOrDuration: "15 reps", restSeconds: 45, progressionHint: "Shoulder durability" },
        ],
      },
      { dayNumber: 3, title: "Active Recovery", category: "recovery", isRestDay: true, slots: [{ preferredExerciseSlug: "recovery-walk-stretch", movementPattern: "recovery", category: "recovery", sets: 1, repsOrDuration: "20 min easy", restSeconds: 0, progressionHint: "Full recovery" }] },
      {
        dayNumber: 4,
        title: "Agility & Power",
        category: "cardio",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "kettlebell-swing", movementPattern: "power", category: "strength", sets: 4, repsOrDuration: "15 reps", restSeconds: 75, progressionHint: "Snappy hip lock" },
          { preferredExerciseSlug: "jump-rope", movementPattern: "cardio", category: "cardio", sets: 4, repsOrDuration: "90s", restSeconds: 45, progressionHint: "Quick contact" },
          { preferredExerciseSlug: "hip-90-90-flow", movementPattern: "mobility", category: "mobility", sets: 3, repsOrDuration: "6 reps/side", restSeconds: 30, progressionHint: "Fluid hip range" },
        ],
      },
      {
        dayNumber: 5,
        title: "Full-Body Strength",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "dumbbell-overhead-press", movementPattern: "vertical_push", category: "strength", sets: 4, repsOrDuration: "8–10 reps", restSeconds: 75, progressionHint: "Tall locked brace" },
          { preferredExerciseSlug: "farmer-carry", movementPattern: "carry", category: "strength", sets: 4, repsOrDuration: "40m", restSeconds: 60, progressionHint: "Zero torso sway" },
          { preferredExerciseSlug: "hanging-leg-raise", movementPattern: "core", category: "core", sets: 3, repsOrDuration: "10–12 reps", restSeconds: 60, progressionHint: "Controlled lower" },
        ],
      },
      {
        dayNumber: 6,
        title: "Athletic Conditioning",
        category: "cardio",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "shadowboxing-rounds", movementPattern: "power", category: "cardio", sets: 4, repsOrDuration: "2 min brisk", restSeconds: 45, progressionHint: "Stay loose & sharp" },
          { preferredExerciseSlug: "mountain-climbers", movementPattern: "power", category: "cardio", sets: 3, repsOrDuration: "45s", restSeconds: 30, progressionHint: "Drive knees crisply" },
        ],
      },
      { dayNumber: 7, title: "Protected Rest Day", category: "recovery", isRestDay: true, slots: [] },
    ],
  },

  // 3. Nobara Kugisaki — Balanced strength, cardio, coordination, flexibility (Beginner friendly)
  {
    characterSlug: "nobara-kugisaki",
    slug: "rose-striker-balanced-fitness",
    name: "Rose Striker — Balanced Fitness & Flow",
    identity: "Approachable strength, coordination, cardio & flexibility",
    days: [
      {
        dayNumber: 1,
        title: "Balanced Full Body A",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "bodyweight-squat", movementPattern: "squat", category: "strength", sets: 3, repsOrDuration: "12–15 reps", restSeconds: 60, progressionHint: "Smooth full range" },
          { preferredExerciseSlug: "incline-push-up", movementPattern: "horizontal_push", category: "strength", sets: 3, repsOrDuration: "10–12 reps", restSeconds: 60, progressionHint: "Lower surface gradually" },
          { preferredExerciseSlug: "band-seated-row", movementPattern: "horizontal_pull", category: "strength", sets: 3, repsOrDuration: "12–15 reps", restSeconds: 60, progressionHint: "Hold squeeze 1s" },
          { preferredExerciseSlug: "dead-bug", movementPattern: "core", category: "core", sets: 3, repsOrDuration: "8–10 reps/side", restSeconds: 45, progressionHint: "Back stays flat" },
        ],
      },
      {
        dayNumber: 2,
        title: "Cardio & Coordination",
        category: "cardio",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "brisk-walk", movementPattern: "cardio", category: "cardio", sets: 1, repsOrDuration: "25–30 min", restSeconds: 0, progressionHint: "Relaxed tall posture" },
          { preferredExerciseSlug: "jump-rope", movementPattern: "cardio", category: "cardio", sets: 3, repsOrDuration: "60s", restSeconds: 45, progressionHint: "Light steady rhythm" },
        ],
      },
      {
        dayNumber: 3,
        title: "Flexibility & Core",
        category: "mobility",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "hip-90-90-flow", movementPattern: "mobility", category: "mobility", sets: 3, repsOrDuration: "6 reps/side", restSeconds: 30, progressionHint: "Unforced clean range" },
          { preferredExerciseSlug: "thoracic-open-book", movementPattern: "mobility", category: "mobility", sets: 3, repsOrDuration: "8 reps/side", restSeconds: 30, progressionHint: "Breathe deeply" },
          { preferredExerciseSlug: "forearm-plank", movementPattern: "core", category: "core", sets: 3, repsOrDuration: "30–45s", restSeconds: 45, progressionHint: "Calm exhale" },
        ],
      },
      {
        dayNumber: 4,
        title: "Balanced Full Body B",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "split-squat", movementPattern: "lunge", category: "strength", sets: 3, repsOrDuration: "8–10 reps/leg", restSeconds: 60, progressionHint: "Balanced hips" },
          { preferredExerciseSlug: "glute-bridge", movementPattern: "hinge", category: "strength", sets: 3, repsOrDuration: "15 reps", restSeconds: 45, progressionHint: "2s pause at top" },
          { preferredExerciseSlug: "band-overhead-press", movementPattern: "vertical_push", category: "strength", sets: 3, repsOrDuration: "10–12 reps", restSeconds: 60, progressionHint: "Smooth press" },
          { preferredExerciseSlug: "bird-dog", movementPattern: "rotation", category: "core", sets: 3, repsOrDuration: "10 reps/side", restSeconds: 45, progressionHint: "Level hips" },
        ],
      },
      {
        dayNumber: 5,
        title: "Light Conditioning",
        category: "cardio",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "zone2-jog", movementPattern: "cardio", category: "cardio", sets: 1, repsOrDuration: "20–25 min easy", restSeconds: 0, progressionHint: "Conversational pace" },
          { preferredExerciseSlug: "calf-raise", movementPattern: "squat", category: "strength", sets: 3, repsOrDuration: "15 reps", restSeconds: 45, progressionHint: "Controlled lower" },
        ],
      },
      { dayNumber: 6, title: "Active Stretch & Flow", category: "recovery", isRestDay: true, slots: [{ preferredExerciseSlug: "recovery-walk-stretch", movementPattern: "recovery", category: "recovery", sets: 1, repsOrDuration: "20 min easy", restSeconds: 0, progressionHint: "Enjoy calm mobility" }] },
      { dayNumber: 7, title: "Protected Rest Day", category: "recovery", isRestDay: true, slots: [] },
    ],
  },

  // 4. Erza Scarlet — Mon Strength, Tue Cardio, Wed Mobility, Thu Lower, Fri Upper, Sat Full-body conditioning, Sun Rest
  {
    characterSlug: "erza-scarlet",
    slug: "titania-progressive-resistance",
    name: "Titania Armor — Progressive Resistance",
    identity: "Structured resistance splits, muscle endurance & core",
    days: [
      {
        dayNumber: 1,
        title: "Strength Training (Full Compound)",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "barbell-back-squat", movementPattern: "squat", category: "strength", sets: 4, repsOrDuration: "6–10 reps", restSeconds: 90, progressionHint: "Add 2.5kg when crisp" },
          { preferredExerciseSlug: "dumbbell-bench-press", movementPattern: "horizontal_push", category: "strength", sets: 4, repsOrDuration: "8–12 reps", restSeconds: 75, progressionHint: "Controlled 2s lower" },
          { preferredExerciseSlug: "cable-seated-row", movementPattern: "horizontal_pull", category: "strength", sets: 4, repsOrDuration: "10–12 reps", restSeconds: 75, progressionHint: "Pause peak squeeze" },
          { preferredExerciseSlug: "hollow-body-hold", movementPattern: "core", category: "core", sets: 3, repsOrDuration: "40s", restSeconds: 45, progressionHint: "Armor core brace" },
        ],
      },
      {
        dayNumber: 2,
        title: "Cardiovascular Conditioning",
        category: "cardio",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "zone2-jog", movementPattern: "cardio", category: "cardio", sets: 1, repsOrDuration: "25–35 min", restSeconds: 0, progressionHint: "Build aerobic poise" },
          { preferredExerciseSlug: "mountain-climbers", movementPattern: "power", category: "cardio", sets: 3, repsOrDuration: "40s", restSeconds: 40, progressionHint: "Steady pace" },
        ],
      },
      {
        dayNumber: 3,
        title: "Mobility & Recovery",
        category: "mobility",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "thoracic-open-book", movementPattern: "mobility", category: "mobility", sets: 3, repsOrDuration: "8 reps/side", restSeconds: 30, progressionHint: "Restore upper back" },
          { preferredExerciseSlug: "hip-90-90-flow", movementPattern: "mobility", category: "mobility", sets: 3, repsOrDuration: "6 reps/side", restSeconds: 30, progressionHint: "Calm breathing" },
        ],
      },
      {
        dayNumber: 4,
        title: "Lower-Body Strength",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "dumbbell-rdl", movementPattern: "hinge", category: "strength", sets: 4, repsOrDuration: "8–12 reps", restSeconds: 90, progressionHint: "Strong hinge" },
          { preferredExerciseSlug: "bulgarian-split-squat", movementPattern: "lunge", category: "strength", sets: 3, repsOrDuration: "8–10 reps/leg", restSeconds: 75, progressionHint: "Balanced depth" },
          { preferredExerciseSlug: "glute-bridge", movementPattern: "hinge", category: "strength", sets: 3, repsOrDuration: "15 reps", restSeconds: 45, progressionHint: "2s peak squeeze" },
        ],
      },
      {
        dayNumber: 5,
        title: "Upper-Body Strength",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "incline-dumbbell-press", movementPattern: "horizontal_push", category: "strength", sets: 4, repsOrDuration: "8–12 reps", restSeconds: 75, progressionHint: "Smooth eccentric" },
          { preferredExerciseSlug: "pull-up", movementPattern: "vertical_pull", category: "strength", sets: 4, repsOrDuration: "6–10 reps", restSeconds: 90, progressionHint: "Clean full hang" },
          { preferredExerciseSlug: "dumbbell-curl", movementPattern: "horizontal_pull", category: "strength", sets: 3, repsOrDuration: "10–12 reps", restSeconds: 45, progressionHint: "Strict arm control" },
          { preferredExerciseSlug: "tricep-overhead-extension", movementPattern: "vertical_push", category: "strength", sets: 3, repsOrDuration: "10–12 reps", restSeconds: 45, progressionHint: "Steady elbows" },
        ],
      },
      {
        dayNumber: 6,
        title: "Full-Body Conditioning",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "farmer-carry", movementPattern: "carry", category: "strength", sets: 4, repsOrDuration: "40m", restSeconds: 60, progressionHint: "Tall upright stride" },
          { preferredExerciseSlug: "kettlebell-swing", movementPattern: "power", category: "strength", sets: 4, repsOrDuration: "15 reps", restSeconds: 60, progressionHint: "Crisp hip drive" },
          { preferredExerciseSlug: "pallof-press", movementPattern: "rotation", category: "core", sets: 3, repsOrDuration: "12 reps/side", restSeconds: 45, progressionHint: "Resist rotation" },
        ],
      },
      { dayNumber: 7, title: "Protected Rest Day", category: "recovery", isRestDay: true, slots: [] },
    ],
  },

  // 5. Android 18 — Full-body strength, lower body, functional endurance
  {
    characterSlug: "android-18",
    slug: "cyber-vanguard-endurance",
    name: "Cyber Vanguard — Strength & Stamina",
    identity: "Efficient full-body strength, lower body & endurance",
    days: [
      {
        dayNumber: 1,
        title: "Full-Body Efficiency A",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "goblet-squat", movementPattern: "squat", category: "strength", sets: 4, repsOrDuration: "10–12 reps", restSeconds: 60, progressionHint: "Consistent tempo" },
          { preferredExerciseSlug: "push-up", movementPattern: "horizontal_push", category: "strength", sets: 4, repsOrDuration: "10–15 reps", restSeconds: 60, progressionHint: "Clean full reps" },
          { preferredExerciseSlug: "dumbbell-row", movementPattern: "horizontal_pull", category: "strength", sets: 4, repsOrDuration: "10–12 reps/side", restSeconds: 60, progressionHint: "Smooth control" },
          { preferredExerciseSlug: "forearm-plank", movementPattern: "core", category: "core", sets: 3, repsOrDuration: "45–60s", restSeconds: 45, progressionHint: "Calm breathing" },
        ],
      },
      {
        dayNumber: 2,
        title: "Endurance Engine",
        category: "cardio",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "zone2-jog", movementPattern: "cardio", category: "cardio", sets: 1, repsOrDuration: "30–40 min", restSeconds: 0, progressionHint: "Effortless cadence" },
          { preferredExerciseSlug: "dead-bug", movementPattern: "core", category: "core", sets: 3, repsOrDuration: "10 reps/side", restSeconds: 45, progressionHint: "Zero arch" },
        ],
      },
      {
        dayNumber: 3,
        title: "Lower-Body Power",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "bulgarian-split-squat", movementPattern: "lunge", category: "strength", sets: 3, repsOrDuration: "10 reps/leg", restSeconds: 60, progressionHint: "Even balance" },
          { preferredExerciseSlug: "dumbbell-rdl", movementPattern: "hinge", category: "strength", sets: 4, repsOrDuration: "10–12 reps", restSeconds: 75, progressionHint: "Strong hips" },
          { preferredExerciseSlug: "glute-bridge", movementPattern: "hinge", category: "strength", sets: 3, repsOrDuration: "15–20 reps", restSeconds: 45, progressionHint: "2s hold" },
          { preferredExerciseSlug: "calf-raise", movementPattern: "squat", category: "strength", sets: 3, repsOrDuration: "20 reps", restSeconds: 45, progressionHint: "Full stretch" },
        ],
      },
      { dayNumber: 4, title: "Active Recovery", category: "recovery", isRestDay: true, slots: [{ preferredExerciseSlug: "recovery-walk-stretch", movementPattern: "recovery", category: "recovery", sets: 1, repsOrDuration: "20 min easy", restSeconds: 0, progressionHint: "Reset calmly" }] },
      {
        dayNumber: 5,
        title: "Full-Body Efficiency B",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "dumbbell-overhead-press", movementPattern: "vertical_push", category: "strength", sets: 3, repsOrDuration: "10–12 reps", restSeconds: 60, progressionHint: "Ribs down" },
          { preferredExerciseSlug: "chin-up", movementPattern: "vertical_pull", category: "strength", sets: 3, repsOrDuration: "6–10 reps", restSeconds: 75, progressionHint: "Full control" },
          { preferredExerciseSlug: "farmer-carry", movementPattern: "carry", category: "strength", sets: 3, repsOrDuration: "40m", restSeconds: 60, progressionHint: "Tall posture" },
        ],
      },
      {
        dayNumber: 6,
        title: "Functional Conditioning",
        category: "cardio",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "walking-lunge", movementPattern: "lunge", category: "strength", sets: 3, repsOrDuration: "12 steps/leg", restSeconds: 45, progressionHint: "Crisp stride" },
          { preferredExerciseSlug: "mountain-climbers", movementPattern: "power", category: "cardio", sets: 3, repsOrDuration: "45s", restSeconds: 30, progressionHint: "Steady pace" },
        ],
      },
      { dayNumber: 7, title: "Protected Rest Day", category: "recovery", isRestDay: true, slots: [] },
    ],
  },

  // 6. Yor Forger — Agility, coordination, functional strength, explosive power, mobility
  {
    characterSlug: "yor-forger",
    slug: "thorn-agility-mobility",
    name: "Thorn Path — Agility, Power & Mobility",
    identity: "Sharp footwork, explosive lower body & deep mobility",
    days: [
      {
        dayNumber: 1,
        title: "Agility & Footwork",
        category: "cardio",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "jump-rope", movementPattern: "cardio", category: "cardio", sets: 5, repsOrDuration: "90s", restSeconds: 45, progressionHint: "Light elastic bounce" },
          { preferredExerciseSlug: "walking-lunge", movementPattern: "lunge", category: "strength", sets: 3, repsOrDuration: "12 steps/leg", restSeconds: 60, progressionHint: "Silent soft landings" },
          { preferredExerciseSlug: "hip-90-90-flow", movementPattern: "mobility", category: "mobility", sets: 3, repsOrDuration: "8 reps/side", restSeconds: 30, progressionHint: "Hands-free tall spine" },
        ],
      },
      {
        dayNumber: 2,
        title: "Upper Functional Strength",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "pike-push-up", movementPattern: "vertical_push", category: "strength", sets: 3, repsOrDuration: "8–12 reps", restSeconds: 75, progressionHint: "Clean shoulder control" },
          { preferredExerciseSlug: "pull-up", movementPattern: "vertical_pull", category: "strength", sets: 3, repsOrDuration: "6–10 reps", restSeconds: 75, progressionHint: "Smooth lowering" },
          { preferredExerciseSlug: "face-pull", movementPattern: "horizontal_pull", category: "strength", sets: 3, repsOrDuration: "15 reps", restSeconds: 45, progressionHint: "Upper-back poise" },
        ],
      },
      {
        dayNumber: 3,
        title: "Deep Mobility & Balance",
        category: "mobility",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "thoracic-open-book", movementPattern: "mobility", category: "mobility", sets: 3, repsOrDuration: "8 reps/side", restSeconds: 30, progressionHint: "Fluid rotation" },
          { preferredExerciseSlug: "bird-dog", movementPattern: "rotation", category: "core", sets: 3, repsOrDuration: "10 reps/side", restSeconds: 45, progressionHint: "Level poised hips" },
          { preferredExerciseSlug: "hollow-body-hold", movementPattern: "core", category: "core", sets: 3, repsOrDuration: "35s", restSeconds: 45, progressionHint: "Tight trunk control" },
        ],
      },
      {
        dayNumber: 4,
        title: "Explosive Lower Body",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "kettlebell-swing", movementPattern: "power", category: "strength", sets: 4, repsOrDuration: "15 reps", restSeconds: 75, progressionHint: "Sharp hip pop" },
          { preferredExerciseSlug: "bulgarian-split-squat", movementPattern: "lunge", category: "strength", sets: 3, repsOrDuration: "8–10 reps/leg", restSeconds: 75, progressionHint: "Controlled bottom pause" },
          { preferredExerciseSlug: "calf-raise", movementPattern: "squat", category: "strength", sets: 3, repsOrDuration: "20 reps", restSeconds: 45, progressionHint: "Ankle spring" },
        ],
      },
      { dayNumber: 5, title: "Active Recovery", category: "recovery", isRestDay: true, slots: [{ preferredExerciseSlug: "recovery-walk-stretch", movementPattern: "recovery", category: "recovery", sets: 1, repsOrDuration: "20 min easy", restSeconds: 0, progressionHint: "Stay loose" }] },
      {
        dayNumber: 6,
        title: "Precision Conditioning",
        category: "cardio",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "shadowboxing-rounds", movementPattern: "power", category: "cardio", sets: 4, repsOrDuration: "3 min round", restSeconds: 60, progressionHint: "Graceful crisp strikes" },
          { preferredExerciseSlug: "pallof-press", movementPattern: "rotation", category: "core", sets: 3, repsOrDuration: "12 reps/side", restSeconds: 45, progressionHint: "Zero torso sway" },
        ],
      },
      { dayNumber: 7, title: "Protected Rest Day", category: "recovery", isRestDay: true, slots: [] },
    ],
  },

  // 7. Tsunade — Strength, lower-body power, core stability, recovery management
  {
    characterSlug: "tsunade",
    slug: "medical-titan-strength-recovery",
    name: "Medical Titan — Strength & Recovery",
    identity: "Lower-body strength, core stability & smart recovery",
    days: [
      {
        dayNumber: 1,
        title: "Heavy Lower & Glutes",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "goblet-squat", movementPattern: "squat", category: "strength", sets: 4, repsOrDuration: "8–12 reps", restSeconds: 90, progressionHint: "Solid controlled depth" },
          { preferredExerciseSlug: "dumbbell-rdl", movementPattern: "hinge", category: "strength", sets: 4, repsOrDuration: "8–12 reps", restSeconds: 90, progressionHint: "Strong posterior hinge" },
          { preferredExerciseSlug: "glute-bridge", movementPattern: "hinge", category: "strength", sets: 3, repsOrDuration: "15 reps", restSeconds: 60, progressionHint: "2s peak squeeze" },
        ],
      },
      {
        dayNumber: 2,
        title: "Upper Strength & Posture",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "dumbbell-bench-press", movementPattern: "horizontal_push", category: "strength", sets: 4, repsOrDuration: "8–12 reps", restSeconds: 75, progressionHint: "Packed blades" },
          { preferredExerciseSlug: "dumbbell-row", movementPattern: "horizontal_pull", category: "strength", sets: 4, repsOrDuration: "10–12 reps/side", restSeconds: 75, progressionHint: "Full back squeeze" },
          { preferredExerciseSlug: "face-pull", movementPattern: "horizontal_pull", category: "strength", sets: 3, repsOrDuration: "15 reps", restSeconds: 45, progressionHint: "Protect shoulders" },
        ],
      },
      { dayNumber: 3, title: "Recovery & Restoration", category: "recovery", isRestDay: true, slots: [{ preferredExerciseSlug: "recovery-walk-stretch", movementPattern: "recovery", category: "recovery", sets: 1, repsOrDuration: "20 min easy", restSeconds: 0, progressionHint: "Strength requires rest" }] },
      {
        dayNumber: 4,
        title: "Core & Carries",
        category: "core",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "farmer-carry", movementPattern: "carry", category: "strength", sets: 4, repsOrDuration: "40m", restSeconds: 60, progressionHint: "Braced tall walk" },
          { preferredExerciseSlug: "pallof-press", movementPattern: "rotation", category: "core", sets: 3, repsOrDuration: "12 reps/side", restSeconds: 45, progressionHint: "Anti-rotation focus" },
          { preferredExerciseSlug: "forearm-plank", movementPattern: "core", category: "core", sets: 3, repsOrDuration: "45–60s", restSeconds: 45, progressionHint: "Smooth breathing" },
        ],
      },
      {
        dayNumber: 5,
        title: "Progressive Full Body",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "bulgarian-split-squat", movementPattern: "lunge", category: "strength", sets: 3, repsOrDuration: "8–10 reps/leg", restSeconds: 75, progressionHint: "Strong grounded leg" },
          { preferredExerciseSlug: "dumbbell-overhead-press", movementPattern: "vertical_push", category: "strength", sets: 3, repsOrDuration: "8–12 reps", restSeconds: 75, progressionHint: "No lumbar arch" },
          { preferredExerciseSlug: "chin-up", movementPattern: "vertical_pull", category: "strength", sets: 3, repsOrDuration: "6–10 reps", restSeconds: 90, progressionHint: "Controlled eccentric" },
        ],
      },
      {
        dayNumber: 6,
        title: "Gentle Cardio & Flow",
        category: "cardio",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "brisk-walk", movementPattern: "cardio", category: "cardio", sets: 1, repsOrDuration: "25–30 min", restSeconds: 0, progressionHint: "Easy active blood flow" },
          { preferredExerciseSlug: "hip-90-90-flow", movementPattern: "mobility", category: "mobility", sets: 2, repsOrDuration: "6 reps/side", restSeconds: 30, progressionHint: "Restore hips" },
        ],
      },
      { dayNumber: 7, title: "Protected Rest Day", category: "recovery", isRestDay: true, slots: [] },
    ],
  },

  // 8. Rukia Kuchiki — Cardio endurance, mobility, flexibility, balance, general strength (Beginner friendly)
  {
    characterSlug: "rukia-kuchiki",
    slug: "frost-balance-endurance-mobility",
    name: "Frost Balance — Endurance & Mobility",
    identity: "Aerobic base, flexibility, balance & gentle strength",
    days: [
      {
        dayNumber: 1,
        title: "Aerobic Base & Core",
        category: "cardio",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "brisk-walk", movementPattern: "cardio", category: "cardio", sets: 1, repsOrDuration: "25–30 min", restSeconds: 0, progressionHint: "Calm steady pace" },
          { preferredExerciseSlug: "dead-bug", movementPattern: "core", category: "core", sets: 3, repsOrDuration: "10 reps/side", restSeconds: 45, progressionHint: "Flat steady spine" },
        ],
      },
      {
        dayNumber: 2,
        title: "General Full-Body Strength",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "bodyweight-squat", movementPattern: "squat", category: "strength", sets: 3, repsOrDuration: "12–15 reps", restSeconds: 60, progressionHint: "Smooth full depth" },
          { preferredExerciseSlug: "incline-push-up", movementPattern: "horizontal_push", category: "strength", sets: 3, repsOrDuration: "8–12 reps", restSeconds: 60, progressionHint: "Steady core" },
          { preferredExerciseSlug: "towel-door-row", movementPattern: "horizontal_pull", category: "strength", sets: 3, repsOrDuration: "10–12 reps", restSeconds: 60, progressionHint: "Squeeze upper back" },
        ],
      },
      {
        dayNumber: 3,
        title: "Mobility & Flexibility",
        category: "mobility",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "hip-90-90-flow", movementPattern: "mobility", category: "mobility", sets: 3, repsOrDuration: "8 reps/side", restSeconds: 30, progressionHint: "Unhurried breath" },
          { preferredExerciseSlug: "thoracic-open-book", movementPattern: "mobility", category: "mobility", sets: 3, repsOrDuration: "8 reps/side", restSeconds: 30, progressionHint: "Soft shoulders" },
        ],
      },
      {
        dayNumber: 4,
        title: "Balance & Unilateral",
        category: "strength",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "split-squat", movementPattern: "lunge", category: "strength", sets: 3, repsOrDuration: "8–10 reps/leg", restSeconds: 60, progressionHint: "Steady balance" },
          { preferredExerciseSlug: "bird-dog", movementPattern: "rotation", category: "core", sets: 3, repsOrDuration: "10 reps/side", restSeconds: 45, progressionHint: "Calm level hips" },
          { preferredExerciseSlug: "calf-raise", movementPattern: "squat", category: "strength", sets: 3, repsOrDuration: "15 reps", restSeconds: 45, progressionHint: "Balanced pause" },
        ],
      },
      {
        dayNumber: 5,
        title: "Easy Cardio & Flow",
        category: "cardio",
        isRestDay: false,
        slots: [
          { preferredExerciseSlug: "zone2-jog", movementPattern: "cardio", category: "cardio", sets: 1, repsOrDuration: "20–30 min easy", restSeconds: 0, progressionHint: "Relaxed aerobic rhythm" },
          { preferredExerciseSlug: "forearm-plank", movementPattern: "core", category: "core", sets: 2, repsOrDuration: "30–45s", restSeconds: 45, progressionHint: "Smooth breathing" },
        ],
      },
      { dayNumber: 6, title: "Gentle Restoration", category: "recovery", isRestDay: true, slots: [{ preferredExerciseSlug: "recovery-walk-stretch", movementPattern: "recovery", category: "recovery", sets: 1, repsOrDuration: "20 min easy", restSeconds: 0, progressionHint: "Light calm restoration" }] },
      { dayNumber: 7, title: "Protected Rest Day", category: "recovery", isRestDay: true, slots: [] },
    ],
  },
];

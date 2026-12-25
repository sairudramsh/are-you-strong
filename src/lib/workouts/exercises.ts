export type ExerciseCategory =
  | "strength"
  | "cardio"
  | "mobility"
  | "flexibility"
  | "core"
  | "recovery";

export type MovementPattern =
  | "horizontal_push"
  | "vertical_push"
  | "horizontal_pull"
  | "vertical_pull"
  | "squat"
  | "hinge"
  | "lunge"
  | "carry"
  | "core"
  | "rotation"
  | "power"
  | "cardio"
  | "mobility"
  | "recovery";

export type ExerciseDifficulty = "beginner" | "intermediate" | "advanced";

export type EquipmentTag =
  | "none"
  | "dumbbells"
  | "resistance_bands"
  | "pull_up_bar"
  | "bench"
  | "kettlebell"
  | "barbell_plates"
  | "jump_rope"
  | "yoga_mat"
  | "gym";

export interface ExerciseItem {
  slug: string;
  name: string;
  category: ExerciseCategory;
  movementPattern: MovementPattern;
  equipmentRequired: EquipmentTag[];
  difficulty: ExerciseDifficulty;
  primaryMuscles: string[];
  secondaryMuscles: string[];
  contraindicationTags: string[];
  instructions: string;
  commonMistakes: string[];
  safetyNotes: string;
  isGentleSafe: boolean;
}

export const EXERCISE_LIBRARY: readonly ExerciseItem[] = [
  // --- HORIZONTAL PUSH ---
  {
    slug: "incline-push-up",
    name: "Incline Push-Up",
    category: "strength",
    movementPattern: "horizontal_push",
    equipmentRequired: ["none"],
    difficulty: "beginner",
    primaryMuscles: ["chest", "triceps"],
    secondaryMuscles: ["front delts", "core"],
    contraindicationTags: ["wrist"],
    instructions:
      "Place hands on an elevated sturdy surface, keep body straight from head to heels, lower chest with control, and press back up.",
    commonMistakes: ["Sagging hips", "Flaring elbows straight out"],
    safetyNotes: "Elevate hands higher if wrists or shoulders feel strained.",
    isGentleSafe: false,
  },
  {
    slug: "push-up",
    name: "Push-Up",
    category: "strength",
    movementPattern: "horizontal_push",
    equipmentRequired: ["none"],
    difficulty: "intermediate",
    primaryMuscles: ["chest", "triceps"],
    secondaryMuscles: ["shoulders", "core"],
    contraindicationTags: ["wrist", "shoulder"],
    instructions:
      "Hands slightly wider than shoulders, brace core, lower chest near floor over 2 seconds, drive up smoothly.",
    commonMistakes: ["Half reps", "Dropping the head forward"],
    safetyNotes: "Switch to elevated incline push-ups if lower back arches.",
    isGentleSafe: false,
  },
  {
    slug: "dumbbell-bench-press",
    name: "Dumbbell Bench Press",
    category: "strength",
    movementPattern: "horizontal_push",
    equipmentRequired: ["dumbbells", "bench"],
    difficulty: "intermediate",
    primaryMuscles: ["chest"],
    secondaryMuscles: ["triceps", "front delts"],
    contraindicationTags: ["shoulder"],
    instructions:
      "Lie flat with feet planted, lower dumbbells at ~45° elbow angle to chest level, press smoothly without locking hard.",
    commonMistakes: ["Bouncing at the bottom", "Excessive lower-back arch"],
    safetyNotes: "Keep shoulders packed down and back throughout.",
    isGentleSafe: false,
  },
  {
    slug: "dumbbell-floor-press",
    name: "Dumbbell Floor Press",
    category: "strength",
    movementPattern: "horizontal_push",
    equipmentRequired: ["dumbbells"],
    difficulty: "beginner",
    primaryMuscles: ["chest", "triceps"],
    secondaryMuscles: ["front delts"],
    contraindicationTags: ["shoulder"],
    instructions:
      "Lie on floor knees bent, press dumbbells overhead, lower until upper arms softly touch floor, pause, and press.",
    commonMistakes: ["Crashing elbows into the floor"],
    safetyNotes: "Natural floor stop protects shoulders from over-extension.",
    isGentleSafe: false,
  },
  {
    slug: "band-chest-press",
    name: "Resistance Band Chest Press",
    category: "strength",
    movementPattern: "horizontal_push",
    equipmentRequired: ["resistance_bands"],
    difficulty: "beginner",
    primaryMuscles: ["chest", "triceps"],
    secondaryMuscles: ["core"],
    contraindicationTags: [],
    instructions:
      "Anchor band securely behind you at chest height, brace core in staggered stance, press straight forward with control.",
    commonMistakes: ["Letting band snap back", "Leaning torso forward"],
    safetyNotes: "Check band for wear before each session.",
    isGentleSafe: false,
  },
  {
    slug: "barbell-bench-press",
    name: "Barbell Bench Press",
    category: "strength",
    movementPattern: "horizontal_push",
    equipmentRequired: ["gym"],
    difficulty: "advanced",
    primaryMuscles: ["chest", "triceps"],
    secondaryMuscles: ["front delts"],
    contraindicationTags: ["shoulder", "wrist"],
    instructions:
      "Retract shoulder blades, lower bar smoothly to mid-chest, pause briefly, drive up along a slight arc toward shoulders.",
    commonMistakes: ["Bouncing bar off chest", "Lifting hips off bench"],
    safetyNotes: "Use safety pins or a spotter on challenging sets.",
    isGentleSafe: false,
  },

  // --- VERTICAL PUSH ---
  {
    slug: "dumbbell-overhead-press",
    name: "Dumbbell Overhead Press",
    category: "strength",
    movementPattern: "vertical_push",
    equipmentRequired: ["dumbbells"],
    difficulty: "intermediate",
    primaryMuscles: ["shoulders", "triceps"],
    secondaryMuscles: ["upper chest", "core"],
    contraindicationTags: ["shoulder", "lower_back"],
    instructions:
      "Stand tall with ribs down, press dumbbells straight overhead until biceps align near ears, lower with control.",
    commonMistakes: ["Leaning back excessively", "Shrugging neck"],
    safetyNotes: "Keep glutes and abs lightly braced to protect the lumbar spine.",
    isGentleSafe: false,
  },
  {
    slug: "band-overhead-press",
    name: "Band Overhead Press",
    category: "strength",
    movementPattern: "vertical_push",
    equipmentRequired: ["resistance_bands"],
    difficulty: "beginner",
    primaryMuscles: ["shoulders"],
    secondaryMuscles: ["triceps", "core"],
    contraindicationTags: ["shoulder"],
    instructions:
      "Stand on the band with feet shoulder-width apart and press handles overhead smoothly.",
    commonMistakes: ["Arching lower back"],
    safetyNotes: "Stop short of pain if overhead range feels pinched.",
    isGentleSafe: false,
  },
  {
    slug: "pike-push-up",
    name: "Pike Push-Up",
    category: "strength",
    movementPattern: "vertical_push",
    equipmentRequired: ["none"],
    difficulty: "intermediate",
    primaryMuscles: ["shoulders", "triceps"],
    secondaryMuscles: ["upper back"],
    contraindicationTags: ["shoulder", "wrist"],
    instructions:
      "Form an inverted V with hips high, lower crown of head slightly ahead of hands, press back through shoulders.",
    commonMistakes: ["Dropping straight down instead of forward"],
    safetyNotes: "Only use if shoulders and wrists are pain-free.",
    isGentleSafe: false,
  },

  // --- HORIZONTAL PULL ---
  {
    slug: "band-seated-row",
    name: "Band Seated Row",
    category: "strength",
    movementPattern: "horizontal_pull",
    equipmentRequired: ["resistance_bands"],
    difficulty: "beginner",
    primaryMuscles: ["mid back", "lats"],
    secondaryMuscles: ["biceps", "rear delts"],
    contraindicationTags: [],
    instructions:
      "Loop band around sturdy feet or anchor, sit tall, pull elbows back along ribs, squeeze shoulder blades 1 second.",
    commonMistakes: ["Shrugging shoulders", "Swinging torso"],
    safetyNotes: "Keep spine neutral and avoid rounding forward.",
    isGentleSafe: false,
  },
  {
    slug: "dumbbell-row",
    name: "Single-Arm Dumbbell Row",
    category: "strength",
    movementPattern: "horizontal_pull",
    equipmentRequired: ["dumbbells"],
    difficulty: "beginner",
    primaryMuscles: ["lats", "mid back"],
    secondaryMuscles: ["biceps", "core"],
    contraindicationTags: ["lower_back"],
    instructions:
      "Brace one hand on a stable surface, flat back, pull dumbbell toward hip pocket, lower fully with control.",
    commonMistakes: ["Twisting torso for momentum", "Pulling straight up to chest"],
    safetyNotes: "Keep neck neutral looking slightly ahead.",
    isGentleSafe: false,
  },
  {
    slug: "cable-seated-row",
    name: "Cable Seated Row",
    category: "strength",
    movementPattern: "horizontal_pull",
    equipmentRequired: ["gym"],
    difficulty: "intermediate",
    primaryMuscles: ["mid back", "lats"],
    secondaryMuscles: ["biceps", "rear delts"],
    contraindicationTags: ["lower_back"],
    instructions:
      "Sit upright with slight knee bend, pull handle cleanly to lower ribs, pause, return smoothly.",
    commonMistakes: ["Swinging backward to cheat weight"],
    safetyNotes: "Maintain braced upright posture.",
    isGentleSafe: false,
  },
  {
    slug: "towel-door-row",
    name: "Bodyweight Isometric Towel Row",
    category: "strength",
    movementPattern: "horizontal_pull",
    equipmentRequired: ["none"],
    difficulty: "beginner",
    primaryMuscles: ["upper back", "lats"],
    secondaryMuscles: ["biceps", "forearms"],
    contraindicationTags: [],
    instructions:
      "Loop a sturdy towel around a solid vertical post or doorframe (pulling INTO the closed latch side), lean back safely, row chest toward hands.",
    commonMistakes: ["Pulling on an unlatched door edge"],
    safetyNotes: "Always verify anchor stability before pulling bodyweight.",
    isGentleSafe: false,
  },

  // --- VERTICAL PULL ---
  {
    slug: "pull-up",
    name: "Pull-Up",
    category: "strength",
    movementPattern: "vertical_pull",
    equipmentRequired: ["pull_up_bar"],
    difficulty: "intermediate",
    primaryMuscles: ["lats", "upper back"],
    secondaryMuscles: ["biceps", "forearms", "core"],
    contraindicationTags: ["shoulder"],
    instructions:
      "Dead hang with slight shoulder engagement, pull chest toward bar keeping ribs stacked, lower under full control.",
    commonMistakes: ["Kipping momentum", "Half range of motion"],
    safetyNotes: "Use resistance-band assistance or negatives if needed.",
    isGentleSafe: false,
  },
  {
    slug: "lat-pulldown",
    name: "Lat Pulldown",
    category: "strength",
    movementPattern: "vertical_pull",
    equipmentRequired: ["gym"],
    difficulty: "beginner",
    primaryMuscles: ["lats"],
    secondaryMuscles: ["biceps", "mid back"],
    contraindicationTags: ["shoulder"],
    instructions:
      "Grip bar slightly wider than shoulders, pull down to upper chest while drawing elbows toward pockets.",
    commonMistakes: ["Pulling behind the neck", "Excessive leaning back"],
    safetyNotes: "Never pull behind the head.",
    isGentleSafe: false,
  },
  {
    slug: "band-lat-pulldown",
    name: "Band Lat Pulldown",
    category: "strength",
    movementPattern: "vertical_pull",
    equipmentRequired: ["resistance_bands"],
    difficulty: "beginner",
    primaryMuscles: ["lats", "upper back"],
    secondaryMuscles: ["biceps"],
    contraindicationTags: [],
    instructions:
      "Anchor band high safely or kneel pulling ends outward and down to collarbone level.",
    commonMistakes: ["Letting wrists bend sharply"],
    safetyNotes: "Control the return phase.",
    isGentleSafe: false,
  },
  {
    slug: "prone-yt-raise",
    name: "Prone Y-T Floor Pull",
    category: "strength",
    movementPattern: "vertical_pull",
    equipmentRequired: ["none"],
    difficulty: "beginner",
    primaryMuscles: ["upper back", "rear delts"],
    secondaryMuscles: ["lower traps"],
    contraindicationTags: [],
    instructions:
      "Lie face down gently, draw shoulder blades back and down, lift arms into a Y then T shape for 2-second holds.",
    commonMistakes: ["Cranking neck up"],
    safetyNotes: "Great zero-equipment posture alternative.",
    isGentleSafe: true,
  },

  // --- SQUAT ---
  {
    slug: "bodyweight-squat",
    name: "Bodyweight Squat",
    category: "strength",
    movementPattern: "squat",
    equipmentRequired: ["none"],
    difficulty: "beginner",
    primaryMuscles: ["quads", "glutes"],
    secondaryMuscles: ["core", "adductors"],
    contraindicationTags: ["knee"],
    instructions:
      "Feet shoulder-width apart, sit hips back and down keeping heels flat and chest tall, drive up through mid-foot.",
    commonMistakes: ["Knees caving inward", "Heels popping up"],
    safetyNotes: "Stop at a comfortable pain-free depth.",
    isGentleSafe: true,
  },
  {
    slug: "goblet-squat",
    name: "Goblet Squat",
    category: "strength",
    movementPattern: "squat",
    equipmentRequired: ["dumbbells"],
    difficulty: "beginner",
    primaryMuscles: ["quads", "glutes"],
    secondaryMuscles: ["upper back", "core"],
    contraindicationTags: ["knee"],
    instructions:
      "Hold one dumbbell or kettlebell tight against chest, squat smoothly between knees, stand tall.",
    commonMistakes: ["Letting weight pull chest forward"],
    safetyNotes: "Use box target if building depth confidence.",
    isGentleSafe: false,
  },
  {
    slug: "barbell-back-squat",
    name: "Barbell Back Squat",
    category: "strength",
    movementPattern: "squat",
    equipmentRequired: ["gym"],
    difficulty: "advanced",
    primaryMuscles: ["quads", "glutes"],
    secondaryMuscles: ["lower back", "core"],
    contraindicationTags: ["knee", "lower_back"],
    instructions:
      "Rack bar across upper traps, brace 360°, squat to controlled depth with knees tracking toes, drive smoothly up.",
    commonMistakes: ["Rounding lower back at bottom", "Rushing eccentric"],
    safetyNotes: "Always train inside safety arms.",
    isGentleSafe: false,
  },
  {
    slug: "band-squat",
    name: "Resistance Band Squat",
    category: "strength",
    movementPattern: "squat",
    equipmentRequired: ["resistance_bands"],
    difficulty: "beginner",
    primaryMuscles: ["quads", "glutes"],
    secondaryMuscles: ["core"],
    contraindicationTags: ["knee"],
    instructions:
      "Stand on band and hook handles over shoulders, squat down smoothly and push up against tension.",
    commonMistakes: ["Allowing knees to cave"],
    safetyNotes: "Adjust depth to avoid joint discomfort.",
    isGentleSafe: false,
  },

  // --- HINGE ---
  {
    slug: "glute-bridge",
    name: "Glute Bridge",
    category: "strength",
    movementPattern: "hinge",
    equipmentRequired: ["none"],
    difficulty: "beginner",
    primaryMuscles: ["glutes"],
    secondaryMuscles: ["hamstrings", "core"],
    contraindicationTags: [],
    instructions:
      "Lie on back with knees bent, brace core, drive through heels lifting hips until shoulders-hips-knees align.",
    commonMistakes: ["Hyperextending lower back at top"],
    safetyNotes: "Low joint stress and beginner friendly.",
    isGentleSafe: true,
  },
  {
    slug: "dumbbell-rdl",
    name: "Dumbbell Romanian Deadlift",
    category: "strength",
    movementPattern: "hinge",
    equipmentRequired: ["dumbbells"],
    difficulty: "intermediate",
    primaryMuscles: ["hamstrings", "glutes"],
    secondaryMuscles: ["forearms", "mid back"],
    contraindicationTags: ["lower_back"],
    instructions:
      "Hold dumbbells close to thighs, soften knees, hinge hips far back with flat spine until mid-shin stretch, drive hips forward.",
    commonMistakes: ["Squatting instead of hinging", "Rounding upper/lower back"],
    safetyNotes: "Keep weights gliding close to your legs.",
    isGentleSafe: false,
  },
  {
    slug: "barbell-deadlift",
    name: "Barbell Trap/Conventional Deadlift",
    category: "strength",
    movementPattern: "hinge",
    equipmentRequired: ["gym"],
    difficulty: "advanced",
    primaryMuscles: ["glutes", "hamstrings", "back"],
    secondaryMuscles: ["grip", "core"],
    contraindicationTags: ["lower_back"],
    instructions:
      "Mid-foot under bar, flat rigid spine, take slack out of bar, push floor away smoothly to lockout.",
    commonMistakes: ["Jerking bar off floor", "Hips shooting up early"],
    safetyNotes: "Prioritize crisp form over maximal load.",
    isGentleSafe: false,
  },

  // --- LUNGE ---
  {
    slug: "split-squat",
    name: "Bodyweight Split Squat",
    category: "strength",
    movementPattern: "lunge",
    equipmentRequired: ["none"],
    difficulty: "beginner",
    primaryMuscles: ["quads", "glutes"],
    secondaryMuscles: ["calves", "core"],
    contraindicationTags: ["knee", "ankle"],
    instructions:
      "Stagger stance comfortably, lower back knee vertically toward floor while front shin stays stable, drive up.",
    commonMistakes: ["Narrow tightrope balance stance"],
    safetyNotes: "Hold onto a wall lightly if balance is developing.",
    isGentleSafe: false,
  },
  {
    slug: "dumbbell-split-squat",
    name: "Dumbbell Split Squat",
    category: "strength",
    movementPattern: "lunge",
    equipmentRequired: ["dumbbells"],
    difficulty: "intermediate",
    primaryMuscles: ["quads", "glutes"],
    secondaryMuscles: ["forearms", "core"],
    contraindicationTags: ["knee"],
    instructions:
      "Hold dumbbells at sides in staggered stance, descend under control, press up through front heel.",
    commonMistakes: ["Front knee collapsing inward"],
    safetyNotes: "Reduce range of motion if knee feels irritated.",
    isGentleSafe: false,
  },

  // --- CARRY & GRIP ---
  {
    slug: "farmer-carry",
    name: "Dumbbell Farmer Carry",
    category: "strength",
    movementPattern: "carry",
    equipmentRequired: ["dumbbells"],
    difficulty: "beginner",
    primaryMuscles: ["forearms", "traps", "core"],
    secondaryMuscles: ["glutes"],
    contraindicationTags: ["lower_back", "wrist"],
    instructions:
      "Hold heavy dumbbells at sides, pack shoulders gently, walk tall with short steady steps without leaning.",
    commonMistakes: ["Shrugging neck or leaning sideways"],
    safetyNotes: "Set weights down safely with hinged hips.",
    isGentleSafe: false,
  },
  {
    slug: "dead-hang",
    name: "Bar Dead Hang",
    category: "strength",
    movementPattern: "carry",
    equipmentRequired: ["pull_up_bar"],
    difficulty: "beginner",
    primaryMuscles: ["forearms", "grip"],
    secondaryMuscles: ["lats", "shoulders"],
    contraindicationTags: ["shoulder"],
    instructions:
      "Grip overhead bar comfortably and hang with active slightly depressed shoulders for timed intervals.",
    commonMistakes: ["Dropping straight down awkwardly"],
    safetyNotes: "Step down safely onto floor or box.",
    isGentleSafe: false,
  },

  // --- CORE & ROTATION ---
  {
    slug: "forearm-plank",
    name: "Forearm Plank",
    category: "core",
    movementPattern: "core",
    equipmentRequired: ["none"],
    difficulty: "beginner",
    primaryMuscles: ["abs", "deep core"],
    secondaryMuscles: ["shoulders", "glutes"],
    contraindicationTags: ["shoulder"],
    instructions:
      "Elbows under shoulders, squeeze glutes, keep ribs pulled slightly down in a crisp straight line.",
    commonMistakes: ["Hips sagging", "Holding breath"],
    safetyNotes: "Breathe steadily through every set.",
    isGentleSafe: true,
  },
  {
    slug: "dead-bug",
    name: "Dead Bug Core Control",
    category: "core",
    movementPattern: "core",
    equipmentRequired: ["none"],
    difficulty: "beginner",
    primaryMuscles: ["deep core", "abs"],
    secondaryMuscles: ["hip flexors"],
    contraindicationTags: [],
    instructions:
      "Lie on back pressing lower back gently to floor, extend opposite arm and leg slowly while exhaling.",
    commonMistakes: ["Lower back lifting off mat"],
    safetyNotes: "Spine-friendly core builder.",
    isGentleSafe: true,
  },
  {
    slug: "pallof-press",
    name: "Band Anti-Rotation Pallof Press",
    category: "core",
    movementPattern: "rotation",
    equipmentRequired: ["resistance_bands"],
    difficulty: "beginner",
    primaryMuscles: ["obliques", "core"],
    secondaryMuscles: ["shoulders"],
    contraindicationTags: [],
    instructions:
      "Stand sideways to anchor, hold band at sternum, press straight out resisting twisting force, pause 2 seconds.",
    commonMistakes: ["Letting hips rotate toward anchor"],
    safetyNotes: "Ideal rotational stability work.",
    isGentleSafe: true,
  },
  {
    slug: "bird-dog",
    name: "Bird-Dog Anti-Rotation",
    category: "core",
    movementPattern: "rotation",
    equipmentRequired: ["none"],
    difficulty: "beginner",
    primaryMuscles: ["core", "lower back stabilizers"],
    secondaryMuscles: ["glutes", "shoulders"],
    contraindicationTags: ["knee", "wrist"],
    instructions:
      "From hands and knees, slowly reach opposite arm and leg level without twisting hips, hold 2 seconds.",
    commonMistakes: ["Swinging leg too high and arching back"],
    safetyNotes: "Place a folded mat under knees.",
    isGentleSafe: true,
  },

  // --- POWER ---
  {
    slug: "shadowboxing-rounds",
    name: "Shadowboxing Conditioning Rounds",
    category: "cardio",
    movementPattern: "power",
    equipmentRequired: ["none"],
    difficulty: "intermediate",
    primaryMuscles: ["shoulders", "cardio"],
    secondaryMuscles: ["core", "calves"],
    contraindicationTags: ["shoulder"],
    instructions:
      "Light bouncing stance, throw crisp controlled straight punches and footwork pivots for timed 2–3 minute rounds.",
    commonMistakes: ["Snapping elbows too hard into lockout"],
    safetyNotes: "Focus on crisp technique and breathing rhythm.",
    isGentleSafe: false,
  },
  {
    slug: "kettlebell-swing",
    name: "Kettlebell / Dumbbell Hip Swing",
    category: "strength",
    movementPattern: "power",
    equipmentRequired: ["kettlebell"],
    difficulty: "intermediate",
    primaryMuscles: ["glutes", "hamstrings"],
    secondaryMuscles: ["core", "grip"],
    contraindicationTags: ["lower_back"],
    instructions:
      "Hinge sharply and drive hips explosively to float weight to chest height — arms stay relaxed guides.",
    commonMistakes: ["Squatting instead of hinging", "Lifting with shoulders"],
    safetyNotes: "Requires pain-free hinge mechanics first.",
    isGentleSafe: false,
  },

  // --- CARDIO ---
  {
    slug: "brisk-walk",
    name: "Brisk Incline / Outdoor Walk",
    category: "cardio",
    movementPattern: "cardio",
    equipmentRequired: ["none"],
    difficulty: "beginner",
    primaryMuscles: ["cardio", "legs"],
    secondaryMuscles: ["glutes"],
    contraindicationTags: [],
    instructions:
      "Walk at a steady, brisk conversation pace with tall posture and relaxed arm swing.",
    commonMistakes: ["Slouching forward"],
    safetyNotes: "Safe foundational aerobic builder.",
    isGentleSafe: true,
  },
  {
    slug: "zone2-jog",
    name: "Easy Zone-2 Jog / Run",
    category: "cardio",
    movementPattern: "cardio",
    equipmentRequired: ["none"],
    difficulty: "intermediate",
    primaryMuscles: ["cardio", "legs"],
    secondaryMuscles: ["core"],
    contraindicationTags: ["knee", "ankle", "high_impact"],
    instructions:
      "Steady easy pace where you can still speak full sentences. Alternate walk/jog intervals if building base.",
    commonMistakes: ["Running too fast every session"],
    safetyNotes: "Substitute brisk walking if joints feel sore.",
    isGentleSafe: false,
  },
  {
    slug: "jump-rope",
    name: "Jump Rope Intervals",
    category: "cardio",
    movementPattern: "cardio",
    equipmentRequired: ["jump_rope"],
    difficulty: "intermediate",
    primaryMuscles: ["calves", "cardio"],
    secondaryMuscles: ["forearms", "shoulders"],
    contraindicationTags: ["knee", "ankle", "high_impact"],
    instructions:
      "Small light rebounds off balls of feet using crisp wrist turns for timed intervals.",
    commonMistakes: ["Jumping too high off the floor"],
    safetyNotes: "Use cushioned surface and supportive shoes.",
    isGentleSafe: false,
  },

  // --- MOBILITY / RECOVERY ---
  {
    slug: "thoracic-open-book",
    name: "Thoracic Open-Book Mobility",
    category: "mobility",
    movementPattern: "mobility",
    equipmentRequired: ["none"],
    difficulty: "beginner",
    primaryMuscles: ["upper back", "chest"],
    secondaryMuscles: ["shoulders"],
    contraindicationTags: [],
    instructions:
      "Lie on side knees bent, rotate top arm smoothly across body opening chest while following hand with eyes.",
    commonMistakes: ["Letting top knee lift off floor"],
    safetyNotes: "Gentle spine and shoulder decompression.",
    isGentleSafe: true,
  },
  {
    slug: "hip-90-90-flow",
    name: "90/90 Hip Mobility Flow",
    category: "mobility",
    movementPattern: "mobility",
    equipmentRequired: ["none"],
    difficulty: "beginner",
    primaryMuscles: ["hips", "glutes"],
    secondaryMuscles: ["groin"],
    contraindicationTags: ["knee"],
    instructions:
      "Sit tall with both knees at 90°, gently rotate knees side to side keeping chest proud and breathing slowly.",
    commonMistakes: ["Forcing end-range into sharp pain"],
    safetyNotes: "Use hands behind hips for support anytime.",
    isGentleSafe: true,
  },
  {
    slug: "recovery-walk-stretch",
    name: "Active Recovery Walk & Full-Body Stretch",
    category: "recovery",
    movementPattern: "recovery",
    equipmentRequired: ["none"],
    difficulty: "beginner",
    primaryMuscles: ["full body"],
    secondaryMuscles: ["cardio"],
    contraindicationTags: [],
    instructions:
      "15–20 minutes easy walk followed by slow nasal breathing and gentle hamstring, hip, chest, and calf holds.",
    commonMistakes: ["Bouncing in stretches"],
    safetyNotes: "Never penalised; accelerates next-session readiness.",
    isGentleSafe: true,
  },

  // --- STRONGER / ADVANCED ADDITIONS ---
  {
    slug: "decline-push-up",
    name: "Decline Push-Up",
    category: "strength",
    movementPattern: "horizontal_push",
    equipmentRequired: ["none"],
    difficulty: "intermediate",
    primaryMuscles: ["upper chest", "shoulders", "triceps"],
    secondaryMuscles: ["core"],
    contraindicationTags: ["shoulder", "wrist"],
    instructions:
      "Elevate feet on a sturdy bench or step, keep torso rigid, lower chest smoothly toward floor, drive back up.",
    commonMistakes: ["Sagging lower back", "Incomplete range"],
    safetyNotes: "Use standard push-ups if shoulders pinch.",
    isGentleSafe: false,
  },
  {
    slug: "diamond-push-up",
    name: "Diamond Push-Up",
    category: "strength",
    movementPattern: "horizontal_push",
    equipmentRequired: ["none"],
    difficulty: "intermediate",
    primaryMuscles: ["triceps", "inner chest"],
    secondaryMuscles: ["front delts", "core"],
    contraindicationTags: ["wrist", "shoulder"],
    instructions:
      "Hands close under sternum forming a diamond, keep elbows tucked near ribs, lower with control and press up.",
    commonMistakes: ["Flaring elbows wide"],
    safetyNotes: "Use elevated surface if wrists feel tight.",
    isGentleSafe: false,
  },
  {
    slug: "incline-dumbbell-press",
    name: "Incline Dumbbell Press",
    category: "strength",
    movementPattern: "horizontal_push",
    equipmentRequired: ["dumbbells", "bench"],
    difficulty: "intermediate",
    primaryMuscles: ["upper chest", "front delts"],
    secondaryMuscles: ["triceps"],
    contraindicationTags: ["shoulder"],
    instructions:
      "Set bench to 30° incline, lower dumbbells to upper chest with control, drive straight up without bouncing.",
    commonMistakes: ["Bench angle too steep"],
    safetyNotes: "Keep feet planted and shoulder blades retracted.",
    isGentleSafe: false,
  },
  {
    slug: "dips",
    name: "Parallel Bar / Chair Dips",
    category: "strength",
    movementPattern: "horizontal_push",
    equipmentRequired: ["gym"],
    difficulty: "advanced",
    primaryMuscles: ["chest", "triceps"],
    secondaryMuscles: ["front delts", "core"],
    contraindicationTags: ["shoulder", "wrist"],
    instructions:
      "Support bodyweight on parallel bars, lean slightly forward, lower to ~90° elbow bend, press cleanly to lockout.",
    commonMistakes: ["Shrugging shoulders up near ears", "Dropping too deep"],
    safetyNotes: "Stop immediately if front shoulder discomfort occurs.",
    isGentleSafe: false,
  },
  {
    slug: "dumbbell-curl",
    name: "Standing Dumbbell Bicep Curl",
    category: "strength",
    movementPattern: "horizontal_pull",
    equipmentRequired: ["dumbbells"],
    difficulty: "beginner",
    primaryMuscles: ["biceps"],
    secondaryMuscles: ["forearms"],
    contraindicationTags: [],
    instructions:
      "Elbows pinned softly beside ribs, curl weights up smoothly without swinging torso, lower over 2–3 seconds.",
    commonMistakes: ["Using lower-back momentum"],
    safetyNotes: "Keep wrists straight throughout.",
    isGentleSafe: false,
  },
  {
    slug: "tricep-overhead-extension",
    name: "Dumbbell Overhead Tricep Extension",
    category: "strength",
    movementPattern: "vertical_push",
    equipmentRequired: ["dumbbells"],
    difficulty: "intermediate",
    primaryMuscles: ["triceps"],
    secondaryMuscles: ["core"],
    contraindicationTags: ["shoulder"],
    instructions:
      "Hold one dumbbell overhead with both hands, keep upper arms steady, bend elbows smoothly behind head, extend cleanly.",
    commonMistakes: ["Arching lower back"],
    safetyNotes: "Use controlled tempo to protect elbow tendons.",
    isGentleSafe: false,
  },
  {
    slug: "chin-up",
    name: "Underhand Chin-Up",
    category: "strength",
    movementPattern: "vertical_pull",
    equipmentRequired: ["pull_up_bar"],
    difficulty: "intermediate",
    primaryMuscles: ["lats", "biceps"],
    secondaryMuscles: ["forearms", "upper back"],
    contraindicationTags: ["shoulder", "wrist"],
    instructions:
      "Supinated shoulder-width grip, drive elbows down pulling chin cleanly past bar, lower to full arm extension.",
    commonMistakes: ["Half reps without full lowering"],
    safetyNotes: "Use resistance band assistance if still building reps.",
    isGentleSafe: false,
  },
  {
    slug: "weighted-pull-up",
    name: "Weighted / Strict Pull-Up",
    category: "strength",
    movementPattern: "vertical_pull",
    equipmentRequired: ["gym"],
    difficulty: "advanced",
    primaryMuscles: ["lats", "upper back"],
    secondaryMuscles: ["biceps", "forearms", "core"],
    contraindicationTags: ["shoulder"],
    instructions:
      "Strict vertical pull from dead hang with added dip-belt weight or slow 3-second tempo once bodyweight sets are easy.",
    commonMistakes: ["Swinging legs for momentum"],
    safetyNotes: "Earn 10+ clean bodyweight reps before adding load.",
    isGentleSafe: false,
  },
  {
    slug: "barbell-row",
    name: "Bent-Over Barbell Row",
    category: "strength",
    movementPattern: "horizontal_pull",
    equipmentRequired: ["gym"],
    difficulty: "advanced",
    primaryMuscles: ["mid back", "lats"],
    secondaryMuscles: ["biceps", "rear delts", "lower back"],
    contraindicationTags: ["lower_back"],
    instructions:
      "Hinge firmly at ~45° with flat spine, row bar cleanly to lower ribs, pause 1s, lower under control.",
    commonMistakes: ["Heaving torso upright to cheat reps"],
    safetyNotes: "Stop if lumbar rounding appears.",
    isGentleSafe: false,
  },
  {
    slug: "face-pull",
    name: "Band / Cable Face Pull",
    category: "strength",
    movementPattern: "horizontal_pull",
    equipmentRequired: ["resistance_bands"],
    difficulty: "beginner",
    primaryMuscles: ["rear delts", "upper back"],
    secondaryMuscles: ["rotator cuff"],
    contraindicationTags: [],
    instructions:
      "Pull handles high toward forehead with elbows wide and hands rotating back behind ears, squeeze 1 second.",
    commonMistakes: ["Using too heavy resistance and arching back"],
    safetyNotes: "Excellent shoulder durability builder.",
    isGentleSafe: true,
  },
  {
    slug: "bulgarian-split-squat",
    name: "Bulgarian Split Squat",
    category: "strength",
    movementPattern: "lunge",
    equipmentRequired: ["dumbbells", "bench"],
    difficulty: "advanced",
    primaryMuscles: ["quads", "glutes"],
    secondaryMuscles: ["hamstrings", "core"],
    contraindicationTags: ["knee", "ankle"],
    instructions:
      "Rear foot elevated behind you, lower straight down with controlled torso lean until front thigh reaches parallel, drive up.",
    commonMistakes: ["Stance too short putting pressure on knee"],
    safetyNotes: "Master bodyweight split squats first.",
    isGentleSafe: false,
  },
  {
    slug: "walking-lunge",
    name: "Alternating Walking Lunge",
    category: "strength",
    movementPattern: "lunge",
    equipmentRequired: ["none"],
    difficulty: "intermediate",
    primaryMuscles: ["quads", "glutes"],
    secondaryMuscles: ["calves", "core"],
    contraindicationTags: ["knee", "ankle"],
    instructions:
      "Step forward smoothly, drop back knee softly toward floor, drive up cleanly through front foot into next step.",
    commonMistakes: ["Slamming rear knee into floor"],
    safetyNotes: "Keep front knee tracking cleanly over toes.",
    isGentleSafe: false,
  },
  {
    slug: "calf-raise",
    name: "Standing Single/Double Calf Raise",
    category: "strength",
    movementPattern: "squat",
    equipmentRequired: ["none"],
    difficulty: "beginner",
    primaryMuscles: ["calves"],
    secondaryMuscles: ["ankle stabilizers"],
    contraindicationTags: ["ankle"],
    instructions:
      "Rise tall onto balls of feet for a 1-second peak hold, lower slowly over 2–3 seconds to full stretch.",
    commonMistakes: ["Bouncing rapidly through bottom"],
    safetyNotes: "Use wall support lightly for balance.",
    isGentleSafe: true,
  },
  {
    slug: "hanging-leg-raise",
    name: "Hanging Knee / Leg Raise",
    category: "core",
    movementPattern: "core",
    equipmentRequired: ["pull_up_bar"],
    difficulty: "advanced",
    primaryMuscles: ["lower abs", "hip flexors"],
    secondaryMuscles: ["forearms", "grip"],
    contraindicationTags: ["shoulder", "lower_back"],
    instructions:
      "Hang with active shoulders, curl pelvis upward lifting knees or straight legs smoothly without swinging.",
    commonMistakes: ["Using body swing momentum"],
    safetyNotes: "Bend knees cleanly if straight-leg reps arch back.",
    isGentleSafe: false,
  },
  {
    slug: "hollow-body-hold",
    name: "Hollow Body Hold",
    category: "core",
    movementPattern: "core",
    equipmentRequired: ["none"],
    difficulty: "intermediate",
    primaryMuscles: ["deep core", "abs"],
    secondaryMuscles: ["hip flexors"],
    contraindicationTags: ["lower_back"],
    instructions:
      "Press entire lower back flat against floor, lift shoulders and straight legs slightly off mat, hold steady breath.",
    commonMistakes: ["Lower back popping off floor"],
    safetyNotes: "Tuck knees if lumbar arch begins.",
    isGentleSafe: false,
  },
  {
    slug: "mountain-climbers",
    name: "Fast Mountain Climbers",
    category: "cardio",
    movementPattern: "power",
    equipmentRequired: ["none"],
    difficulty: "intermediate",
    primaryMuscles: ["core", "cardio"],
    secondaryMuscles: ["shoulders", "quads"],
    contraindicationTags: ["wrist", "shoulder", "high_impact"],
    instructions:
      "From crisp plank, drive alternating knees sharply toward chest while keeping hips low and level.",
    commonMistakes: ["Hips bouncing upward like a pike"],
    safetyNotes: "Slow tempo down if wrists feel overloaded.",
    isGentleSafe: false,
  },
] as const;

export function getExerciseBySlug(slug: string): ExerciseItem | undefined {
  return EXERCISE_LIBRARY.find((ex) => ex.slug === slug);
}

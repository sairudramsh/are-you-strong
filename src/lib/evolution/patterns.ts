import { EXERCISE_LIBRARY, type ExerciseDifficulty, type ExerciseItem, type MovementPattern } from "@/lib/workouts/exercises";
import { extractContraindications } from "@/lib/workouts/engine";

export { EXERCISE_LIBRARY };
export type { ExerciseDifficulty, ExerciseItem, MovementPattern };

export function extractContraindicationsSafe(notes: string): Set<string> {
  return extractContraindications(notes);
}

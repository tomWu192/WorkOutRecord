import type {
  ExerciseLog,
  ExerciseSet,
  WorkoutSession,
} from "../types/fitness";
export function estimate1RM(weightKg: number, reps: number) {
  if (!weightKg || !reps) return 0;
  return reps === 1
    ? weightKg
    : Math.round(weightKg * (1 + reps / 30) * 10) / 10;
}
export function totalVolume(exercises: ExerciseLog[]) {
  return exercises
    .flatMap((e) => e.sets)
    .reduce((sum, s) => sum + (s.completed ? s.weightKg * s.reps : 0), 0);
}
export function previousBest(
  history: WorkoutSession[],
  exerciseId: string,
): ExerciseSet | undefined {
  for (const session of history) {
    const sets = session.exercises
      .find((e) => e.exerciseId === exerciseId)
      ?.sets.filter((s) => s.completed);
    if (sets?.length)
      return sets.sort((a, b) => b.estimated1RM - a.estimated1RM)[0];
  }
}

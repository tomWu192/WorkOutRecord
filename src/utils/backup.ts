import { z } from "zod";
import type { FitnessAppBackup } from "../types/fitness";
import { dateKey } from "../constants/seedData.ts";
const positive = z.number().positive(),
  integer = z.number().int().positive(),
  percent = z.number().min(0).max(100);
const id = z.string().min(1),
  note = z.string().optional(),
  common = { id, date: z.iso.date() };
const group = z.object({
  id,
  weightKg: z.number().nonnegative(),
  reps: z.number().int().nonnegative(),
  completed: z.boolean(),
  estimated1RM: z.number().nonnegative(),
});
const exercise = z.object({ exerciseId: id, name: id, sets: z.array(group) });
function records<T extends { id: string }>(schema: z.ZodType<T>) {
  return z
    .array(schema)
    .refine((rows) => new Set(rows.map((r) => r.id)).size === rows.length);
}
export const schema = z.object({
  version: z.literal("1.0.0"),
  exportedAt: z.iso.datetime({ offset: true }),
  settings: z.object({
    theme: z.enum(["light", "dark", "system"]),
    targetBodyFatPercent: percent,
    dailyStepGoal: integer,
    weeklyWorkoutGoal: integer.max(7),
    defaultRestSeconds: integer,
  }),
  bodyMetrics: records(
    z.object({
      ...common,
      weightKg: positive,
      bodyFatPercent: percent,
      skeletalMuscleKg: positive,
      visceralFat: z.number().nonnegative().optional(),
      bmr: positive.optional(),
      note,
    }),
  ),
  workoutSessions: records(
    z.object({
      ...common,
      dayTemplateId: id,
      dayTitle: id,
      exercises: z.array(exercise),
      totalVolume: z.number().nonnegative(),
      durationMinutes: z.number().nonnegative().optional(),
    }),
  ),
  activityLogs: records(
    z.object({
      ...common,
      steps: z.number().int().nonnegative(),
      cardioType: z.enum(["run", "basketball", "hiit", "other"]).optional(),
      cardioMinutes: z.number().nonnegative().optional(),
      note,
    }),
  ),
});
export function download(data: FitnessAppBackup) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
  );
  link.download = "fitness-backup-" + dateKey() + ".json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

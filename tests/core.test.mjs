import { test } from "node:test";
import assert from "node:assert/strict";
import {
  estimate1RM,
  totalVolume,
  previousBest,
} from "../src/utils/calculators.ts";
import { schema } from "../src/utils/backup.ts";
import { defaults, template } from "../src/constants/seedData.ts";
test("Epley exceptions and rounding", () => {
  assert.deepEqual(
    [
      [60, 8],
      [50, 1],
      [0, 9],
      [30, 0],
      [52, 7],
    ].map((a) => estimate1RM(...a)),
    [76, 50, 0, 0, 64.1],
  );
});
test("completed sets and most recent best", () => {
  const exercises = template(0);
  const [first, second, third] = exercises[0].sets;
  Object.assign(first, {
    weightKg: 60,
    reps: 8,
    completed: true,
    estimated1RM: 76,
  });
  Object.assign(second, {
    weightKg: 50,
    reps: 6,
    completed: true,
    estimated1RM: 60,
  });
  Object.assign(third, { weightKg: 100, reps: 10, estimated1RM: 133.3 });
  assert.equal(totalVolume(exercises), 780);
  assert.equal(
    previousBest(
      [{ exercises: template(1) }, { exercises }],
      exercises[0].exerciseId,
    ),
    first,
  );
  assert.deepEqual(
    template(3).map((e) => e.sets.length),
    [4, 4, 3, 1],
  );
});
test("backup requires supported version, valid nested records and goals", () => {
  const data = {
    version: "1.0.0",
    exportedAt: new Date().toISOString(),
    settings: defaults,
    bodyMetrics: [],
    activityLogs: [],
    workoutSessions: [],
  };
  assert.deepEqual(schema.parse(data), data);
  for (const fields of [
    { version: "2" },
    { settings: { ...defaults, weeklyWorkoutGoal: 8 } },
    { activityLogs: [{ id: "a", date: "2025-02-29", steps: 20 }] },
    { workoutSessions: [{}] },
  ])
    assert.equal(schema.safeParse({ ...data, ...fields }).success, false);
});

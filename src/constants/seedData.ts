import { format, subDays } from "date-fns";
import type {
  AppSettings,
  ExerciseLog,
  BodyMetricRecord,
} from "../types/fitness";
export const defaults: AppSettings = {
  theme: "system",
  targetBodyFatPercent: 15,
  dailyStepGoal: 7000,
  weeklyWorkoutGoal: 4,
  defaultRestSeconds: 90,
};
export const days = [
  {
    id: "day-1-chest",
    title: "胸 / 三頭",
    names: ["槓鈴臥推", "上斜啞鈴臥推", "機械式夾胸", "滑輪三頭下壓"],
  },
  {
    id: "day-2-back",
    title: "背 / 二頭",
    names: ["滑輪下拉", "坐姿划船", "單臂啞鈴划船", "啞鈴彎舉"],
  },
  {
    id: "day-3-legs",
    title: "腿 / 核心",
    names: ["槓鈴深蹲", "羅馬尼亞硬舉", "腿推舉", "懸垂抬腿 / 平板支撐"],
  },
  {
    id: "day-4-shoulders",
    title: "肩 / 有氧 HIIT",
    names: ["機械式肩推", "啞鈴側平舉", "臉拉", "跑步機／間歇有氧"],
  },
];
export const dateKey = (d = new Date()) => format(d, "yyyy-MM-dd");
export const uid = () =>
  crypto.randomUUID?.() ?? Date.now() + "-" + Math.random();
export function template(day: number): ExerciseLog[] {
  return days[day].names.map((name, i) => ({
    name,
    exerciseId: days[day].id + "-" + i,
    sets: Array.from(
      {
        length:
          day === 3 && i === 3 ? 1 : i === 0 || (day === 3 && i === 1) ? 4 : 3,
      },
      () => ({
        id: uid(),
        weightKg: 0,
        reps: day === 3 && i === 3 ? 15 : 0,
        completed: false,
        estimated1RM: 0,
      }),
    ),
  }));
}
export function sampleMetrics(today: Date): BodyMetricRecord[] {
  const fat = [
    18.4, 18.9, 18.6, 19.3, 19, 19.5, 19.8, 19.4, 20, 20.3, 19.9, 20.6, 20.4,
    20.8, 21.2, 21, 21.6, 22.1, 21.7, 22.5,
  ];
  const muscle = [
    32.6, 32.4, 32.5, 32.2, 32, 32.3, 32, 31.7, 31.9, 31.6, 31.4, 31.7, 31.5,
    31.1, 31.3, 31, 30.7, 31, 30.6, 30.4,
  ];
  return fat.map((bodyFatPercent, i) => ({
    id: "demo" + i,
    date: dateKey(subDays(today, i < 15 ? i * 2 : 30 + (i - 14) * 21)),
    bodyFatPercent,
    skeletalMuscleKg: muscle[i],
    weightKg:
      [
        72.5, 72.8, 72.6, 73, 72.9, 73.4, 73.6, 73.3, 73.8, 73.5, 74, 74.2,
        73.9, 74.5, 74.4,
      ][i] ?? 75 + i / 10,
  }));
}

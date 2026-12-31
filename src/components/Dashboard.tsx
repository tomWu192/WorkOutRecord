import {
  Scale,
  Droplet,
  BicepsFlexed,
  Dumbbell as Weight,
  Footprints,
  Plus,
  ArrowDownRight,
  ArrowUpRight,
  Flame,
  Play,
  Timer,
  Layers,
  ChevronRight,
  CalendarCheck,
} from "lucide-react";
import { startOfWeek } from "date-fns";
import { dateKey, days, sampleMetrics } from "../constants/seedData";
import type { FitnessAppBackup } from "../types/fitness";
import { Button } from "./ui/button";
import { Dumbbell } from "./Dumbbell";
import { Trend } from "./Charts";
import { cardio } from "./Forms";
interface Props {
  data: FitnessAppBackup;
  demo: boolean;
  day: number;
  train: () => void;
  add: () => void;
  checkIn: () => void;
  resume: boolean;
}
function Spark({ values, id }: { values: number[]; id: string }) {
  const low = Math.min(...values),
    range = Math.max(...values) - low || 1;
  const points = values.map((v, i) => [
    (i * 100) / (values.length - 1),
    32 - ((v - low) / range) * 28,
  ]);
  const path = points.reduce(
    (s, [x, y], i) =>
      i
        ? s + ` C${x - 5},${points[i - 1][1]} ${x - 5},${y} ${x},${y}`
        : `M0,${y}`,
    "",
  );
  return (
    <svg
      aria-hidden
      className="spark"
      viewBox="0 0 100 44"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor="currentColor" stopOpacity=".21" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path fill={`url(#${id})`} d={path + " V44 H0Z"} />
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        vectorEffect="non-scaling-stroke"
        d={path}
      />
    </svg>
  );
}
const metrics = [
  { key: "weightKg", label: "體重", Icon: Scale, color: "blue", unit: "kg" },
  {
    key: "bodyFatPercent",
    label: "體脂率",
    Icon: Droplet,
    color: "orange",
    unit: "%",
  },
  {
    key: "skeletalMuscleKg",
    label: "骨骼肌重",
    Icon: BicepsFlexed,
    color: "green",
    unit: "kg",
  },
] as const;
export function Dashboard({
  data,
  demo,
  day,
  train,
  add,
  checkIn,
  resume,
}: Props) {
  const { settings: s, workoutSessions, activityLogs } = data;
  const rows = demo ? sampleMetrics(new Date()) : data.bodyMetrics;
  const week = dateKey(startOfWeek(new Date(), { weekStartsOn: 1 }));
  const count = demo
    ? Math.min(3, s.weeklyWorkoutGoal)
    : new Set(
        workoutSessions
          .filter((w) => w.date >= week && w.date <= dateKey())
          .map((w) => w.date),
      ).size;
  const activity = activityLogs.find((a) => a.date === dateKey());
  const steps = demo ? 5280 : (activity?.steps ?? 0);
  const progress = Math.min(100, (steps / s.dailyStepGoal) * 100);
  return (
    <>
      <div className="hero">
        <div className="waves" />
        <Dumbbell />
        <div className="relative">
          <div className="flex items-center gap-2 font-bold">
            <Weight size={20} />
            今日訓練
          </div>
          <h3 className="my-2 text-2xl md:text-3xl font-extrabold max-w-[62%] sm:max-w-none">
            Day {day + 1} <span className="font-light opacity-60 mx-1">·</span>{" "}
            {days[day].title}
          </h3>
          <div className="flex items-center gap-2 text-blue-100 text-[13px]">
            <Layers size={15} />4 個動作
            <span className="mx-1 opacity-50">|</span>
            <Timer size={15} />約 60 分鐘
          </div>
          <div className="mt-5 flex gap-3">
            <Button className="bg-white text-blue-700" onClick={train}>
              <Play fill="currentColor" />
              {resume ? "繼續重訓" : "開始今日重訓"}
            </Button>
            <Button
              className="border border-white/50 bg-white/10"
              onClick={add}
            >
              <Plus />
              新增體組成
            </Button>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        {metrics.map(({ key, label, Icon, color, unit }) => {
          const diff =
            rows.length > 1 ? +(rows[0][key] - rows[1][key]).toFixed(1) : null;
          const gap = rows.length
            ? +(rows[0].bodyFatPercent - s.targetBodyFatPercent).toFixed(1)
            : 0;
          return (
            <section key={key} className={"kpi " + color}>
              <h4>
                <i>
                  <Icon />
                </i>
                {label}
              </h4>
              <strong>
                {rows[0]?.[key].toFixed(1) ?? "—"} <small>{unit}</small>
              </strong>
              <div className="delta">
                {key === "bodyFatPercent" && rows.length ? (
                  gap > 0 ? (
                    "距目標 " + gap.toFixed(1) + "%"
                  ) : (
                    "已達目標"
                  )
                ) : diff === null ? (
                  "尚無比較"
                ) : diff === 0 ? (
                  "持平"
                ) : (
                  <>
                    {diff > 0 ? <ArrowUpRight /> : <ArrowDownRight />}
                    {Math.abs(diff).toFixed(1)} {unit}
                  </>
                )}
              </div>
              {rows.length > 1 && (
                <Spark
                  id={color}
                  values={rows
                    .slice(0, 12)
                    .reverse()
                    .map((r) => r[key])}
                />
              )}
            </section>
          );
        })}
        <section className="kpi purple">
          <h4>
            <i>
              <CalendarCheck />
            </i>
            本週重訓
          </h4>
          <strong>
            {count} <small>/ {s.weeklyWorkoutGoal} 天</small>
          </strong>
          <div className="flex gap-1.5 mt-3">
            {Array.from({ length: s.weeklyWorkoutGoal }, (_, i) => (
              <div
                key={i}
                className={
                  "h-2 flex-1 rounded-full " +
                  (i < count ? "bg-[var(--accent)]" : "bg-soft")
                }
              />
            ))}
          </div>
        </section>
      </div>
      <div className="grid gap-4 xl:gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(300px,1fr)]">
        <Trend rows={rows} target={s.targetBodyFatPercent} />
        <section>
          <div className="between">
            <h2>
              <Footprints />
              今日活動
            </h2>
            <button
              className="flex items-center text-primary font-bold"
              onClick={checkIn}
            >
              打卡
              <ChevronRight size={17} />
            </button>
          </div>
          <div className="step-ring">
            <svg viewBox="0 0 160 160">
              <circle cx="80" cy="80" r="70" stroke="var(--soft)" />
              <circle
                cx="80"
                cy="80"
                r="70"
                stroke="var(--primary)"
                pathLength="100"
                strokeDasharray={progress + " 100"}
                strokeLinecap="round"
              />
            </svg>
            <Footprints className="text-primary" />
            <b className="text-3xl font-extrabold">{steps.toLocaleString()}</b>
            <span className="text-muted text-xs">
              / {s.dailyStepGoal.toLocaleString()} 步
            </span>
          </div>
          <p className="text-center text-muted mb-4">
            {progress === 100 ? (
              "已達成今日目標！"
            ) : (
              <>
                還差{" "}
                <b className="text-primary">
                  {(s.dailyStepGoal - steps).toLocaleString()}
                </b>{" "}
                步達標
              </>
            )}
          </p>
          <div className="between border-t pt-4">
            <span className="flex items-center gap-2">
              <Flame className="text-orange-500" size={19} />
              {activity?.cardioType
                ? cardio[activity.cardioType]
                : demo
                  ? "跑步"
                  : "有氧運動"}
            </span>
            <b>
              {demo
                ? "30 分鐘"
                : activity?.cardioMinutes
                  ? activity.cardioMinutes + " 分鐘"
                  : "尚未打卡"}
            </b>
          </div>
        </section>
      </div>
    </>
  );
}

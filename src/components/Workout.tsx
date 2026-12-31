import { Check, Timer, History } from "lucide-react";
import { days, uid, template } from "../constants/seedData";
import { previousBest, totalVolume, estimate1RM } from "../utils/calculators";
import type {
  WorkoutSession,
  ExerciseLog,
  ExerciseSet,
} from "../types/fitness";
import { Button } from "./ui/button";
import { VolumeChart } from "./Charts";
import { useState } from "react";
export interface Draft {
  day: number;
  exercises: ExerciseLog[];
}
interface Props {
  draft: Draft;
  update: (d: Draft) => void;
  history: WorkoutSession[];
  rest: () => void;
  finish: (w: WorkoutSession) => void;
  today: string;
}
export function Workout({
  draft,
  update,
  history,
  rest,
  finish,
  today,
}: Props) {
  const { day, exercises } = draft;
  const [detail, setDetail] = useState("");
  const total = totalVolume(exercises);
  const completed = exercises.some((e) => e.sets.some((s) => s.completed));
  function change(
    index: number,
    setIndex: number,
    patch: Partial<ExerciseSet>,
  ) {
    const next = structuredClone(exercises);
    const s = Object.assign(next[index].sets[setIndex], patch);
    s.estimated1RM = estimate1RM(s.weightKg, s.reps);
    update({ day, exercises: next });
    if (patch.completed) rest();
  }
  function switchDay(i: number) {
    if (i === day) return;
    if (
      exercises.some((e) =>
        e.sets.some(
          (s) =>
            s.completed ||
            s.weightKg ||
            (s.reps && !(day === 3 && e === exercises[3])),
        ),
      ) &&
      !confirm("切換課表會捨棄目前草稿，確定切換？")
    )
      return;
    update({ day: i, exercises: template(i) });
  }
  return (
    <>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        {days.map((d, i) => (
          <Button
            key={d.id}
            variant={i === day ? "default" : "outline"}
            className="px-1 text-xs sm:text-sm"
            onClick={() => switchDay(i)}
          >
            Day {i + 1}　{d.title}
          </Button>
        ))}
      </div>
      <div className="between">
        <div>
          總訓練容量{" "}
          <b className="text-primary text-lg">{total.toLocaleString()} kg</b>
        </div>
        <Button
          disabled={!completed}
          onClick={() =>
            finish({
              id: uid(),
              date: today,
              dayTemplateId: days[day].id,
              dayTitle: "Day " + (day + 1) + " " + days[day].title,
              exercises,
              totalVolume: total,
            })
          }
        >
          <Check />
          完成訓練
        </Button>
      </div>
      <div className="grid xl:grid-cols-2 gap-4">
        {exercises.map((exercise, i) => {
          const best = previousBest(history, exercise.exerciseId);
          const hiit = day === 3 && i === 3;
          return (
            <section key={exercise.exerciseId}>
              <h2>{exercise.name}</h2>
              <p className="text-muted my-2 text-xs">
                上次：
                {best
                  ? hiit
                    ? best.reps + " 分鐘"
                    : best.weightKg +
                      " kg × " +
                      best.reps +
                      " 下 ｜ 1RM " +
                      best.estimated1RM +
                      " kg"
                  : "尚無紀錄"}
              </p>
              <div className="sets text-muted text-xs">
                <span>組</span>
                <span>{!hiit && "重量 kg"}</span>
                <span>{hiit ? "分鐘" : "次數"}</span>
                <span>{!hiit && "1RM kg"}</span>
                <span>完成</span>
              </div>
              {exercise.sets.map((s, j) => (
                <div className="sets mt-2" key={s.id}>
                  <b>{j + 1}</b>
                  {hiit ? (
                    <span />
                  ) : (
                    <input
                      aria-label={exercise.name + "第" + (j + 1) + "組重量"}
                      type="number"
                      min="0"
                      inputMode="decimal"
                      placeholder="0"
                      value={s.weightKg || ""}
                      onChange={(e) =>
                        change(i, j, { weightKg: Math.max(0, +e.target.value) })
                      }
                    />
                  )}
                  <input
                    type="number"
                    aria-label={
                      exercise.name +
                      "第" +
                      (j + 1) +
                      "組" +
                      (hiit ? "分鐘" : "次數")
                    }
                    min="0"
                    inputMode="numeric"
                    value={s.reps || ""}
                    placeholder="0"
                    onChange={(e) => {
                      const reps = Math.max(0, Math.floor(+e.target.value));
                      change(i, j, {
                        reps,
                        ...(!reps && { completed: false }),
                      });
                    }}
                  />
                  <b className="text-primary">{!hiit && s.estimated1RM}</b>
                  <Button
                    aria-label={exercise.name + "第" + (j + 1) + "組完成"}
                    disabled={!s.reps}
                    aria-pressed={s.completed}
                    variant={s.completed ? "default" : "outline"}
                    className="px-0"
                    onClick={() => change(i, j, { completed: !s.completed })}
                  >
                    <Check />
                  </Button>
                </div>
              ))}
            </section>
          );
        })}
      </div>
      <VolumeChart sessions={history} />
      <section>
        <h2>
          <History />
          重訓紀錄
        </h2>
        {!history.length && (
          <p className="empty">完成訓練後，會在這裡顯示紀錄。</p>
        )}
        {history.map((w) => (
          <div className="mt-4 pt-3 border-t" key={w.id}>
            <button
              className="between w-full flex-wrap gap-2"
              aria-expanded={detail === w.id}
              onClick={() => setDetail(detail === w.id ? "" : w.id)}
            >
              <span>
                {w.date}　{w.dayTitle}
              </span>
              <b className="text-primary">
                {w.totalVolume.toLocaleString()} kg{" "}
                {detail === w.id ? "−" : "＋"}
              </b>
            </button>
            {detail === w.id &&
              w.exercises.map((e) => (
                <p className="mt-3 text-muted" key={e.exerciseId}>
                  {e.name}　
                  {e.sets
                    .filter((s) => s.completed)
                    .map((s) =>
                      e.exerciseId === "day-4-shoulders-3"
                        ? s.reps + " 分鐘"
                        : s.weightKg + " kg × " + s.reps,
                    )
                    .join("、") || "—"}
                </p>
              ))}
          </div>
        ))}
      </section>
    </>
  );
}
export function TimerBar({
  seconds,
  start,
}: {
  seconds: number;
  start: (n: number) => void;
}) {
  return (
    <div className="timer">
      <b className="flex items-center gap-1">
        <Timer size={17} />
        {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
      </b>
      {[60, 90, 120].map((n) => (
        <button key={n} onClick={() => start(n)}>
          {n}s
        </button>
      ))}
      <button onClick={() => start(seconds + 15)}>+15s</button>
      <button onClick={() => start(0)}>略過</button>
    </div>
  );
}

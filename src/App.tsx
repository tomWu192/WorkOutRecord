import { useState, useEffect } from "react";
import {
  CalendarDays,
  LayoutDashboard,
  ChartSpline,
  Dumbbell,
  Settings2,
  Sun,
  Moon,
  Plus,
  Pencil,
  Trash2,
  HardDrive,
  Activity,
  History,
} from "lucide-react";
import { format } from "date-fns";
import { zhTW } from "date-fns/locale/zh-TW";
import { defaults, dateKey, template, days } from "./constants/seedData";
import type {
  ActivityLog,
  BodyMetricRecord,
  FitnessAppBackup,
  WorkoutSession,
} from "./types/fitness";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { useRestTimer } from "./hooks/useRestTimer";
import { Dashboard } from "./components/Dashboard";
import { Trend, VolumeChart } from "./components/Charts";
import { ActivityForm, MetricsForm, Settings } from "./components/Forms";
import { Workout, TimerBar, type Draft } from "./components/Workout";
import { Button } from "./components/ui/button";
const pages = ["總覽", "體組成", "重訓", "設定與備份"];
const icons = [LayoutDashboard, ChartSpline, Dumbbell, Settings2];
const keys = [
  "fitness_body_metrics_v1",
  "fitness_workout_sessions_v1",
  "fitness_activity_logs_v1",
  "fitness_settings_v1",
  "fitness_draft_v1",
  "fitness_demo_v1",
];
function newest<T extends { date: string }>(rows: T[]) {
  return [...rows].sort((a, b) => b.date.localeCompare(a.date));
}
export default function App() {
  const [page, go] = useState(0);
  const [modal, open] = useState("");
  const [editing, edit] = useState<BodyMetricRecord>();
  const [now, time] = useState(new Date());
  const [system, setSystem] = useState(
    matchMedia("(prefers-color-scheme:dark)").matches,
  );
  const [metrics, setMetrics] = useLocalStorage<BodyMetricRecord[]>(
    keys[0],
    [],
  );
  const [workouts, setWorkouts] = useLocalStorage<WorkoutSession[]>(
    keys[1],
    [],
  );
  const [logs, setLogs] = useLocalStorage<ActivityLog[]>(keys[2], []);
  const [settings, configure] = useLocalStorage(keys[3], defaults);
  const [draft, update] = useLocalStorage<Draft | null>(keys[4], null);
  const [preview, showDemo] = useLocalStorage(keys[5], true);
  const timer = useRestTimer();
  const dark = settings.theme === "system" ? system : settings.theme === "dark";
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);
  useEffect(() => {
    const media = matchMedia("(prefers-color-scheme:dark)");
    const sync = () => setSystem(media.matches);
    media.addEventListener("change", sync);
    const interval = setInterval(() => time(new Date()), 30000);
    return () => {
      media.removeEventListener("change", sync);
      clearInterval(interval);
    };
  }, []);
  useEffect(() => {
    // Some browsers return a Promise, which React cannot use as effect cleanup.
    void window.scrollTo(0, 0);
  }, [page]);
  const today = dateKey(now);
  const bodyMetrics = newest(metrics),
    workoutSessions = newest(workouts);
  const data: FitnessAppBackup = {
    version: "1.0.0",
    exportedAt: new Date().toISOString(),
    bodyMetrics,
    workoutSessions,
    activityLogs: logs,
    settings,
  };
  const demo = preview && !metrics.length && !logs.length && !workouts.length;
  const day =
    draft?.day ??
    (days.findIndex((d) => d.id === workoutSessions[0]?.dayTemplateId) + 1) % 4;
  function navigate(i: number) {
    if (i === 2 && !draft) update({ day, exercises: template(day) });
    go(i);
  }
  function restore(backup: FitnessAppBackup) {
    const old = keys.map((key) => localStorage.getItem(key));
    try {
      update(null);
      showDemo(false);
      configure(backup.settings);
      setMetrics(backup.bodyMetrics);
      setLogs(backup.activityLogs);
      setWorkouts(backup.workoutSessions);
      timer.start(0);
      return true;
    } catch {
      keys.forEach((k) => localStorage.removeItem(k));
      old.forEach((v, i) => {
        if (v !== null) localStorage.setItem(keys[i], v);
      });
      location.reload();
      return false;
    }
  }
  function add(row?: BodyMetricRecord) {
    edit(row);
    open("metric");
  }
  return (
    <>
      <aside>
        <button className="brand" onClick={() => navigate(0)}>
          <i>
            <Activity size={27} strokeWidth={3} />
          </i>
          FitLog
        </button>
        <nav>
          {icons.map((Icon, i) => (
            <button
              key={i}
              aria-current={page === i ? "page" : undefined}
              onClick={() => navigate(i)}
            >
              <Icon size={21} />
              {pages[i]}
            </button>
          ))}
        </nav>
        <div className="local">
          <HardDrive size={18} />
          資料儲存於本機
        </div>
      </aside>
      <main className={timer.seconds ? "resting" : ""}>
        <header className="between">
          <div className="flex items-center gap-3">
            <h1>
              {page === 0 ? "健身總覽" : page === 2 ? "重訓日誌" : pages[page]}
            </h1>
            {demo && page === 0 && (
              <button
                title="切換至個人資料"
                className="demo"
                onClick={() => showDemo(false)}
              >
                範例資料 ×
              </button>
            )}
          </div>
          <div className="flex items-center gap-4">
            <span className="date">
              <CalendarDays size={17} />
              {format(now, "yyyy年M月d日 EEEE", { locale: zhTW })}
            </span>
            <Button
              aria-label="切換深淺色"
              variant="outline"
              className="size-10 px-0 rounded-full"
              onClick={() =>
                configure({ ...settings, theme: dark ? "light" : "dark" })
              }
            >
              {dark ? <Sun /> : <Moon />}
            </Button>
          </div>
        </header>
        {page === 0 && (
          <Dashboard
            data={data}
            demo={demo}
            day={day}
            resume={!!draft}
            add={() => add()}
            checkIn={() => open("activity")}
            train={() => navigate(2)}
          />
        )}
        {page === 1 && (
          <>
            <div className="between">
              <b>Tanita 體組成紀錄</b>
              <Button onClick={() => add()}>
                <Plus />
                新增體組成
              </Button>
            </div>
            <Trend rows={bodyMetrics} target={settings.targetBodyFatPercent} />
            <section>
              <h2>
                <History />
                歷史紀錄
              </h2>
              {!metrics.length && (
                <p className="empty">新增第一筆測量，開始追蹤身體變化。</p>
              )}
              {bodyMetrics.map((r) => (
                <div key={r.id} className="between border-t mt-4 pt-4 gap-2">
                  <div className="min-w-0 break-words">
                    <b>{r.date}</b>
                    <p className="my-1">
                      體重 {r.weightKg} kg　體脂 {r.bodyFatPercent}%　骨骼肌{" "}
                      {r.skeletalMuscleKg} kg
                    </p>
                    <p className="text-muted">
                      {r.visceralFat != null &&
                        "內臟脂肪 " + r.visceralFat + "　"}
                      {r.bmr && "BMR " + r.bmr + " kcal　"}
                      {r.note}
                    </p>
                  </div>
                  <div className="flex">
                    <Button
                      variant="ghost"
                      aria-label="編輯"
                      onClick={() => add(r)}
                    >
                      <Pencil />
                    </Button>
                    <Button
                      aria-label="刪除"
                      variant="ghost"
                      onClick={() => {
                        if (confirm("確定刪除這筆測量？"))
                          setMetrics(metrics.filter((m) => m.id !== r.id));
                      }}
                    >
                      <Trash2 />
                    </Button>
                  </div>
                </div>
              ))}
            </section>
          </>
        )}
        {page === 2 && draft && (
          <Workout
            today={today}
            draft={draft}
            update={(d) => {
              if (d.day !== day) timer.start(0);
              update(d);
            }}
            history={workoutSessions}
            rest={() => timer.start(settings.defaultRestSeconds)}
            finish={(w) => {
              setWorkouts([w, ...workouts]);
              update(null);
              timer.start(0);
              showDemo(false);
              go(0);
            }}
          />
        )}
        {page === 0 && !demo && workouts.length > 0 && (
          <VolumeChart sessions={workoutSessions} />
        )}
        {page === 3 && (
          <Settings
            data={{ ...data, bodyMetrics: metrics, workoutSessions: workouts }}
            save={configure}
            restore={restore}
          />
        )}
      </main>
      {modal === "metric" && (
        <MetricsForm
          value={editing}
          close={() => open("")}
          save={(row) => {
            setMetrics([row, ...metrics.filter((m) => m.id !== row.id)]);
            showDemo(false);
            open("");
          }}
        />
      )}
      {modal === "activity" && (
        <ActivityForm
          value={logs.find((a) => a.date === today)}
          close={() => open("")}
          save={(row) => {
            setLogs([row, ...logs.filter((l) => l.date !== row.date)]);
            showDemo(false);
            open("");
          }}
        />
      )}
      {timer.seconds > 0 && <TimerBar {...timer} />}
    </>
  );
}

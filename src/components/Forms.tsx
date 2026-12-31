import { dateKey, uid } from "../constants/seedData";
import type {
  ActivityLog,
  AppSettings,
  BodyMetricRecord,
  FitnessAppBackup,
} from "../types/fitness";
import { download, schema } from "../utils/backup";
import { Button } from "./ui/button";
import { Modal } from "./ui/dialog";
import { Download, Upload, Database, Target } from "lucide-react";
import { useState } from "react";

interface FieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
}
function Field({ label, ...props }: FieldProps) {
  return (
    <label>
      {label}
      <input type="number" step="any" min={0} required {...props} />
    </label>
  );
}
interface FormProps<T> {
  value?: T;
  save: (record: T) => void;
  close: () => void;
}
export function MetricsForm({
  value,
  save,
  close,
}: FormProps<BodyMetricRecord>) {
  return (
    <Modal title={value ? "編輯體組成" : "新增體組成"} close={close}>
      <form
        className="fields"
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          save({
            id: value?.id ?? uid(),
            date: String(data.get("date")),
            weightKg: Number(data.get("weight")),
            bodyFatPercent: Number(data.get("fat")),
            skeletalMuscleKg: Number(data.get("muscle")),
            visceralFat: data.get("visceral")
              ? Number(data.get("visceral"))
              : undefined,
            bmr: data.get("bmr") ? Number(data.get("bmr")) : undefined,
            note: String(data.get("note")),
          });
        }}
      >
        <Field
          label="測量日期"
          name="date"
          type="date"
          min="1900-01-01"
          max={dateKey()}
          defaultValue={value?.date ?? dateKey()}
        />
        <Field
          label="體重 (kg)"
          name="weight"
          min=".01"
          defaultValue={value?.weightKg}
        />
        <Field
          label="體脂率 (%)"
          name="fat"
          max="100"
          defaultValue={value?.bodyFatPercent}
        />
        <Field
          label="骨骼肌重 (kg)"
          name="muscle"
          min=".01"
          defaultValue={value?.skeletalMuscleKg}
        />
        <Field
          label="內臟脂肪等級"
          name="visceral"
          required={false}
          placeholder="選填"
          defaultValue={value?.visceralFat}
        />
        <Field
          label="基礎代謝 (kcal)"
          name="bmr"
          required={false}
          placeholder="選填"
          min=".01"
          defaultValue={value?.bmr}
        />
        <label className="col-span-2">
          備註
          <input name="note" placeholder="選填" defaultValue={value?.note} />
        </label>
        <Button className="col-span-2">儲存紀錄</Button>
      </form>
    </Modal>
  );
}
export const cardio = {
  run: "跑步",
  basketball: "籃球",
  hiit: "HIIT",
  other: "其他",
};
export function ActivityForm({ value, save, close }: FormProps<ActivityLog>) {
  const [type, set] = useState(value?.cardioType ?? "");
  return (
    <Modal title="今日活動打卡" close={close}>
      <form
        className="fields"
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          save({
            id: value?.id ?? uid(),
            date: dateKey(),
            steps: Number(data.get("steps")),
            cardioType: (type as ActivityLog["cardioType"]) || undefined,
            cardioMinutes: type ? Number(data.get("minutes")) : undefined,
            note: String(data.get("note")),
          });
        }}
      >
        <Field
          label="今日步數"
          name="steps"
          step="1"
          defaultValue={value?.steps}
        />
        <label>
          有氧運動
          <select value={type} onChange={(e) => set(e.target.value)}>
            <option value="">無</option>
            {Object.entries(cardio).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </label>
        {type && (
          <Field
            label="運動時間 (分鐘)"
            name="minutes"
            min="1"
            defaultValue={value?.cardioMinutes}
          />
        )}
        <label className="col-span-2">
          備註
          <input name="note" defaultValue={value?.note} />
        </label>
        <Button className="col-span-2">儲存打卡</Button>
      </form>
    </Modal>
  );
}
interface SettingsProps {
  data: FitnessAppBackup;
  save: (settings: AppSettings) => void;
  restore: (data: FitnessAppBackup) => boolean;
}
export function Settings({ data, save, restore }: SettingsProps) {
  const s = data.settings;
  const [pending, set] = useState<FitnessAppBackup>();
  const [message, notify] = useState("");
  return (
    <div className="grid gap-5 lg:grid-cols-2 items-start">
      <section>
        <h2>
          <Target />
          目標設定
        </h2>
        <form
          key={JSON.stringify(s)}
          className="fields mt-6"
          onSubmit={(e) => {
            e.preventDefault();
            const d = new FormData(e.currentTarget);
            save({
              theme: d.get("theme") as AppSettings["theme"],
              dailyStepGoal: Number(d.get("steps")),
              weeklyWorkoutGoal: Number(d.get("days")),
              defaultRestSeconds: Number(d.get("rest")),
              targetBodyFatPercent: Number(d.get("fat")),
            });
            notify("已儲存設定");
          }}
        >
          <Field
            label="目標體脂率 (%)"
            name="fat"
            max={100}
            defaultValue={s.targetBodyFatPercent}
          />
          <Field
            label="每日步數目標"
            name="steps"
            min="1"
            step="1"
            defaultValue={s.dailyStepGoal}
          />
          <Field
            label="每週重訓天數"
            name="days"
            min="1"
            max="7"
            step="1"
            defaultValue={s.weeklyWorkoutGoal}
          />
          <Field
            label="組間休息 (秒)"
            name="rest"
            min="1"
            step="1"
            defaultValue={s.defaultRestSeconds}
          />
          <label className="col-span-2">
            外觀
            <select name="theme" defaultValue={s.theme}>
              <option value="system">跟隨系統</option>
              <option value="light">淺色</option>
              <option value="dark">深色</option>
            </select>
          </label>
          <Button className="col-span-2">儲存設定</Button>
        </form>
      </section>
      <section>
        <h2>
          <Database />
          資料備份
        </h2>
        <p className="my-5 text-muted leading-6">
          資料只儲存在此瀏覽器。清除網站資料或更換裝置前，請先匯出備份。備份包含已儲存的個人紀錄與設定，不含訓練草稿及範例。
        </p>
        <div className="flex flex-wrap gap-3">
          <Button
            onClick={() =>
              download({ ...data, exportedAt: new Date().toISOString() })
            }
          >
            <Download />
            匯出 JSON
          </Button>
          <Button
            variant="outline"
            onClick={() => document.getElementById("file")?.click()}
          >
            <Upload />
            匯入 JSON
          </Button>
        </div>
        <input
          hidden
          type="file"
          id="file"
          accept=".json,application/json"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (!file) return;
            try {
              set(schema.parse(JSON.parse(await file.text())));
              notify("");
            } catch {
              notify("無法匯入，請確認 JSON 格式與備份版本。");
            }
          }}
        />
      </section>
      <p role="status" className="font-bold text-primary">
        {message}
      </p>
      {pending && (
        <Modal title="確認覆蓋現有資料？" close={() => set(undefined)}>
          <p>
            將匯入 {pending.bodyMetrics.length} 筆體組成、
            {pending.workoutSessions.length} 筆重訓與{" "}
            {pending.activityLogs.length} 筆活動，取代目前所有紀錄、草稿與設定。
          </p>
          <div className="mt-6 flex justify-end gap-3">
            <Button variant="outline" onClick={() => set(undefined)}>
              取消
            </Button>
            <Button
              onClick={() => {
                notify(
                  restore(pending)
                    ? "成功匯入 " +
                        (pending.bodyMetrics.length +
                          pending.workoutSessions.length +
                          pending.activityLogs.length) +
                        " 筆紀錄與設定"
                    : "匯入失敗，請檢查儲存空間。",
                );
                set(undefined);
              }}
            >
              確認匯入
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}

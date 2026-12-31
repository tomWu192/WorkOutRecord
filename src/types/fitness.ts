/** 體組成紀錄 (對應 Tanita 體組成計欄位) */
export interface BodyMetricRecord {
  id: string; // UUID 或 timestamp 字串
  date: string; // YYYY-MM-DD
  weightKg: number; // 體重 (kg)
  bodyFatPercent: number; // 體脂率 (%)
  skeletalMuscleKg: number; // 骨骼肌重 (kg)
  visceralFat?: number; // 內臟脂肪等級 (選填)
  bmr?: number; // 基礎代謝率 kcal (選填)
  note?: string; // 備註 (例如：空腹測量)
}

/** 單組重訓紀錄 */
export interface ExerciseSet {
  id: string;
  weightKg: number; // 重量 (kg)
  reps: number; // 次數
  completed: boolean; // 是否已完成該組
  estimated1RM: number; // 依 Epley 公式自動計算
}

/** 單一動作於單次訓練中的紀錄 */
export interface ExerciseLog {
  exerciseId: string; // 對應預設動作庫 ID
  name: string; // 動作名稱 (例如：槓鈴臥推)
  sets: ExerciseSet[];
}

/** 單次重訓工作階段 */
export interface WorkoutSession {
  id: string;
  date: string; // YYYY-MM-DD
  dayTemplateId: string; // 例如：'day-1-chest'
  dayTitle: string; // 例如：'Day 1 胸 / 三頭'
  exercises: ExerciseLog[];
  totalVolume: number; // 本次總訓練容量 (Σ weightKg * reps)
  durationMinutes?: number;
}

/** 有氧與日常活動打卡 */
export interface ActivityLog {
  id: string;
  date: string; // YYYY-MM-DD
  steps: number; // 每日步數
  cardioType?: "run" | "basketball" | "hiit" | "other";
  cardioMinutes?: number;
  note?: string;
}

/** 使用者目標與偏好設定 */
export interface AppSettings {
  theme: "light" | "dark" | "system";
  targetBodyFatPercent: number; // 預設：15.0
  dailyStepGoal: number; // 預設：7000
  weeklyWorkoutGoal: number; // 預設：4
  defaultRestSeconds: number; // 預設：90
}

/** 匯出／匯入備份檔案格式 */
export interface FitnessAppBackup {
  version: string; // 例如：'1.0.0'
  exportedAt: string; // ISO timestamp
  bodyMetrics: BodyMetricRecord[];
  workoutSessions: WorkoutSession[];
  activityLogs: ActivityLog[];
  settings: AppSettings;
}

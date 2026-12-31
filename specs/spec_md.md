# 個人健身與身體數據追蹤儀表板 — 開發規格文件 (SPEC.md)

> **文件定位**：本文件同時提供給 **AI Coding Agent**（作為系統建置藍圖與執行邊界）與 **前端工程師**（作為架構設計與驗收依據）閱讀。
> **專案目標**：打造一款無需後端、支援離線本地儲存、Mobile-First 設計的個人健身與 Tanita 體組成追蹤 Web 應用程式（MVP）。

---

## 1. 技術棧與環境規範 (Tech Stack & Constraints)

### 核心技術棧
- **建置工具與框架**：`React 18/19` + `Vite` + `TypeScript` (Strict Mode)
- **樣式與 UI 元件庫**：`Tailwind CSS` + `shadcn/ui` (Radix UI 底層)
- **圖表視覺化**：`Recharts`（用於體組成雙軸折線圖與訓練容量長條圖）
- **圖示庫**：`Lucide React`
- **資料持久化**：瀏覽器 `localStorage` + **JSON 匯出／匯入備份機制**
- **日期處理**：`date-fns`（輕量格式化與區間篩選）

### AI Agent 開發邊界 (Guardrails)
1. **純前端架構**：嚴禁引入後端伺服器、資料庫連線或外部身份驗證套件（如 Firebase / Supabase）。
2. **型別安全**：所有 Data Schema 與 Props 必須定義明確的 TypeScript Interface，避免使用 `any`。
3. **響應式優先**：必須遵循 **Mobile-First** 原則撰寫 Tailwind CSS（預設針對 `375px`–`430px` 手機寬度最佳化，再透過 `md:`、`lg:` 擴展至桌機多欄儀表板）。
4. **元件職責單一**：將資料計算（1RM、總容量）、本地儲存邏輯（`useLocalStorage`）與計時器狀態（`useRestTimer`）抽離至 `src/utils/` 與 `src/hooks/`，避免把大量邏輯寫在 UI 元件內。

---

## 2. 資料模型與型別定義 (TypeScript Schema)

請於 `src/types/fitness.ts` 建立以下核心型別：

```typescript
/** 體組成紀錄 (對應 Tanita 體組成計欄位) */
export interface BodyMetricRecord {
  id: string;                // UUID 或 timestamp 字串
  date: string;              // YYYY-MM-DD
  weightKg: number;          // 體重 (kg)
  bodyFatPercent: number;    // 體脂率 (%)
  skeletalMuscleKg: number;  // 骨骼肌重 (kg)
  visceralFat?: number;      // 內臟脂肪等級 (選填)
  bmr?: number;              // 基礎代謝率 kcal (選填)
  note?: string;             // 備註 (例如：空腹測量)
}

/** 單組重訓紀錄 */
export interface ExerciseSet {
  id: string;
  weightKg: number;          // 重量 (kg)
  reps: number;              // 次數
  completed: boolean;        // 是否已完成該組
  estimated1RM: number;      // 依 Epley 公式自動計算
}

/** 單一動作於單次訓練中的紀錄 */
export interface ExerciseLog {
  exerciseId: string;        // 對應預設動作庫 ID
  name: string;              // 動作名稱 (例如：槓鈴臥推)
  sets: ExerciseSet[];
}

/** 單次重訓工作階段 */
export interface WorkoutSession {
  id: string;
  date: string;              // YYYY-MM-DD
  dayTemplateId: string;     // 例如：'day-1-chest'
  dayTitle: string;          // 例如：'Day 1 胸 / 三頭'
  exercises: ExerciseLog[];
  totalVolume: number;       // 本次總訓練容量 (Σ weightKg * reps)
  durationMinutes?: number;
}

/** 有氧與日常活動打卡 */
export interface ActivityLog {
  id: string;
  date: string;              // YYYY-MM-DD
  steps: number;             // 每日步數
  cardioType?: 'run' | 'basketball' | 'hiit' | 'other';
  cardioMinutes?: number;
  note?: string;
}

/** 使用者目標與偏好設定 */
export interface AppSettings {
  theme: 'light' | 'dark' | 'system';
  targetBodyFatPercent: number; // 預設：15.0
  dailyStepGoal: number;        // 預設：7000
  weeklyWorkoutGoal: number;    // 預設：4
  defaultRestSeconds: number;   // 預設：90
}

/** 匯出／匯入備份檔案格式 */
export interface FitnessAppBackup {
  version: string;              // 例如：'1.0.0'
  exportedAt: string;           // ISO timestamp
  bodyMetrics: BodyMetricRecord[];
  workoutSessions: WorkoutSession[];
  activityLogs: ActivityLog[];
  settings: AppSettings;
}
```

### `localStorage` Key 命名規範
- `fitness_body_metrics_v1`
- `fitness_workout_sessions_v1`
- `fitness_activity_logs_v1`
- `fitness_settings_v1`

---

## 3. 核心計算公式與內建 Seed Data

### 3.1 演算法規範 (`src/utils/calculators.ts`)
1. **Epley 1RM 估算公式**：
   $$\text{1RM} = \text{Weight} \times \left(1 + \frac{\text{Reps}}{30}\right)$$
   - 若 `reps === 1`，直接回傳 `weightKg`。
   - 若 `reps === 0` 或 `weightKg === 0`，回傳 `0`。
   - 結果四捨五入至小數點後一位。
2. **總訓練容量 (Total Volume)**：
   $$\text{Total Volume} = \sum (\text{weightKg} \times \text{reps}) \quad \text{(僅計入 } \texttt{completed === true} \text{ 的組數)}$$

### 3.2 預設 4 天分化課表 (Seed Data)
初次載入時若無訓練資料，提供以下預設課表模板供快速啟動：
1. **Day 1：胸 / 三頭 (`day-1-chest`)**
   - 槓鈴臥推 (Barbell Bench Press) — 預設 4 組
   - 上斜啞鈴臥推 (Incline Dumbbell Press) — 預設 3 組
   - 機械式夾胸 (Pec Deck Fly) — 預設 3 組
   - 滑輪三頭下壓 (Tricep Rope Pushdown) — 預設 3 組
2. **Day 2：背 / 二頭 (`day-2-back`)**
   - 滑輪下拉 (Lat Pulldown) — 預設 4 組
   - 坐姿划船 (Seated Cable Row) — 預設 3 組
   - 單臂啞鈴划船 (Single-Arm Dumbbell Row) — 預設 3 組
   - 啞鈴彎舉 (Dumbbell Bicep Curl) — 預設 3 組
3. **Day 3：腿 / 核心 (`day-3-legs`)**
   - 槓鈴深蹲 (Barbell Squat) — 預設 4 組
   - 羅馬尼亞硬舉 (RDL) — 預設 3 組
   - 腿推舉 (Leg Press) — 預設 3 組
   - 懸垂抬腿 / 平板支撐 (Core) — 預設 3 組
4. **Day 4：肩 / 有氧 HIIT (`day-4-shoulders`)**
   - 機械式肩推 (Machine Shoulder Press) — 預設 4 組
   - 啞鈴側平舉 (Lateral Raise) — 預設 4 組
   - 臉拉 (Face Pull) — 預設 3 組
   - 跑步機／間歇有氧 (HIIT) — 15 分鐘

---

## 4. 功能模組與 UI/UX 規格

### 導覽架構 (Mobile-First)
- **手機版 (`< 768px`)**：固定底部導覽列（Bottom Tab Bar），包含 4 個分頁：總覽、體組成、重訓、設定／備份。
- **桌機版 (`>= 768px`)**：左側固定側邊欄（Sidebar），右側自適應多欄內容區。
- **主題切換**：右上角提供深色／淺色模式切換按鈕，預設跟隨系統或深色模式。

### 模組 A：總覽儀表板 (Dashboard)
- **KPI 卡片區**：
  1. 最新體重 (`kg`) 與相較上一筆變化箭頭
  2. 最新體脂率 (`%`) 與目標差值（例如距離 `15.0%`）
  3. 最新骨骼肌重 (`kg`)
  4. 本週已完成重訓天數（進度條 `X / 4 天`）
- **快捷操作**：點擊「開始今日重訓」或「新增體組成」直接跳轉／開啟表單。
- **有氧與步數小卡**：顯示今日步數是否達成 `7,000 步` 目標打卡狀態。

### 模組 B：Tanita 體組成趨勢追蹤
- **新增紀錄表單（Dialog / Drawer）**：輸入日期、體重、體脂率、骨骼肌重、內臟脂肪、BMR。
- **雙軸折線圖 (`Recharts`)**：
  - 左 Y 軸：體脂率 (`%`)，繪製目標虛線 (`ReferenceLine` 預設 `15.0%`)。
  - 右 Y 軸：骨骼肌重 (`kg`)。
  - 支援時間區間篩選：`1 個月`、`3 個月`、`全部`。
- **歷史紀錄列表**：支援編輯與刪除單筆紀錄。

### 模組 C：重訓日誌、1RM 與組間休息計時器
- **課表切換**：選擇 Day 1–Day 4，自動帶出該日標準動作列表。
- **漸進式超負荷提示**：每個動作標題下方顯示「上次最佳紀錄（例如：`上次：60kg × 8下 | 1RM 76kg`）」。
- **組數輸入列**：
  - 針對手機單手操作最佳化（大輸入框、`inputMode="decimal"`、大勾選按鈕）。
  - 即時顯示該組換算之 **預估 1RM**。
- **組間休息倒數計時器 (`useRestTimer`)**：
  - 勾選任一組 `completed = true` 時，自動於畫面底部浮現精簡倒數條（預設 90 秒，可快速切換 `60s / 90s / 120s` 或 `+15s / 略過`）。
  - 倒數歸零時，透過 Web Audio API 播放簡短提示音（不依賴外部音檔），並若裝置支援則呼叫 `navigator.vibrate(200)` 震動提醒。

### 模組 D：設定與資料備份
- **目標設定**：可調整目標體脂率、每日步數目標、每週訓練目標與預設休息秒數。
- **JSON 備份**：
  - **匯出**：一鍵下載 `fitness-backup-YYYY-MM-DD.json`。
  - **匯入**：上傳 JSON 檔案，驗證格式正確後覆蓋現有資料並提示成功筆數（含防呆確認彈窗）。

---

## 5. 建議資料夾結構

```text
src/
├── components/
│   ├── ui/                  # shadcn/ui 元件 (button, card, input, dialog, tabs, progress)
│   ├── layout/              # AppLayout, MobileBottomNav, DesktopSidebar, ThemeToggle
│   ├── dashboard/           # KpiCards, WeeklyProgressCard, ActivityCheckInCard
│   ├── body-metrics/        # BodyMetricFormDialog, BodyMetricChart, BodyMetricTable
│   ├── workout/             # WorkoutDaySelector, ExerciseCard, RestTimerFloatingBar
│   └── settings/            # GoalSettingsForm, BackupRestoreCard
├── constants/
│   └── seedData.ts          # 預設 4 天課表與範例 Tanita 數據
├── hooks/
│   ├── useLocalStorage.ts   # 型別安全 localStorage 讀寫 Hook
│   └── useRestTimer.ts      # 倒數計時與提示音/震動邏輯
├── types/
│   └── fitness.ts           # TypeScript Schema
├── utils/
│   ├── calculators.ts       # Epley 1RM 與總容量計算
│   └── backup.ts            # JSON 匯出/匯入與驗證邏輯
├── App.tsx
└── main.tsx
```

---

## 6. AI Agent 建議執行順序 (Step-by-Step Implementation Plan)

建議依照以下順序逐步實作與驗證，避免一次生成過多檔案導致型別衝突：

1. **Step 1：基礎建設與型別層**
   - 建立 `src/types/fitness.ts`、`src/utils/calculators.ts`、`src/constants/seedData.ts`、`src/hooks/useLocalStorage.ts`。
2. **Step 2：Layout 與主題系統**
   - 實作深淺色切換 (`ThemeToggle`)、手機底部導覽列 (`MobileBottomNav`) 與桌機側邊欄 (`DesktopSidebar`)。
3. **Step 3：Tanita 體組成模組**
   - 實作新增表單、`Recharts` 雙軸折線圖（含目標參考線）與歷史紀錄刪除功能。
4. **Step 4：重訓日誌與休息計時器**
   - 實作 4 天課表切換、組數輸入、1RM 即時計算、上次紀錄查詢，以及底部浮動倒數計時器。
5. **Step 5：總覽儀表板與 JSON 備份**
   - 串接各模組最新狀態至 KPI 卡片、每日步數打卡與 JSON 匯出／匯入功能。

---

## 7. 驗收標準 (Acceptance Criteria)

- [ ] 在 `375px` 手機寬度下無水平捲軸，底部導覽列與浮動計時器不互相遮擋。
- [ ] 重新整理瀏覽器（F5）後，所有新增的體組成與重訓紀錄皆完整保留。
- [ ] 勾選一組重訓完成後，總訓練容量立即更新、1RM 數值正確顯示，且休息計時器自動啟動。
- [ ] 體組成折線圖可正常切換 `1M / 3M / ALL` 區間，並正確繪製目標體脂虛線。
- [ ] 透過 JSON 匯出並清除 `localStorage` 後，重新匯入該 JSON 檔案可 100% 還原所有資料與設定。
- [ ] `npm run build` 無任何 TypeScript 型別錯誤或 Vite 打包警告。
import {
  CartesianGrid,
  LineChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  BarChart,
  Bar,
} from "recharts";
import {
  format,
  subMonths,
  parseISO,
  subWeeks,
  startOfWeek,
  addDays,
} from "date-fns";
import { useState } from "react";
import type { BodyMetricRecord, WorkoutSession } from "../types/fitness";
import { dateKey } from "../constants/seedData";
import { ChartNoAxesCombined, ChartColumn } from "lucide-react";
const tip = {
  background: "var(--panel)",
  border: "1px solid var(--line)",
  borderRadius: 12,
  color: "var(--ink)",
};
const axis = {
  tickLine: false,
  axisLine: false,
  fontSize: 11,
  stroke: "var(--muted)",
  tickMargin: 9,
};
interface TrendProps {
  rows: BodyMetricRecord[];
  target: number;
}
export function Trend({ rows, target }: TrendProps) {
  const [months, set] = useState(1);
  const min = dateKey(subMonths(new Date(), months));
  const data = rows.filter((r) => !months || r.date >= min).reverse();
  return (
    <section className="min-w-0 flex flex-col">
      <div className="between">
        <h2>
          <ChartNoAxesCombined />
          體組成趨勢
        </h2>
        <div className="tabs">
          {[1, 3, 0].map((n) => (
            <button
              key={n}
              aria-pressed={months === n}
              title={n ? n + " 個月" : "全部"}
              onClick={() => set(n)}
            >
              {n ? n + "M" : "ALL"}
            </button>
          ))}
        </div>
      </div>
      <div className="legend">
        <span>體脂率 (%)</span>
        <span>骨骼肌重 (kg)</span>
        <span>目標 {target.toFixed(1)}%</span>
      </div>
      <div className="min-h-52 flex-1 relative">
        {data.length ? (
          <div className="absolute inset-0">
            <ResponsiveContainer
              width="100%"
              height="100%"
              initialDimension={{ width: 450, height: 220 }}
            >
              <LineChart data={data} margin={{ top: 10, bottom: 2 }}>
                <CartesianGrid
                  stroke="var(--line)"
                  vertical={false}
                  strokeDasharray="4 4"
                />
                <XAxis
                  {...axis}
                  dataKey="date"
                  tickFormatter={(d) => format(parseISO(d), "M/d")}
                  minTickGap={22}
                />
                <YAxis
                  {...axis}
                  yAxisId="fat"
                  width={36}
                  domain={["auto", "auto"]}
                />
                <YAxis
                  {...axis}
                  yAxisId="muscle"
                  orientation="right"
                  width={44}
                  domain={["auto", "auto"]}
                />
                <Tooltip contentStyle={tip} />
                <ReferenceLine
                  yAxisId="fat"
                  y={target}
                  stroke="var(--orange)"
                  strokeDasharray="6 5"
                  ifOverflow="extendDomain"
                />
                <Line
                  yAxisId="fat"
                  type="monotone"
                  dataKey="bodyFatPercent"
                  name="體脂率"
                  unit="%"
                  stroke="var(--orange)"
                  strokeWidth={2.7}
                  dot={
                    data.length < 32
                      ? { r: 3.5, strokeWidth: 2, fill: "var(--panel)" }
                      : false
                  }
                  isAnimationActive={false}
                />
                <Line
                  yAxisId="muscle"
                  type="monotone"
                  dataKey="skeletalMuscleKg"
                  name="骨骼肌重"
                  unit=" kg"
                  stroke="var(--green)"
                  strokeWidth={2.7}
                  dot={
                    data.length < 32
                      ? { r: 3.5, strokeWidth: 2, fill: "var(--panel)" }
                      : false
                  }
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="empty">此區間尚無體組成紀錄</p>
        )}
      </div>
    </section>
  );
}
export function VolumeChart({ sessions }: { sessions: WorkoutSession[] }) {
  const data = Array.from({ length: 8 }, (_, i) => {
    const start = startOfWeek(subWeeks(new Date(), 7 - i), { weekStartsOn: 1 });
    const total = sessions
      .filter(
        (s) => s.date >= dateKey(start) && s.date < dateKey(addDays(start, 7)),
      )
      .reduce((a, s) => a + s.totalVolume, 0);
    return { week: format(start, "M/d"), total: +total.toFixed(2) };
  });
  return (
    <section className="min-w-0">
      <h2>
        <ChartColumn />
        每週訓練容量 (kg)
      </h2>
      <div className="h-48 mt-4">
        <ResponsiveContainer initialDimension={{ width: 360, height: 190 }}>
          <BarChart data={data}>
            <CartesianGrid vertical={false} stroke="var(--line)" />
            <XAxis {...axis} dataKey="week" />
            <YAxis {...axis} width={48} />
            <Tooltip contentStyle={tip} />
            <Bar
              dataKey="total"
              name="總容量"
              unit=" kg"
              fill="var(--primary)"
              maxBarSize={42}
              radius={[5, 5, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

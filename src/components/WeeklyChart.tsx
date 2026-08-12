"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface Point {
  week: string;
  planned: number;
  done: number;
}

export function WeeklyChart({ data }: { data: Point[] }) {
  return (
    <div className="h-56 w-full" role="img" aria-label="Weekly mileage planned versus done">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 4, left: -18, bottom: 0 }}>
          <CartesianGrid stroke="var(--border)" vertical={false} />
          <XAxis
            dataKey="week"
            tick={{ fill: "var(--muted)", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "var(--muted)", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={40}
          />
          <Tooltip
            contentStyle={{
              background: "var(--surface)",
              border: "1px solid var(--border-strong)",
              borderRadius: 12,
              fontSize: 12,
            }}
            formatter={(value) => [`${value} mi`, undefined]}
          />
          <Legend
            wrapperStyle={{ fontSize: 12, color: "var(--muted)" }}
            iconType="circle"
          />
          <Bar dataKey="planned" name="Planned" fill="var(--chart-planned)" radius={[4, 4, 0, 0]} />
          <Bar dataKey="done" name="Done" fill="var(--chart-done)" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

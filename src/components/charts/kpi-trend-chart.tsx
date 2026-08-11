"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatNumber, formatPeriodShort } from "@/lib/domain";

interface Point {
  period: string;
  actual: number | null;
  plan: number | null;
}

export function KpiTrendChart({ data, unit, height = 180 }: { data: Point[]; unit?: string | null; height?: number }) {
  const chartData = data.map((d) => ({ ...d, label: formatPeriodShort(d.period) }));
  const hasPlan = data.some((d) => d.plan !== null);

  return (
    <div>
      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={chartData} margin={{ top: 6, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} stroke="var(--border-hairline)" />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={{ stroke: "var(--border-strong)" }}
            tick={{ fill: "var(--ink-muted)", fontSize: 11 }}
          />
          <YAxis hide domain={["dataMin - 1", "dataMax + 1"]} />
          <Tooltip
            contentStyle={{
              background: "var(--surface-raised)",
              border: "1px solid var(--border-hairline)",
              borderRadius: 8,
              fontSize: 12,
              color: "var(--ink-primary)",
            }}
            formatter={(value, name) =>
              [typeof value === "number" ? formatNumber(value, unit) : String(value ?? "–"), String(name)] as [
                string,
                string,
              ]
            }
          />
          {hasPlan && (
            <Line
              type="monotone"
              dataKey="plan"
              name="Plan"
              stroke="var(--ink-muted)"
              strokeWidth={1.5}
              strokeDasharray="4 3"
              dot={false}
              connectNulls
            />
          )}
          <Line
            type="monotone"
            dataKey="actual"
            name="Ist"
            stroke="var(--accent)"
            strokeWidth={2}
            dot={{ r: 3, fill: "var(--accent)", strokeWidth: 0 }}
            activeDot={{ r: 4 }}
            connectNulls
          />
        </LineChart>
      </ResponsiveContainer>
      <div className="mt-1 flex items-center gap-4 text-[11px] text-ink-muted">
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-0.5 w-3 rounded-full bg-accent" /> Ist
        </span>
        {hasPlan && (
          <span className="inline-flex items-center gap-1.5">
            <span
              className="inline-block h-0 w-3 border-t-[1.5px] border-dashed"
              style={{ borderColor: "var(--ink-muted)" }}
            />
            Plan
          </span>
        )}
      </div>
    </div>
  );
}

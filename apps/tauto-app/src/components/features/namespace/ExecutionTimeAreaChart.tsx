"use client";

import {
  Area,
  AreaChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Brush,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { ChartDataTable } from '@tauto/ui';
import { formatDuration } from "@/lib/utils/helpers";
import type { ExecutionTimeSeriesPoint } from "@/types";
import { ChartTooltip } from "./ExecutionTimeChartParts";
import { CHART } from "./executionTimeFormat";

export type ExecutionChartPoint = ExecutionTimeSeriesPoint & {
  label: string;
  cloud_seconds: number;
  external_seconds: number;
};

export function ExecutionTimeAreaChart({ chartData }: { chartData: ExecutionChartPoint[] }) {
  return (
    <>
    <ResponsiveContainer width="100%" height={320} minHeight={1} minWidth={1}>
      <AreaChart
        data={chartData}
        margin={{ top: 4, right: 4, left: 0, bottom: 0 }}
        role="img"
        aria-label={`Execution time per period, ${chartData.length} periods`}
      >
        <defs>
          <linearGradient id="fadeTotal" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={CHART.total} stopOpacity={0.3} />
            <stop offset="100%" stopColor={CHART.total} stopOpacity={0.02} />
          </linearGradient>
          <linearGradient id="fadeCloud" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={CHART.cloud} stopOpacity={0.25} />
            <stop offset="100%" stopColor={CHART.cloud} stopOpacity={0.02} />
          </linearGradient>
          <linearGradient id="fadeExternal" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={CHART.external} stopOpacity={0.25} />
            <stop offset="100%" stopColor={CHART.external} stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.1} vertical={false} />
        <XAxis
          dataKey="label"
          tick={{ fontSize: 11, fill: CHART.muted }}
          tickLine={false}
          axisLine={false}
          angle={chartData.length > 14 ? -45 : 0}
          height={chartData.length > 14 ? 72 : 36}
          textAnchor={chartData.length > 14 ? "end" : "middle"}
        />
        <YAxis
          tick={{ fontSize: 11, fill: CHART.muted }}
          tickLine={false}
          axisLine={false}
          width={56}
          tickFormatter={(v: number) => formatDuration(v)}
        />
        <Tooltip content={<ChartTooltip />} cursor={{ stroke: CHART.accent, strokeWidth: 1, strokeDasharray: "4 4" }} />
        <Legend
          verticalAlign="top"
          height={28}
          iconType="plainline"
          iconSize={14}
          wrapperStyle={{ fontSize: 11, paddingBottom: 4 }}
        />
        <Area
          type="monotone"
          dataKey="total_seconds"
          name="Total"
          stroke={CHART.total}
          strokeWidth={2.5}
          fill="url(#fadeTotal)"
          dot={false}
          activeDot={{ r: 4, fill: CHART.total, strokeWidth: 2, stroke: "var(--bg-surface)" }}
        />
        <Area
          type="monotone"
          dataKey="playbook_seconds"
          name="Playbook (billed)"
          stroke={CHART.playbook}
          strokeWidth={2}
          strokeDasharray="1 4"
          fill="transparent"
          dot={false}
          activeDot={{ r: 3, fill: CHART.playbook, strokeWidth: 2, stroke: "var(--bg-surface)" }}
        />
        <Area
          type="monotone"
          dataKey="cloud_seconds"
          name="Managed cluster"
          stroke={CHART.cloud}
          strokeWidth={1.5}
          strokeDasharray="6 3"
          fill="url(#fadeCloud)"
          dot={false}
          activeDot={{ r: 3, fill: CHART.cloud, strokeWidth: 2, stroke: "var(--bg-surface)" }}
        />
        <Area
          type="monotone"
          dataKey="external_seconds"
          name="External runners"
          stroke={CHART.external}
          strokeWidth={1.5}
          strokeDasharray="6 3"
          fill="url(#fadeExternal)"
          dot={false}
          activeDot={{ r: 3, fill: CHART.external, strokeWidth: 2, stroke: "var(--bg-surface)" }}
        />
        <Brush
          dataKey="label"
          height={24}
          stroke={CHART.accent}
          travellerWidth={8}
          fill="transparent"
          tickFormatter={() => ""}
        />
      </AreaChart>
    </ResponsiveContainer>
    <ChartDataTable
      caption="Execution time per period"
      columns={["Period", "Total", "Playbook (billed)", "Managed cluster", "External runners"]}
      rows={chartData.map((p) => [p.label, formatDuration(p.total_seconds), formatDuration(p.playbook_seconds), formatDuration(p.cloud_seconds), formatDuration(p.external_seconds)])}
    />
    </>
  );
}

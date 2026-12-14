"use client";

import { Sector } from "recharts";
import { Group, Text } from "@mantine/core";

import { formatDuration } from "./runDistributionColors";

// ── Donut active shape (hover reveal) ────────────────────────────

export function ActiveShape(props: unknown) {
  const {
    cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill,
  } = props as {
    cx: number; cy: number; innerRadius: number; outerRadius: number;
    startAngle: number; endAngle: number; fill: string;
  };
  return (
    <Sector
      cx={cx}
      cy={cy}
      innerRadius={(innerRadius as number) - 2}
      outerRadius={(outerRadius as number) + 6}
      startAngle={startAngle}
      endAngle={endAngle}
      fill={fill}
      style={{ filter: "drop-shadow(0 2px 6px rgb(var(--color-black-rgb) / 0.15))", transition: "filter 0.2s ease" }}
    />
  );
}

// ── Donut tooltip ────────────────────────────────────────────────

// recharts 3 no longer exports a stable public props type for custom tooltip
// content, so we type only the fields we consume.
interface ChartTooltipProps {
  active?: boolean;
  label?: string | number;
  payload?: Array<{ dataKey?: string | number; value?: number | string; name?: string; payload?: unknown }>;
}

export function DonutTooltip({ active, payload }: ChartTooltipProps) {
  if (!active || !payload?.length) return null;
  const d = payload[0]?.payload as { name: string; value: number; fill: string; duration: number; pct: string } | undefined;
  if (!d) return null;
  return (
    <div className="rounded-lg border border-line bg-surface px-3 py-2 shadow-xl min-w-[140px]">
      <Group gap={6} mb={2}>
        <div className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: d.fill }} />
        <Text size="xs" fw={600} className="text-content-secondary">{d.name}</Text>
      </Group>
      <Text size="xs" className="text-content-muted">{d.value} runs · {d.pct}</Text>
      {d.duration > 0 && (
        <Text size="xs" className="text-content-muted">{formatDuration(d.duration)} total</Text>
      )}
    </div>
  );
}

// ── Bar tooltip ──────────────────────────────────────────────────

export function BarTooltip({ active, payload, label }: ChartTooltipProps) {
  if (!active || !payload?.length) return null;
  const d = payload[0]?.payload as { label: string; count: number; total_duration_seconds: number } | undefined;
  if (!d) return null;
  return (
    <div className="rounded-lg border border-line bg-surface px-3 py-2 shadow-xl min-w-[140px]">
      <Text size="xs" fw={600} className="text-content-secondary mb-1" lineClamp={1}>{d.label}</Text>
      <Text size="xs" className="text-content-muted">{d.count} runs</Text>
      {d.total_duration_seconds > 0 && (
        <Text size="xs" className="text-content-muted">{formatDuration(d.total_duration_seconds)} total</Text>
      )}
    </div>
  );
}


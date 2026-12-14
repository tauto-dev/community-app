"use client";

import type { ReactNode } from "react";
import { Group, Text } from "@mantine/core";
import { formatDuration } from "@/lib/utils/helpers";
import { CHART, formatPeriodLabel } from "./executionTimeFormat";

// ── Helpers ──────────────────────────────────────────────────────

// ── Custom tooltip ───────────────────────────────────────────────

// recharts 3 no longer exports a stable public props type for custom tooltip
// content, so we type only the fields we consume.
interface ChartTooltipProps {
  active?: boolean;
  label?: string | number;
  payload?: Array<{ dataKey?: string | number; value?: number | string; name?: string }>;
}

/** One "swatch + label + duration" line, hidden when its value is zero. */
function TooltipRow({
  seconds,
  swatch,
  children,
  mb = 2,
}: {
  seconds: number;
  swatch: ReactNode;
  children: ReactNode;
  mb?: number;
}) {
  if (seconds <= 0) return null;
  return (
    <Group gap={6} mb={mb}>
      {swatch}
      <Text size="xs" className="text-content-secondary">
        {children}
      </Text>
    </Group>
  );
}

export function ChartTooltip({ active, payload, label }: ChartTooltipProps) {
  if (!active || !payload?.length) return null;

  const secondsFor = (key: string) => Number(payload.find((p) => p.dataKey === key)?.value ?? 0);
  const total = secondsFor("total_seconds");
  const playbook = secondsFor("playbook_seconds");
  const cloud = secondsFor("cloud_seconds");
  const external = secondsFor("external_seconds");

  return (
    <div className="rounded-lg border border-line bg-surface px-3 py-2.5 shadow-xl min-w-[200px]">
      <Text size="xs" fw={600} className="text-content-secondary mb-1.5">
        {formatPeriodLabel(String(label))}
      </Text>
      <TooltipRow seconds={total} swatch={<div className="h-2.5 w-2.5 rounded-sm bg-brand-500" />}>
        Total: <strong>{formatDuration(total)}</strong>
      </TooltipRow>
      <TooltipRow
        seconds={playbook}
        swatch={<div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: CHART.playbook }} />}
      >
        Playbook (billed): {formatDuration(playbook)}
      </TooltipRow>
      <TooltipRow seconds={cloud} swatch={<div className="h-2.5 w-2.5 rounded-sm bg-brand-400" />}>
        Managed cluster: {formatDuration(cloud)}
      </TooltipRow>
      <TooltipRow seconds={external} mb={0} swatch={<div className="h-2.5 w-2.5 rounded-sm bg-sky-500" />}>
        External runners: {formatDuration(external)}
      </TooltipRow>
    </div>
  );
}


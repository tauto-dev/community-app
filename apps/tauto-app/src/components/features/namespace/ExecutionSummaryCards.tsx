"use client";

import React from "react";
import { ActionIcon, Grid, Group, Paper, Text, ThemeIcon, Tooltip } from "@mantine/core";
import { Sparkline } from "@mantine/charts";
import {
  HiOutlineClock,
  HiOutlineCloud,
  HiOutlineChartBar,
  HiOutlineLightningBolt,
  HiOutlineInformationCircle,
} from "react-icons/hi";
import type { ExecutionTimeSummary, ExecutionTimeSeriesPoint } from "@/types";

interface Props {
  executionTime?: ExecutionTimeSummary | null;
  /** Per-period series used to render a trend sparkline inside each card. */
  series?: ExecutionTimeSeriesPoint[];
}

function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0s";

  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);

  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

function pct(part: number, total: number): string {
  if (!total) return "0%";
  return `${Math.round((part / total) * 100)}%`;
}

interface CardDef {
  label: string;
  value: string;
  description: string;
  tooltip?: string;
  /** Short, always-visible sub-line — for facts too important to hide behind a hover tooltip. */
  caption?: string;
  icon: React.ComponentType<{ size?: string | number }>;
  color: string;
  /** Per-period values for the trend sparkline. Omitted when no per-period data. */
  trend?: number[];
}

export default function ExecutionSummaryCards({ executionTime, series = [] }: Props) {
  if (!executionTime) {
    return (
      <Paper
        p="sm"
        radius="md"
        shadow="sm"
        withBorder
        className="bg-surface border-line"
        style={{ minHeight: 74 }}
      >
        <Text size="sm" c="dimmed" ta="center">
          No execution data yet. Run a play to see metrics here.
        </Text>
      </Paper>
    );
  }

  const runCountTrend = series.map((p) => p.run_count);
  const totalTrend = series.map((p) => p.total_seconds);
  const externalTrend = series.map((p) => p.customer_seconds);
  // duration_run_count (not run_count) is the correct divisor — run_count
  // includes in-progress runs with no duration yet, which would understate
  // the average for any period containing one.
  const avgTrend = series.map((p) =>
    p.duration_run_count > 0 ? p.total_seconds / p.duration_run_count : 0
  );

  const cards: CardDef[] = [
    {
      label: "Total Runs",
      value: String(executionTime.run_count ?? 0),
      description: "Number of playbook executions completed within the selected date range.",
      icon: HiOutlineLightningBolt,
      color: "violet",
      trend: runCountTrend,
    },
    {
      label: "Total Execution Time",
      value: formatDuration(executionTime.total_seconds),
      description: "Cumulative wall-clock time of all runs combined — includes setup, provisioning, and queue wait, not just the playbook itself. The Billing page's \"Managed execution time\" counts only the playbook portion of this, which is why the two figures differ.",
      caption: "Wall-clock — incl. setup",
      tooltip: executionTime.total_seconds > 0
        ? `${formatDuration(executionTime.total_seconds)} across all runs`
        : "Awaiting timing data from new runs",
      icon: HiOutlineClock,
      color: "indigo",
      trend: totalTrend,
    },
    {
      label: "External Runners Time",
      value: formatDuration(executionTime.customer_seconds),
      description: "Time spent on your external runners, outside the managed cluster. Not metered: those runs are billed a flat fee per run.",
      tooltip: executionTime.total_seconds > 0
        ? `${pct(executionTime.customer_seconds, executionTime.total_seconds)} of total execution time`
        : undefined,
      icon: HiOutlineCloud,
      color: "blue",
      trend: externalTrend,
    },
    {
      label: "Avg. Run Duration",
      value: formatDuration(executionTime.average_seconds),
      description: "Mean execution time per run, excluding time spent waiting in the queue.",
      icon: HiOutlineChartBar,
      color: "teal",
      trend: avgTrend,
    },
    {
      label: "Avg. Queue Wait",
      value: formatDuration(executionTime.average_queue_seconds),
      description: "Mean time a run waited in the queue before a runner picked it up.",
      icon: HiOutlineClock,
      color: "yellow",
    },
  ];

  return (
    <Grid gap="md">
      {cards.map((card) => {
        const CardIcon = card.icon;
        const inner = (
          <Paper
            p="sm"
            radius="md"
            shadow="sm"
            withBorder
            className="h-full bg-surface border-line transition-[box-shadow,transform,border-color] duration-200 hover:shadow-md hover:-translate-y-0.5 hover:border-brand-300 dark:hover:border-brand-600 cursor-default"
          >
            <Group gap="sm" wrap="nowrap" align="center" className="h-full">
              <ThemeIcon size={34} radius="md" variant="light" color={card.color}>
                <CardIcon size={18} />
              </ThemeIcon>
              <div className="min-w-0 flex-1">
                <Group gap={4} align="center" wrap="nowrap">
                  <Text size="xs" className="text-content-secondary leading-tight">
                    {card.label}
                  </Text>
                  <Tooltip label={card.description} position="top" withArrow multiline maw={240} fz="xs">
                    <ActionIcon
                      size="xs"
                      variant="transparent"
                      color="gray"
                      aria-label={`About ${card.label}`}
                      className="opacity-40 hover:opacity-80 transition-opacity flex-shrink-0"
                    >
                      <HiOutlineInformationCircle size={13} />
                    </ActionIcon>
                  </Tooltip>
                </Group>
                <Text size="lg" fw={700} className="text-content-primary dark:text-white leading-tight">
                  {card.value}
                </Text>
                {card.caption && (
                  <Text size="xs" c="dimmed" className="leading-tight">
                    {card.caption}
                  </Text>
                )}
                {card.trend && card.trend.length > 1 && card.trend.some((v) => v > 0) && (
                  <Sparkline
                    h={24}
                    mt={4}
                    data={card.trend}
                    color={card.color}
                    curveType="monotone"
                    fillOpacity={0.18}
                    strokeWidth={1.5}
                    withGradient
                  />
                )}
              </div>
            </Group>
          </Paper>
        );

        return (
          <Grid.Col key={card.label} span={{ base: 12, xs: 6, sm: 4, lg: 2.4 }}>
            {card.tooltip ? (
              <Tooltip label={card.tooltip} position="bottom" withArrow multiline maw={220} fz="xs">
                {inner}
              </Tooltip>
            ) : (
              inner
            )}
          </Grid.Col>
        );
      })}
    </Grid>
  );
}

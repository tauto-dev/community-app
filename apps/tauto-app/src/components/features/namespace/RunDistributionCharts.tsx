"use client";

import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as ReTooltip,
  BarChart as ReBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import { Group, Progress, SimpleGrid, Stack, Text, Tooltip } from "@mantine/core";
import { HiOutlineClock, HiOutlineLightningBolt } from "react-icons/hi";
import { brandVar } from '@tauto/ui/tokens';
import { ChartDataTable } from '@tauto/ui';
import type { RunDistributionItem } from "@/types";
import { ActiveShape, BarTooltip, DonutTooltip } from "./RunDistributionShared";
import { formatDuration, getColor } from "./runDistributionColors";

export interface PieDatum {
  name: string | null;
  value: number;
  duration: number;
  fill: string;
  pct: string;
}

export type BarDatum = RunDistributionItem & { fill: string };

export function RunDistributionDonut({
  pieData,
  filtered,
  totalCount,
  filteredCount,
  needle,
  groupBy,
}: {
  pieData: PieDatum[];
  filtered: RunDistributionItem[];
  totalCount: number;
  filteredCount: number;
  needle: string;
  groupBy: string;
}) {
  return (
    <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="lg">
      <div className="flex items-center justify-center">
        <ResponsiveContainer width="100%" height={220} minHeight={1} minWidth={1}>
          <PieChart role="img" aria-label={`Share of runs by ${groupBy}, ${totalCount} runs`}>
            <Pie
              data={pieData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={90}
              paddingAngle={2}
              activeShape={ActiveShape}
              strokeWidth={0}
            >
              {pieData.map((entry, i) => (
                <Cell key={entry.name} fill={entry.fill} />
              ))}
            </Pie>
            <ReTooltip content={<DonutTooltip />} />
            {/* Center label */}
            <text x="50%" y="46%" textAnchor="middle" dominantBaseline="central" className="fill-content-primary" style={{ fontSize: 22, fontWeight: 700 }}>
              {filteredCount}
            </text>
            <text x="50%" y="58%" textAnchor="middle" dominantBaseline="central" className="fill-content-muted" style={{ fontSize: 12 }}>
              {needle ? "matched" : "total runs"}
            </text>
          </PieChart>
        </ResponsiveContainer>
        <ChartDataTable
          caption={`Share of runs by ${groupBy}`}
          columns={["Status", "Runs", "Share", "Total duration"]}
          rows={pieData.map((d) => [d.name ?? "", d.value, d.pct, formatDuration(d.duration)])}
        />
      </div>

      <Stack gap={8} justify="center">
        {filtered.map((item, i) => {
          const pct = totalCount > 0 ? (item.count / totalCount) * 100 : 0;
          const color = getColor(item.label, i);
          return (
            <Tooltip
              key={item.label}
              label={`${formatDuration(item.total_duration_seconds)} total execution`}
              position="left"
              withArrow
              fz="xs"
              disabled={item.total_duration_seconds <= 0}
            >
              <div
                className="group cursor-default rounded-md px-2.5 py-1.5 transition-colors hover:bg-surface/40"
              >
                <Group justify="space-between" gap="xs" wrap="nowrap" mb={3}>
                  <Group gap={8} wrap="nowrap">
                    <div className="h-2.5 w-2.5 rounded-sm flex-shrink-0" style={{ backgroundColor: color }} />
                    <Text size="xs" fw={500} className="text-content-secondary capitalize" lineClamp={1}>
                      {item.label}
                    </Text>
                  </Group>
                  <Group gap={6} wrap="nowrap">
                    <Text size="xs" fw={600} className="text-content-primary">
                      {item.count}
                    </Text>
                    <Text size="xs" className="text-content-muted w-[36px] text-right">
                      {Math.round(pct)}%
                    </Text>
                  </Group>
                </Group>
                <Progress
                  value={pct}
                  size={4}
                  radius="xl"
                  color={color}
                  className="transition-transform group-hover:scale-y-150"
                />
              </div>
            </Tooltip>
          );
        })}
      </Stack>
    </SimpleGrid>
  );
}

export function RunDistributionBars({
  barData,
  totalCount,
  totalDuration,
  groupBy,
}: {
  barData: BarDatum[];
  totalCount: number;
  totalDuration: number;
  groupBy: string;
}) {
  return (
    <div>
      <ResponsiveContainer width="100%" height={Math.max(200, barData.length * 44)} minHeight={1} minWidth={1}>
        <ReBarChart
          role="img"
          aria-label={`Runs by ${groupBy}, ${totalCount} runs`}
          data={barData}
          layout="vertical"
          margin={{ top: 0, right: 12, left: 0, bottom: 0 }}
          barCategoryGap="20%"
        >
          <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.08} horizontal={false} />
          <XAxis type="number" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} tickLine={false} axisLine={false} allowDecimals={false} />
          <YAxis
            type="category"
            dataKey="label"
            tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
            tickLine={false}
            axisLine={false}
            width={120}
          />
          <ReTooltip content={<BarTooltip />} cursor={{ fill: brandVar(500), fillOpacity: 0.04 }} />
          <Bar dataKey="count" radius={[0, 4, 4, 0]} barSize={20}>
            {barData.map((entry, i) => (
              <Cell key={entry.label} fill={entry.fill} />
            ))}
          </Bar>
        </ReBarChart>
      </ResponsiveContainer>
      <ChartDataTable
        caption={`Runs by ${groupBy}`}
        columns={["Playbook", "Runs", "Total duration"]}
        rows={barData.map((d) => [d.label ?? "", d.count, formatDuration(d.total_duration_seconds)])}
      />

      {/* Summary row */}
      {totalDuration > 0 && (
        <Group gap="lg" mt="xs" px="sm">
          <Group gap={6}>
            <HiOutlineLightningBolt size={13} className="text-content-muted" />
            <Text size="xs" c="dimmed">{totalCount} runs</Text>
          </Group>
          <Group gap={6}>
            <HiOutlineClock size={13} className="text-content-muted" />
            <Text size="xs" c="dimmed">{formatDuration(totalDuration)} total</Text>
          </Group>
        </Group>
      )}
    </div>
  );
}

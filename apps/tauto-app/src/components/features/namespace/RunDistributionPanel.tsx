"use client";

import { useState } from "react";
import {
  Badge,
  CloseButton,
  Group,
  Loader,
  Paper,
  SegmentedControl,
  Stack,
  Text,
  TextInput,
  ThemeIcon,
} from "@mantine/core";
import { HiOutlineChartPie, HiOutlineSearch } from "react-icons/hi";
import type { RunDistribution } from "@/types";
import { type Seed } from "@/lib/analytics/seed";
import { AnalyticsLoadError } from "@/components/features/namespace/analytics/AnalyticsLoadError";
import { RunDistributionBars, RunDistributionDonut } from "./RunDistributionCharts";
import { useDistributionView, useRunDistribution, type GroupBy } from "./useRunDistribution";

// ── Config ───────────────────────────────────────────────────────

interface Props {
  namespace: string;
  /** Date range, plus an optional runner name to narrow to */
  dateRange?: { from_date?: string; to_date?: string; runner?: string };
  /** The page's first-load answer (grouped by status), used while the request matches it. */
  seed?: Seed<RunDistribution>;
}


/** The chart, or why there is none: a failed load, no runs, or nothing matching the search. */
function DistributionContent({
  failed,
  onRetry,
  empty,
  search,
  view,
  groupBy,
  hasFetched,
}: {
  failed: boolean;
  onRetry: () => void;
  empty: boolean;
  search: string;
  view: ReturnType<typeof useDistributionView>;
  groupBy: GroupBy;
  hasFetched: boolean;
}) {
  const { needle, filtered, isRing, pieData, barData, totalCount, filteredCount, totalDuration } = view;
  if (failed) return <AnalyticsLoadError onRetry={onRetry} />;
  if (empty) return <NoData icon={<HiOutlineChartPie size={24} />}>No runs found for this range</NoData>;
  if (hasFetched && filtered.length === 0 && needle) {
    return <NoData icon={<HiOutlineSearch size={24} />}>No results matching &ldquo;{search}&rdquo;</NoData>;
  }
  if (isRing && pieData.length > 0) {
    // Donut + legend side by side.
    return (
      <RunDistributionDonut
        pieData={pieData}
        filtered={filtered}
        totalCount={totalCount}
        filteredCount={filteredCount}
        needle={needle}
        groupBy={groupBy}
      />
    );
  }
  if (!isRing && barData.length > 0) {
    return <RunDistributionBars barData={barData} totalCount={totalCount} totalDuration={totalDuration} groupBy={groupBy} />;
  }
  return null;
}

function NoData({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <Stack align="center" justify="center" className="py-16">
      <ThemeIcon size={48} radius="xl" variant="light" color="gray">
        {icon}
      </ThemeIcon>
      <Text c="dimmed" size="sm">{children}</Text>
    </Stack>
  );
}

// ── Main component ───────────────────────────────────────────────

export default function RunDistributionPanel({ namespace, dateRange, seed }: Props) {
  const [groupBy, setGroupBy] = useState<GroupBy>("status");
  const { data, isPending, hasFetched, failed, retry, search, setSearch } = useRunDistribution(
    namespace,
    groupBy,
    dateRange,
    seed,
  );
  const view = useDistributionView(data, search, groupBy);
  const { totalCount, sorted } = view;

  return (
    <Paper
      p="md"
      radius="lg"
      withBorder
      shadow="sm"
      className="bg-surface border-line"
      style={{ minHeight: 320 }}
    >
      <Stack gap="md">
        {/* Header */}
        <Group justify="space-between" align="center" wrap="wrap" gap="sm">
          <Group gap="sm" wrap="nowrap">
            <ThemeIcon size={28} radius="md" variant="light" color="violet">
              <HiOutlineChartPie size={16} />
            </ThemeIcon>
            <Text fw={600} size="sm" className="text-content-primary">
              Run Distribution
            </Text>
            {totalCount > 0 && (
              <Badge variant="light" color="gray" size="sm" radius="sm">
                {totalCount} runs
              </Badge>
            )}
          </Group>

          <SegmentedControl
            size="xs"
            radius="md"
            value={groupBy}
            onChange={(v) => setGroupBy(v as GroupBy)}
            data={[
              { label: "Status", value: "status" },
              { label: "Playbook", value: "play" },
            ]}
          />
        </Group>

        {/* Search */}
        {hasFetched && sorted.length > 0 && (
          <TextInput
            size="xs"
            radius="md"
            placeholder={`Search ${groupBy === "play" ? "playbooks" : "statuses"}…`}
            leftSection={<HiOutlineSearch size={14} />}
            rightSection={search ? <CloseButton size="xs" onClick={() => setSearch("")} /> : null}
            value={search}
            onChange={(e) => setSearch(e.currentTarget.value)}
            classNames={{ input: "border-line focus:border-brand-400" }}
          />
        )}

        {/* Content */}
        <div className="relative min-h-[260px]">
          {isPending && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-[color-mix(in_srgb,var(--bg-surface)_60%,transparent)] rounded-md">
              <Loader size="md" color="violet" type="dots" />
            </div>
          )}

          <DistributionContent
            failed={failed && !isPending}
            onRetry={retry}
            empty={hasFetched && data.length === 0 && !isPending}
            search={search}
            view={view}
            groupBy={groupBy}
            hasFetched={hasFetched}
          />
        </div>
      </Stack>
    </Paper>
  );
}

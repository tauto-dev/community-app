'use client';

import { SankeyChart } from '@mantine/charts';
import { HiOutlineArrowsRightLeft } from 'react-icons/hi2';
import { InsightCard } from './InsightCard';
import {
  CHART_CATEGORICAL,
  CHART_COLORS,
} from '@/components/features/namespace/statistics/utils';
import type { RunFlow, RunFlowLink } from '@/types';

interface RunFlowSankeyProps {
  flow: RunFlow | null;
}

function targetColor(name: string): string {
  if (name === 'Managed cluster') return CHART_COLORS.cloud;
  if (name === 'External runner' || name.startsWith('Runner ')) return CHART_COLORS.external;
  return CHART_COLORS.muted; // "Unknown"
}

function statusColor(name: string): string {
  const value = name.toLowerCase();
  if (value.startsWith('fail')) return CHART_COLORS.failed;
  if (value.startsWith('succ') || value === 'ok') return CHART_COLORS.succeeded;
  if (value.startsWith('cancel')) return CHART_COLORS.cancelled;
  if (value.startsWith('timeout')) return CHART_COLORS.timeout;
  if (value.startsWith('run')) return CHART_COLORS.running;
  if (value.startsWith('pend')) return CHART_COLORS.pending;
  return CHART_COLORS.muted;
}

/**
 * Convert label-keyed links from the API into the index-keyed shape SankeyChart
 * expects. Mantine fills each band with its source node's color, so every node
 * gets one: entry nodes (only ever sources) use target colors, outcome nodes
 * (only ever targets) use status colors, and middle play nodes each get a
 * categorical hue so their bands stay followable across the chart.
 */
function toSankeyData(links: RunFlowLink[]) {
  const sources = new Set(links.map((link) => link.source));
  const targets = new Set(links.map((link) => link.target));

  // ponytail: alphabetical assignment keeps a play's color stable across date
  // ranges only while the play set is unchanged; persist a mapping if that matters.
  const plays = [...sources]
    .filter((name) => targets.has(name) && name !== 'Other')
    .sort();
  const playColors = new Map(
    plays.map((name, i) => [name, CHART_CATEGORICAL[i % CHART_CATEGORICAL.length]])
  );

  const colorFor = (name: string): string => {
    const playColor = playColors.get(name);
    if (playColor) return playColor;
    if (name === 'Other') return CHART_COLORS.muted;
    if (sources.has(name)) return targetColor(name);
    return statusColor(name);
  };

  const index = new Map<string, number>();
  const getIndex = (name: string): number => {
    let i = index.get(name);
    if (i === undefined) {
      i = index.size;
      index.set(name, i);
    }
    return i;
  };

  const chartLinks = links.map((link) => ({
    source: getIndex(link.source),
    target: getIndex(link.target),
    value: link.value,
  }));

  return {
    nodes: [...index.keys()].map((name) => ({ name, color: colorFor(name) })),
    links: chartLinks,
  };
}

export function RunFlowSankey({ flow }: RunFlowSankeyProps) {
  const links = flow?.links ?? [];

  return (
    <InsightCard
      title="Run flow"
      description="How runs move from execution target through playbooks to their outcome"
      icon={<HiOutlineArrowsRightLeft size={18} />}
      isEmpty={links.length === 0}
      emptyMessage="No runs in the selected range."
    >
      <SankeyChart
        data={toSankeyData(links)}
        height={300}
        nodeWidth={12}
        nodePadding={16}
        valueFormatter={(value) => `${value} run${value === 1 ? '' : 's'}`}
      />
    </InsightCard>
  );
}

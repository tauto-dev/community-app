"use client";

import { ActionIcon, Group, SegmentedControl, Tooltip } from "@mantine/core";
import { HiOutlineRefresh, HiOutlineViewGrid } from "react-icons/hi";
import { LiveRefreshIndicator } from "@/components/ui/tables/LiveRefreshIndicator";
import type { TopologyResponse } from "@/types";
import type { OverviewMode } from "./topologyGraph";
import type { TopologyLiveMode } from "./useLiveTopology";

/** The overview canvas's toolbar: which hosts, live state, reload, re-arrange. */
export default function OverviewToolbar({
  mode,
  onModeChange,
  hasActiveRuns,
  liveMode,
  onRefetch,
  isRefetching,
  onRearrange,
}: {
  mode: OverviewMode;
  onModeChange: (mode: OverviewMode) => void;
  hasActiveRuns: boolean;
  liveMode: TopologyLiveMode;
  onRefetch: () => Promise<TopologyResponse | null>;
  isRefetching: boolean;
  /** Puts dragged cards back in the layout. */
  onRearrange: () => void;
}) {
  return (
    <Group gap="sm" align="center">
      <SegmentedControl
        size="xs"
        radius="md"
        value={mode}
        onChange={(v) => onModeChange(v as OverviewMode)}
        data={[
          { label: "Show all hosts", value: "full" },
          {
            label: (
              <div className="flex items-center gap-1.5">
                <span>Show active hosts</span>
                {hasActiveRuns && <span className="inline-block w-2 h-2 rounded-full bg-green-500 animate-breathe" />}
              </div>
            ),
            value: "active",
          },
        ]}
        classNames={{ root: "bg-surface border border-line" }}
      />
      <LiveRefreshIndicator
        tone={liveMode === "sse" ? "running" : "muted"}
        label={liveMode === "sse" ? "Live" : "Delayed"}
        description={
          liveMode === "sse"
            ? "Live — this canvas updates the moment anything in the workspace changes"
            : "Delayed — the live event stream is not connected, so this canvas only refreshes periodically"
        }
      />
      <Tooltip label="Reload" withArrow>
        <ActionIcon
          size="xs"
          variant="subtle"
          color="blue"
          onClick={() => onRefetch()}
          loading={isRefetching}
          disabled={isRefetching}
          aria-label="Reload"
        >
          <HiOutlineRefresh size={14} />
        </ActionIcon>
      </Tooltip>
      <Tooltip label="Re-arrange: put moved cards back in place" withArrow>
        <ActionIcon size="xs" variant="subtle" color="blue" onClick={onRearrange} aria-label="Re-arrange the canvas">
          <HiOutlineViewGrid size={14} />
        </ActionIcon>
      </Tooltip>
    </Group>
  );
}

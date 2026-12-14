"use client";

import { useMemo } from "react";
import { ROUTES } from "@/config/constants";
import { formatDuration } from "@/lib/utils/duration";
import type { WorkflowEdgeInput, WorkflowNode, WorkflowRun } from "@/types";
import type { StepRun } from "./WorkflowStepNode";
import { secondsBetween } from "./workflowStatus";

/**
 * What a run's graph shows: its steps and links, each step's status and the
 * play run it executed. Memoised: fresh objects each render would lay the
 * graph out again on every refresh.
 */
export function useRunGraph(run: WorkflowRun, namespace: string) {
  const nodes = useMemo(() => (run.graph?.nodes ?? []) as WorkflowNode[], [run.graph]);
  const edges = useMemo(() => (run.graph?.edges ?? []) as WorkflowEdgeInput[], [run.graph]);
  const statuses = useMemo(
    () => Object.fromEntries((run.nodes ?? []).map((n) => [n.node_key, n.status])),
    [run.nodes]
  );
  const stepRuns = useMemo(
    () =>
      Object.fromEntries(
        (run.nodes ?? []).flatMap((n): [string, StepRun][] => {
          if (!n.run_name) return [];
          const took = n.started_at && n.finished_at ? secondsBetween(n.started_at, n.finished_at) : null;
          return [
            [
              n.node_key,
              {
                name: n.run_name,
                href: ROUTES.run(namespace, n.run_name),
                exists: n.run_exists !== false,
                took: took != null ? formatDuration(Math.max(took, 1)) : undefined,
              },
            ],
          ];
        })
      ),
    [run.nodes, namespace]
  );
  return { nodes, edges, statuses, stepRuns };
}

"use client";

import { LocalTime } from "@/components/ui/data-display/LocalTime";
import type { ReactNode } from "react";
import Link from "next/link";
import { Badge, Button, Group, Paper, Stack, Text } from "@mantine/core";
import { HiOutlineArrowNarrowRight, HiOutlineHand, HiOutlinePlay } from "react-icons/hi";
import { ROUTES } from "@/config/constants";
import { formatDuration } from "@/lib/utils/duration";
import type { WorkflowNode, WorkflowNodeRun, WorkflowRun } from "@/types";
import { STATUS_LABEL, fullTime, inRunOrder, neverRan, secondsBetween, workflowStatusStyle } from "./workflowStatus";

const clock = (iso: string) => <LocalTime value={iso} options={{ timeStyle: "medium" }} />;

/** The play run a step started: a link to it (opens in the run modal), or why there is none. */
function PlayRunLink({ namespace, node }: { namespace: string; node: WorkflowNodeRun }) {
  if (!node.run_name)
    return (
      <Text size="xs" c="dimmed">
        {node.status === "skipped" ? "Skipped: its links' conditions weren't met" : "Not started"}
      </Text>
    );
  if (node.run_exists === false)
    return (
      // The play run was deleted from the Runs page: no link to a 404.
      <Text size="xs" c="dimmed" title={node.run_name}>
        Run deleted
      </Text>
    );
  return (
    <Button
      component={Link}
      href={ROUTES.run(namespace, node.run_name)}
      size="compact-sm"
      variant="light"
      rightSection={<HiOutlineArrowNarrowRight size={14} />}
      aria-label={`Open play run ${node.run_name}`}
      className="max-w-full"
    >
      <span className="truncate">{node.run_name}</span>
    </Button>
  );
}

/**
 * Each step of a run: what it is, how it went, the play run it started (one
 * click away), when, and the decision a waiting approval needs.
 */
export default function WorkflowRunSteps({
  namespace,
  run,
  specOf,
  decision,
}: {
  namespace: string;
  run: WorkflowRun;
  specOf: (key: string) => WorkflowNode | undefined;
  /** The Approve/Deny (or "someone decides") of a waiting step. */
  decision: (node: WorkflowNodeRun) => ReactNode;
}) {
  return (
    <Stack gap="xs">
      <Text size="sm" fw={600}>
        Steps and runs
      </Text>
      {inRunOrder(run).map((node) => {
        const ran = !neverRan(node.status);
        const spec = specOf(node.node_key);
        const approval = spec?.kind === "approval";
        const took = node.started_at && node.finished_at ? secondsBetween(node.started_at, node.finished_at) : null;
        return (
          <Paper key={node.node_key} withBorder radius="md" px="sm" py="xs">
            <div className="grid grid-cols-1 items-center gap-x-4 gap-y-2 md:grid-cols-[minmax(0,1fr)_10rem_minmax(0,1.3fr)_9rem_10rem]">
              <Group gap="xs" wrap="nowrap" className="min-w-0">
                {approval ? <HiOutlineHand size={16} aria-hidden /> : <HiOutlinePlay size={16} aria-hidden />}
                <div className="min-w-0">
                  <Text size="sm" fw={600} truncate>
                    {node.node_key}
                  </Text>
                  <Text size="xs" c="dimmed" truncate>
                    {approval ? "Approval" : spec?.play ?? "Deleted play"}
                  </Text>
                </div>
              </Group>
              <Badge variant="light" className="justify-self-start" style={workflowStatusStyle(node.status)}>
                {STATUS_LABEL[node.status] ?? node.status}
              </Badge>
              <div className="min-w-0">
                {approval ? (
                  <Text size="xs" c="dimmed">
                    {node.decided_by ? `Decided by ${node.decided_by}` : "No play run: a person decides"}
                  </Text>
                ) : (
                  <PlayRunLink namespace={namespace} node={node} />
                )}
              </div>
              <Text size="xs" c="dimmed" title={ran && node.started_at ? fullTime(node.started_at) : undefined}>
                {ran && node.started_at ? clock(node.started_at) : "—"}
                {took != null ? ` · ${formatDuration(Math.max(took, 1))}` : ""}
              </Text>
              <div className="justify-self-end">{decision(node)}</div>
            </div>
            {node.message && (
              // A deferred step's note ("Waiting to start: …") is information, not an error.
              <Text size="xs" mt={4} c={node.status === "deferred" ? "dimmed" : "red"}>
                {node.message}
              </Text>
            )}
          </Paper>
        );
      })}
    </Stack>
  );
}

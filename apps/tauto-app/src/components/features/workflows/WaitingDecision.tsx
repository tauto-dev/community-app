"use client";

import { useState, type MouseEvent } from "react";
import { Button, Group, Text } from "@mantine/core";
import { HiOutlineHand } from "react-icons/hi";
import { useNamespacePermissions } from "@/contexts/NamespacePermissionContext";
import { notifyActionResult } from "@/lib/notifications";
import { decideApproval } from "@/server/actions/workflow.actions";
import type { WorkflowRun } from "@/types";

/**
 * A run's approval steps waiting for a decision: Approve / Deny for those
 * with the Approvals permission, a note for the others. Clicks never reach a
 * link or card around it.
 */
export default function WaitingDecision({
  namespace,
  run,
  onDecided,
}: {
  namespace: string;
  run: WorkflowRun;
  onDecided: () => void;
}) {
  const canDecide = useNamespacePermissions().has("approvals", "write");
  const [pending, setPending] = useState(false);
  const waiting = run.status === "awaiting_approval" ? run.waiting ?? [] : [];

  const decide = (nodeKey: string, decision: "approve" | "deny") => async (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setPending(true);
    try {
      const result = await decideApproval(namespace, run.name, nodeKey, decision);
      notifyActionResult(result, {
        successTitle: decision === "approve" ? "Step approved" : "Step denied",
        successMessage: run.name,
        errorTitle: "Not done",
      });
    } finally {
      setPending(false);
      onDecided();
    }
  };

  return (
    <>
      {waiting.map((step) => (
        <Group key={step.node_key} justify="space-between" wrap="nowrap" gap="xs" className="rounded-md bg-surface-2 px-2 py-1.5">
          <Group gap={6} wrap="nowrap" className="min-w-0">
            <HiOutlineHand size={14} aria-hidden />
            <Text size="xs" fw={500} truncate>
              {step.label} waits for a decision
            </Text>
          </Group>
          {canDecide ? (
            <Group gap={4} wrap="nowrap">
              <Button size="compact-xs" color="teal" loading={pending} onClick={decide(step.node_key, "approve")}>
                Approve
              </Button>
              <Button size="compact-xs" variant="light" color="red" disabled={pending} onClick={decide(step.node_key, "deny")}>
                Deny
              </Button>
            </Group>
          ) : (
            <Text size="xs" c="dimmed">
              Someone with the Approvals permission decides
            </Text>
          )}
        </Group>
      ))}
    </>
  );
}

"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { Badge, Button, Group } from "@mantine/core";
import { HiOutlineClock } from "react-icons/hi";
import WorkflowRunsDrawer from "@/components/features/workflows/WorkflowRunsDrawer";
import { workflowStatusStyle } from "@/components/features/workflows/workflowStatus";

type WorkflowRow = { name?: string; active_runs?: number | null; awaiting_approval?: number | null };

const namespaceOf = (pathname: string) => pathname.split("/")[2] ?? "";

/**
 * Workflows table: how many times the workflow ran, with what runs now and
 * what waits for a person. A click opens all its runs in a drawer.
 */
export function WorkflowRunsCell({ value, entity }: { value?: number | null; entity?: unknown }) {
  const pathname = usePathname();
  const [opened, setOpened] = useState(false);
  const row = (entity ?? {}) as WorkflowRow;
  const total = value ?? 0;
  const waiting = row.awaiting_approval ?? 0;
  const running = Math.max((row.active_runs ?? 0) - waiting, 0);
  // A click on an entry opens its run in a modal (the URL leaves the list):
  // the drawer hides behind it and comes back when the modal closes.
  const onList = /\/workflows\/?$/.test(pathname);
  if (!row.name) return null;

  return (
    <>
      <Group gap={6} wrap="nowrap">
        <Button
          size="compact-sm"
          variant="light"
          leftSection={<HiOutlineClock size={14} />}
          onClick={() => setOpened(true)}
          aria-label={`Show the ${total} workflow runs of ${row.name}`}
        >
          {total} workflow {total === 1 ? "run" : "runs"}
        </Button>
        {running > 0 && (
          <Badge variant="light" style={workflowStatusStyle("running")}>
            {running} running
          </Badge>
        )}
        {waiting > 0 && (
          <Badge variant="light" style={workflowStatusStyle("awaiting_approval")}>
            {waiting} waiting
          </Badge>
        )}
      </Group>
      <WorkflowRunsDrawer
        namespace={namespaceOf(pathname)}
        workflow={row.name}
        opened={opened && onList}
        onClose={() => setOpened(false)}
      />
    </>
  );
}

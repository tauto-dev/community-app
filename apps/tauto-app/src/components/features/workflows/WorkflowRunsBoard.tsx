"use client";

import { useCallback, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Group, Loader, Stack, Text } from "@mantine/core";
import { EmptyState } from "@/components/ui/feedback/EmptyState";
import { ROUTES } from "@/config/constants";
import { listWorkflowRuns } from "@/server/actions/workflow.actions";
import type { WorkflowRun } from "@/types";
import WorkflowRunLane from "./WorkflowRunLane";
import { useLiveReload } from "./useWorkflowRuns";
import { isActiveWorkflow } from "./workflowStatus";

const RECENT = 5;
// Running before waiting: what moves first, then what needs a person.
const ACTIVE_ORDER: Record<string, number> = { running: 0, awaiting_approval: 1 };

function Section({ title, count, empty, children }: { title: string; count: number; empty?: string; children: ReactNode }) {
  return (
    <section aria-label={title}>
      <Text size="xs" fw={700} tt="uppercase" c="dimmed" mb="xs" className="tracking-[0.12em]">
        {title} ({count})
      </Text>
      {count === 0 && empty ? (
        <Text size="sm" c="dimmed">
          {empty}
        </Text>
      ) : (
        <Stack gap="sm">{children}</Stack>
      )}
    </section>
  );
}

/**
 * The overview's Workflows view: every run in progress, then the last few
 * finished, each as a lane with its steps live.
 */
export default function WorkflowRunsBoard({ namespace }: { namespace: string }) {
  const router = useRouter();
  const [active, setActive] = useState<WorkflowRun[] | null>(null);
  const [recent, setRecent] = useState<WorkflowRun[]>([]);

  const load = useCallback(async () => {
    const [now, latest] = await Promise.all([
      listWorkflowRuns(namespace, undefined, 50, "active"),
      listWorkflowRuns(namespace, undefined, RECENT + 10),
    ]);
    if (now.success && now.data) {
      setActive([...now.data.runs].sort((a, b) => (ACTIVE_ORDER[a.status] ?? 2) - (ACTIVE_ORDER[b.status] ?? 2)));
    }
    if (latest.success && latest.data) {
      setRecent(latest.data.runs.filter((r) => !isActiveWorkflow(r.status)).slice(0, RECENT));
    }
  }, [namespace]);

  useLiveReload(namespace, true, load, Boolean(active?.length));
  const reload = () => void load();

  if (active === null)
    return (
      <Group justify="center" py="xl">
        <Loader size="sm" />
      </Group>
    );

  if (active.length === 0 && recent.length === 0)
    return (
      <EmptyState
        title="No workflow runs yet"
        description="Run a workflow: each run shows here as a lane, its steps live."
        action={{ label: "Go to Workflows", onClick: () => router.push(ROUTES.entityList(namespace, "workflows")) }}
      />
    );

  return (
    <div className="h-full overflow-y-auto pr-1">
      <Stack gap="lg">
        <Section title="In progress" count={active.length} empty="Nothing runs right now.">
          {active.map((run) => (
            <WorkflowRunLane key={run.name} namespace={namespace} run={run} onChanged={reload} />
          ))}
        </Section>
        {recent.length > 0 && (
          <Section title="Recently finished" count={recent.length}>
            {recent.map((run) => (
              <WorkflowRunLane key={run.name} namespace={namespace} run={run} onChanged={reload} collapsed />
            ))}
          </Section>
        )}
      </Stack>
    </div>
  );
}

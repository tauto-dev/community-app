"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useElementSize } from "@mantine/hooks";
import { Button, Group, List, Paper, Stack, Text, TextInput, Textarea, Tooltip } from "@mantine/core";
import { HiOutlineHand, HiOutlinePlay, HiOutlinePlus, HiOutlineViewGrid } from "react-icons/hi";
import { ROUTES } from "@/config/constants";
import { EmptyState } from "@/components/ui/feedback/EmptyState";
import { deleteWorkflow, launchWorkflow, saveWorkflow } from "@/server/actions/workflow.actions";
import { notifyActionResult } from "@/lib/notifications";
import type { Workflow, WorkflowEdgeInput, WorkflowNode, WorkflowNodeInput } from "@/types";
import PlayPicker from "./PlayPicker";
import WorkflowGraph from "./WorkflowGraph";
import { WorkflowProblems } from "./WorkflowHelp";
import WorkflowLinks, { LinkForm } from "./WorkflowLinks";
import WorkflowStepForm, { type PlayChoice } from "./WorkflowStepForm";
import { useWorkflowGraph } from "./useWorkflowGraph";
import { edgeId } from "./workflowChecks";

export type { PlayChoice };

/**
 * Create or edit a workflow on the overview's canvas: steps (a play, or an
 * approval a person gives) dragged into place and linked dot to dot. Below,
 * the selected step or link, then the links as a list and the step buttons:
 * the same edits without dragging. The checks list what the API would refuse;
 * the API checks again on save (loops, known plays, launch locks, survey answers).
 */
/** A step as the API saves it: only the fields of its kind. */
function nodeInput(n: WorkflowNode): WorkflowNodeInput {
  const play = n.kind === "play";
  return {
    key: n.key,
    kind: n.kind,
    label: "",
    play: play ? (n.play ?? null) : null,
    overrides: (play ? (n.overrides ?? null) : null) as WorkflowNodeInput["overrides"],
    approval_timeout_minutes: n.kind === "approval" ? (n.approval_timeout_minutes ?? null) : null,
    x: n.x ?? 0,
    y: n.y ?? 0,
  };
}

/** The inspector with nothing selected: how to edit, and a button per step. */
function NothingSelected({ keys, onSelect }: { keys: string[]; onSelect: (key: string) => void }) {
  return (
    <Stack gap="sm">
      <Text size="sm" fw={600}>
        Nothing selected
      </Text>
      <List size="xs" c="dimmed" spacing={4}>
        <List.Item>Click a step or a link to edit it here.</List.Item>
        <List.Item>Hover one for its quick actions; Delete removes the selection.</List.Item>
        <List.Item>Drag from a step&apos;s right dot to another step to link them.</List.Item>
      </List>
      {keys.length > 0 && (
        <Stack gap={6}>
          <Text size="xs" fw={500}>
            Steps
          </Text>
          <Group gap={6} role="group" aria-label="Select a step">
            {keys.map((key) => (
              <Button
                key={key}
                size="compact-xs"
                variant="default"
                aria-pressed={false}
                onClick={() => onSelect(key)}
              >
                {key}
              </Button>
            ))}
          </Group>
        </Stack>
      )}
    </Stack>
  );
}

export default function WorkflowEditor({
  namespace,
  workflow,
  plays,
}: {
  namespace: string;
  workflow?: Workflow;
  plays: PlayChoice[];
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [name, setName] = useState(workflow?.name ?? "");
  const [description, setDescription] = useState(workflow?.description ?? "");
  const graph = useWorkflowGraph(
    (workflow?.graph?.nodes as WorkflowNode[] | undefined) ?? [],
    (workflow?.graph?.edges as WorkflowEdgeInput[] | undefined) ?? [],
    plays
  );
  const { nodes, edges, selectedNode, selectedEdge } = graph;
  const keys = nodes.map((n) => n.key);
  const full = nodes.length >= 100;
  const { ref: layoutRef, width: layoutWidth } = useElementSize();
  const wide = layoutWidth >= 1000;

  const act = async (run: () => Promise<void>) => {
    setPending(true);
    try {
      await run();
    } finally {
      setPending(false);
    }
  };

  const save = () =>
    act(async () => {
      const body = {
        name: name.trim(),
        description,
        graph: {
          nodes: nodes.map(nodeInput),
          edges,
        },
      };
      const result = await saveWorkflow(namespace, body, workflow?.name);
      if (
        notifyActionResult(result, {
          successTitle: "Workflow saved",
          successMessage: `${body.name} is ready to run.`,
          errorTitle: "Workflow not saved",
        })
      ) {
        router.push(`/core/${namespace}/workflows/get/${encodeURIComponent(body.name)}`);
        router.refresh();
      }
    });

  const launch = () =>
    act(async () => {
      if (!workflow) return;
      const result = await launchWorkflow(namespace, workflow.name);
      if (
        notifyActionResult(result, {
          successTitle: "Workflow started",
          successMessage: `${workflow.name} is running.`,
          errorTitle: "Workflow not started",
        }) &&
        result.data
      ) {
        router.push(ROUTES.workflowRun(namespace, result.data));
      }
    });

  const remove = () =>
    act(async () => {
      if (!workflow) return;
      const result = await deleteWorkflow(namespace, workflow.name);
      if (
        notifyActionResult(result, {
          successTitle: "Workflow deleted",
          successMessage: `${workflow.name} is gone; its runs stay.`,
          errorTitle: "Workflow not deleted",
        })
      ) {
        router.push(`/core/${namespace}/workflows`);
        router.refresh();
      }
    });

  const toolbar = (
    <Group gap={6}>
      <PlayPicker
        namespace={namespace}
        initial={graph.knownPlays}
        onPick={(play) => graph.addNode("play", play)}
        renderTarget={(toggle) => (
          <Button size="xs" leftSection={<HiOutlinePlus size={14} />} onClick={toggle} disabled={full}>
            Play
          </Button>
        )}
      />
      <Tooltip label="A step where the run waits for someone to approve or deny" withArrow>
        <Button
          size="xs"
          variant="default"
          leftSection={<HiOutlineHand size={14} />}
          onClick={() => graph.addNode("approval")}
          disabled={full}
        >
          Approval
        </Button>
      </Tooltip>
      <Button
        size="xs"
        variant="default"
        leftSection={<HiOutlineViewGrid size={14} />}
        onClick={graph.arrange}
        disabled={nodes.length < 2}
      >
        Auto-arrange
      </Button>
    </Group>
  );

  return (
    <Stack gap="md">
      <Group grow align="flex-start" wrap="wrap">
        <TextInput
          label="Name"
          required
          value={name}
          onChange={(e) => setName(e.currentTarget.value)}
          maxLength={64}
        />
        <Textarea
          label="Description"
          autosize
          minRows={1}
          value={description}
          onChange={(e) => setDescription(e.currentTarget.value)}
          maxLength={1024}
        />
      </Group>

      {/* Side by side when the editor itself is wide (a page), stacked when not
          (the xl modal): measured, since the screen width says nothing about a modal. */}
      <div
        ref={layoutRef}
        className={`grid items-start gap-3 ${wide ? "grid-cols-[minmax(0,1fr)_320px]" : "grid-cols-1"}`}
      >
        <WorkflowGraph
          nodes={nodes}
          edges={edges}
          height="520px"
          editing={graph.editing}
          toolbar={toolbar}
          overlay={
            nodes.length === 0 ? (
              <EmptyState
                compact
                title="No steps yet"
                description="Use + Play above to pick the first play. Then link two steps by dragging from one step's right dot to the next step, or by clicking one dot then the other."
              />
            ) : null
          }
        />
        <Paper withBorder radius="md" p="md" className={wide ? "sticky top-4" : undefined} aria-label="Inspector" component="section">
          {selectedNode >= 0 ? (
            <WorkflowStepForm
              key={selectedNode}
              namespace={namespace}
              node={nodes[selectedNode]!}
              plays={graph.knownPlays}
              onPickPlay={graph.remember}
              takenKeys={keys.filter((_, i) => i !== selectedNode)}
              onChange={(patch) => graph.updateNode(selectedNode, patch)}
              onRename={(key) => graph.renameNode(selectedNode, key)}
              onRemove={() => graph.removeNodes([nodes[selectedNode]!.key])}
            />
          ) : selectedEdge >= 0 ? (
            <LinkForm
              edge={edges[selectedEdge]!}
              onChange={(patch) => graph.updateEdge(selectedEdge, patch)}
              onRemove={() => graph.removeEdges([edgeId(edges[selectedEdge]!)])}
            />
          ) : (
            <NothingSelected keys={keys} onSelect={(key) => graph.setSelected({ node: key })} />
          )}
        </Paper>
      </div>

      <WorkflowLinks keys={keys} edges={edges} setEdges={graph.setEdges} />

      <WorkflowProblems
        problems={graph.problems}
        onPick={(p) => graph.setSelected(p.node ? { node: p.node } : p.edge ? { edge: p.edge } : null)}
      />

      <Group justify="flex-end" gap="xs">
        {workflow && (
          <Button variant="subtle" color="red" onClick={remove} disabled={pending}>
            Delete
          </Button>
        )}
        {workflow && (
          <Button
            variant="light"
            leftSection={<HiOutlinePlay size={14} />}
            onClick={launch}
            loading={pending}
          >
            Run
          </Button>
        )}
        <Button
          onClick={save}
          loading={pending}
          disabled={!name.trim() || graph.problems.length > 0}
          title={graph.problems.length ? "Fix the problems listed above first" : undefined}
        >
          {workflow ? "Save" : "Create workflow"}
        </Button>
      </Group>
    </Stack>
  );
}

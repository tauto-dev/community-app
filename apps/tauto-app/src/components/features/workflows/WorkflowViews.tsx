import { Stack } from "@mantine/core";
import SchedulesCard from "@/components/features/schedules/SchedulesCard";
import TriggersCard from "@/components/features/triggers/TriggersCard";
import { getPlays, getWorkflow } from "@/server/services/api.service";
import type { PlayChoice } from "@/server/actions/workflow.actions";
import type { SurveyQuestion } from "@/types";
import WorkflowEditor from "./WorkflowEditor";
import WorkflowActivityBar from "./WorkflowActivityBar";

/** The plays the editor offers before anything is typed (its picker searches the rest). */
async function playChoices(namespace: string): Promise<PlayChoice[]> {
  const { items } = await getPlays(namespace, { page_size: 100, sort_by: "name", order: "asc" });
  return items.map((p) => ({
    name: p.name,
    project: p.project,
    inventory: p.inventory,
    survey: p.survey as unknown as SurveyQuestion[] | undefined,
    locked_launch_options: p.locked_launch_options,
  }));
}

/** A new workflow's editor: the create page and its modal render this. */
export async function WorkflowCreateView({ namespace }: { namespace: string }) {
  const plays = await playChoices(namespace);
  return <WorkflowEditor namespace={namespace} plays={plays} />;
}

/**
 * A workflow: what it is (editor, schedules, triggers). Its runs are followed
 * in the history drawer and the run modal; the bar above says what it is doing.
 */
export async function WorkflowDetailView({ namespace, name }: { namespace: string; name: string }) {
  const [workflow, plays] = await Promise.all([getWorkflow(namespace, name), playChoices(namespace)]);
  return (
    <Stack gap="md">
      <WorkflowActivityBar namespace={namespace} workflow={workflow} />
      <WorkflowEditor key={workflow.updatedAt ?? workflow.name} namespace={namespace} workflow={workflow} plays={plays} />
      <SchedulesCard namespace={namespace} target={{ workflow: workflow.name }} />
      <TriggersCard namespace={namespace} target={{ workflow: workflow.name }} />
    </Stack>
  );
}

import { Paper, Stack, Text } from "@mantine/core";
import { getSchedules } from "@/server/services/api.service";
import SchedulesPanel from "./SchedulesPanel";
import type { SurveyQuestion } from "@/types";

/** Cron schedules of a play or a workflow, shown on its page. */
export default async function SchedulesCard({
  namespace,
  target,
  lockedLaunchOptions,
  survey,
}: {
  namespace: string;
  target: { play?: string; workflow?: string };
  lockedLaunchOptions?: string[];
  survey?: SurveyQuestion[];
}) {
  const schedules = await getSchedules(namespace, target);

  return (
    <Paper withBorder radius="md" p="md">
      <Stack gap="sm">
        <div>
          <Text fw={600}>Schedules</Text>
          <Text size="xs" c="dimmed">
            Runs this {target.play ? "play" : "workflow"} automatically. A run that cannot start (billing, missing resources) is shown here.
          </Text>
        </div>
        <SchedulesPanel
          namespace={namespace}
          target={target}
          schedules={schedules}
          lockedLaunchOptions={lockedLaunchOptions}
          survey={survey}
        />
      </Stack>
    </Paper>
  );
}

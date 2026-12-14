"use client";

import { LocalTime } from "@/components/ui/data-display/LocalTime";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ActionIcon,
  Button,
  Code,
  Collapse,
  Group,
  Stack,
  Switch,
  Table,
  Text,
  TextInput,
  Tooltip,
} from "@mantine/core";
import { HiOutlineAdjustments, HiOutlinePencil, HiOutlineTrash } from "react-icons/hi";
import { RunOptionsFields } from "@/components/ui/forms/RunOptionsFields";
import { EMPTY_RUN_OPTIONS, fromOverrides, toOverrides } from "@/components/ui/forms/runOptions";
import { deleteSchedule, saveSchedule } from "@/server/actions/schedule.actions";
import { notifyActionResult } from "@/lib/notifications";
import { ROUTES } from "@/config/constants";
import type { Schedule, ScheduleInput, SurveyQuestion } from "@/types";
import { missingAnswers } from "@/components/ui/forms/surveyAnswers";

const formatTime = (iso?: string | null) => (iso ? <LocalTime value={iso} /> : "—");

function toInput(schedule: Schedule, enabled: boolean): ScheduleInput {
  return {
    name: schedule.name,
    cron: schedule.cron,
    timezone: schedule.timezone,
    enabled,
    // Stored without defaults (no extra_vars key); the API fills them back in.
    overrides: (schedule.overrides as ScheduleInput["overrides"]) ?? null,
  };
}

const defaultTimezone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

// Stable default: a fresh [] each render would defeat memoised children.
const NONE: never[] = [];

/** A play's or a workflow's cron schedules; launch options are for a play only. */
export default function SchedulesPanel({
  namespace,
  target,
  schedules,
  lockedLaunchOptions,
  survey = NONE,
}: {
  namespace: string;
  target: { play?: string; workflow?: string };
  schedules: Schedule[];
  /** The play's locked launch options: a schedule cannot change them */
  lockedLaunchOptions?: string[];
  /** The play's survey: each scheduled run answers it the same way */
  survey?: SurveyQuestion[];
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [name, setName] = useState("");
  const [cron, setCron] = useState("0 3 * * *");
  const [timezone, setTimezone] = useState(defaultTimezone);
  const [options, setOptions] = useState(EMPTY_RUN_OPTIONS);
  const [optionsOpen, setOptionsOpen] = useState(false);
  // Name of the schedule being edited; null while adding a new one.
  const [editing, setEditing] = useState<string | null>(null);
  const missing = missingAnswers(survey, options.surveyAnswers);
  const isPlay = Boolean(target.play);
  const targetName = target.play ?? target.workflow ?? "";
  const lastRunHref = (run: string) =>
    isPlay
      ? ROUTES.entityGet(namespace, "runs", run)
      : ROUTES.workflowRun(namespace, run);

  const resetForm = () => {
    setEditing(null);
    setName("");
    setCron("0 3 * * *");
    setTimezone(defaultTimezone());
    setOptions(EMPTY_RUN_OPTIONS);
    setOptionsOpen(false);
  };

  const edit = (schedule: Schedule) => {
    setEditing(schedule.name);
    setName(schedule.name);
    setCron(schedule.cron);
    setTimezone(schedule.timezone);
    const values = fromOverrides(schedule.overrides as ScheduleInput["overrides"]);
    setOptions(values);
    setOptionsOpen(Object.keys(toOverrides(values)).length > 0);
  };

  const act = async (request: () => ReturnType<typeof saveSchedule>, title: string, message: string) => {
    setPending(true);
    try {
      const result = await request();
      if (notifyActionResult(result, { successTitle: title, successMessage: message, errorTitle: "Schedule not saved" })) {
        router.refresh();
        return true;
      }
      return false;
    } finally {
      setPending(false);
    }
  };

  const save = async () => {
    const current = editing ? schedules.find((s) => s.name === editing) : undefined;
    const overrides = toOverrides(options);
    const input: ScheduleInput = {
      name: name.trim(),
      cron: cron.trim(),
      timezone,
      enabled: current?.enabled ?? true,
      overrides:
        isPlay && Object.keys(overrides).length ? (overrides as ScheduleInput["overrides"]) : null,
    };
    const ok = await act(
      () => saveSchedule(namespace, target, input, editing ?? undefined),
      editing ? "Schedule saved" : "Schedule added",
      `${targetName} will run on "${input.cron}" (${timezone}).`
    );
    if (ok) resetForm();
  };

  return (
    <Stack gap="sm">
      {schedules.length > 0 ? (
        <Table.ScrollContainer minWidth={640}>
          <Table verticalSpacing="xs" highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Name</Table.Th>
                <Table.Th>When</Table.Th>
                <Table.Th>Next run</Table.Th>
                <Table.Th>Last run</Table.Th>
                <Table.Th>On</Table.Th>
                <Table.Th />
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {schedules.map((s) => (
                <Table.Tr key={s.name}>
                  <Table.Td>{s.name}</Table.Td>
                  <Table.Td>
                    <Text size="sm" ff="monospace">{s.cron}</Text>
                    <Text size="xs" c="dimmed">{s.timezone}</Text>
                    {Object.entries(s.overrides ?? {}).map(([key, value]) => (
                      <Code key={key} mr={4} fz="xs">
                        {key}={String(value)}
                      </Code>
                    ))}
                  </Table.Td>
                  <Table.Td>{s.enabled ? formatTime(s.next_run_at) : "Paused"}</Table.Td>
                  <Table.Td>
                    {s.last_error ? (
                      <Text size="sm" c="red">{s.last_error}</Text>
                    ) : s.last_run_name ? (
                      <Link href={lastRunHref(s.last_run_name)}>
                        <Text size="sm">{formatTime(s.last_run_at)}</Text>
                      </Link>
                    ) : (
                      "—"
                    )}
                  </Table.Td>
                  <Table.Td>
                    <Switch
                      checked={s.enabled}
                      disabled={pending}
                      aria-label={`Turn schedule ${s.name} ${s.enabled ? "off" : "on"}`}
                      onChange={(e) => {
                        const on = e.currentTarget.checked;
                        act(
                          () => saveSchedule(namespace, target, toInput(s, on), s.name),
                          on ? "Schedule on" : "Schedule paused",
                          s.name
                        );
                      }}
                    />
                  </Table.Td>
                  <Table.Td>
                    <Group gap={4} wrap="nowrap">
                    <Tooltip label="Edit schedule">
                      <ActionIcon
                        variant="subtle"
                        disabled={pending}
                        aria-label={`Edit schedule ${s.name}`}
                        onClick={() => edit(s)}
                      >
                        <HiOutlinePencil size={16} />
                      </ActionIcon>
                    </Tooltip>
                    <Tooltip label="Delete schedule">
                      <ActionIcon
                        variant="subtle"
                        color="red"
                        disabled={pending}
                        aria-label={`Delete schedule ${s.name}`}
                        onClick={() => act(() => deleteSchedule(namespace, target, s.name), "Schedule deleted", s.name)}
                      >
                        <HiOutlineTrash size={16} />
                      </ActionIcon>
                    </Tooltip>
                    </Group>
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </Table.ScrollContainer>
      ) : (
        <Text size="sm" c="dimmed">
          No schedules yet. This {isPlay ? "play" : "workflow"} only runs when started.
        </Text>
      )}

      <Group align="flex-end" gap="sm" wrap="wrap">
        <TextInput label="Name" placeholder="nightly" value={name} onChange={(e) => setName(e.currentTarget.value)} />
        <TextInput
          label="Cron"
          description="minute hour day month weekday"
          value={cron}
          onChange={(e) => setCron(e.currentTarget.value)}
          styles={{ input: { fontFamily: "monospace" } }}
        />
        <TextInput label="Timezone" value={timezone} onChange={(e) => setTimezone(e.currentTarget.value)} />
        {isPlay && (
          <Button
            variant="default"
            leftSection={<HiOutlineAdjustments size={16} />}
            onClick={() => setOptionsOpen((open) => !open)}
            aria-expanded={optionsOpen}
          >
            Launch options
          </Button>
        )}
        <Button
          onClick={save}
          loading={pending}
          disabled={!name.trim() || !cron.trim() || missing.length > 0}
          title={missing.length ? `Answer the survey in Launch options: ${missing.join(", ")}` : undefined}
        >
          {editing ? "Save schedule" : "Add schedule"}
        </Button>
        {editing && (
          <Button variant="subtle" onClick={resetForm} disabled={pending}>
            Cancel
          </Button>
        )}
      </Group>
      <Collapse expanded={isPlay && optionsOpen}>
        <Stack gap="sm" maw={640}>
          <Text size="xs" c="dimmed">
            Each run this schedule starts uses these. Empty fields keep the play&apos;s saved settings.
          </Text>
          <RunOptionsFields
            value={options}
            onChange={setOptions}
            locked={lockedLaunchOptions}
            survey={survey}
          />
        </Stack>
      </Collapse>
    </Stack>
  );
}

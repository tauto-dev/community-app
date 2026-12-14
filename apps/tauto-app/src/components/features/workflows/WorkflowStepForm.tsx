"use client";

import { useEffect, useState } from "react";
import {
  ActionIcon,
  Button,
  Collapse,
  Combobox,
  Group,
  InputBase,
  NumberInput,
  Stack,
  Text,
  TextInput,
  Tooltip,
} from "@mantine/core";
import { HiOutlineAdjustments, HiOutlineChevronDown, HiOutlineHand, HiOutlinePlay, HiOutlineTrash } from "react-icons/hi";
import { RunOptionsFields } from "@/components/ui/forms/RunOptionsFields";
import { fromOverrides, toOverrides } from "@/components/ui/forms/runOptions";
import { ROUTES } from "@/config/constants";
import type { PlayChoice } from "@/server/actions/workflow.actions";
import type { SurveyAnswers, WorkflowNode } from "@/types";
import PlayPicker from "./PlayPicker";
import StepSurveyPanel from "./StepSurveyPanel";
import { ApprovalHint } from "./WorkflowHelp";

export type { PlayChoice };

/**
 * The step key as typed. It is a draft until it's valid and free: committing each
 * keystroke would re-wire this step's links to another step whose key it briefly matches.
 */
function useDraftKey(key: string, takenKeys: string[], onRename: (key: string) => void) {
  const [draftKey, setDraftKey] = useState(key);
  useEffect(() => setDraftKey(key), [key]);
  const keyError = !/^[A-Za-z0-9_-]{1,64}$/.test(draftKey)
    ? "Letters, digits, - and _ only"
    : takenKeys.includes(draftKey)
      ? "Another step uses this key"
      : null;
  const commitKey = () => {
    if (keyError) setDraftKey(key);
    else if (draftKey !== key) onRename(draftKey);
  };
  return { draftKey, setDraftKey, keyError, commitKey };
}

/**
 * The selected step, in the inspector beside the canvas: its key, then its
 * play and launch options, or an approval's timeout.
 */
export default function WorkflowStepForm({
  namespace,
  node,
  plays,
  takenKeys,
  onPickPlay,
  onChange,
  onRename,
  onRemove,
}: {
  namespace: string;
  node: WorkflowNode;
  plays: PlayChoice[];
  /** The other steps' keys: a key is saved only if free. */
  takenKeys: string[];
  /** A play picked from a search: the editor keeps its survey and locks. */
  onPickPlay: (play: PlayChoice) => void;
  onChange: (patch: Partial<WorkflowNode>) => void;
  onRename: (key: string) => void;
  onRemove: () => void;
}) {
  const approval = node.kind === "approval";
  const [optionsOpen, setOptionsOpen] = useState(false);
  const { draftKey, setDraftKey, keyError, commitKey } = useDraftKey(node.key, takenKeys, onRename);
  const play = plays.find((p) => p.name === node.play);
  // The survey has its own panel: not counted among the launch options.
  const optionCount = Object.keys(node.overrides ?? {}).filter((k) => k !== "survey_answers").length;
  const setOverrides = (values: ReturnType<typeof fromOverrides>) => {
    const overrides = toOverrides(values);
    onChange({ overrides: Object.keys(overrides).length ? overrides : null });
  };

  return (
    <Stack gap="sm">
      <Group justify="space-between" wrap="nowrap">
        <Group gap={6} wrap="nowrap">
          {approval ? <HiOutlineHand size={16} /> : <HiOutlinePlay size={16} />}
          <Text size="sm" fw={600}>
            {approval ? "Approval step" : "Play step"}
          </Text>
        </Group>
        <Tooltip label="Remove step" withArrow>
          <ActionIcon variant="subtle" color="red" aria-label={`Remove step ${node.key}`} onClick={onRemove}>
            <HiOutlineTrash size={16} />
          </ActionIcon>
        </Tooltip>
      </Group>

      <TextInput
        label="Key"
        description="The step's name in links and runs"
        value={draftKey}
        onChange={(e) => setDraftKey(e.currentTarget.value)}
        onBlur={commitKey}
        onKeyDown={(e) => e.key === "Enter" && commitKey()}
        error={draftKey !== node.key ? keyError : null}
        maxLength={64}
        styles={{ input: { fontFamily: "monospace" } }}
      />

      {approval ? (
        <>
          <NumberInput
            label="Deny after (minutes)"
            description="Empty: waits as long as needed"
            min={1}
            max={10080}
            value={node.approval_timeout_minutes ?? ""}
            onChange={(value) => onChange({ approval_timeout_minutes: value === "" ? null : Number(value) })}
          />
          <ApprovalHint notificationsHref={ROUTES.notifications(namespace)} />
        </>
      ) : (
        <>
          <PlayPicker
            namespace={namespace}
            initial={plays}
            onPick={(picked) => {
              onPickPlay(picked);
              onChange({ play: picked.name, overrides: null });
            }}
            renderTarget={(toggle) => (
              <InputBase
                component="button"
                type="button"
                label="Play"
                pointer
                onClick={toggle}
                rightSection={<Combobox.Chevron />}
                rightSectionPointerEvents="none"
              >
                {node.play ? (
                  <Text size="sm" truncate>
                    {node.play}
                  </Text>
                ) : (
                  <Text size="sm" c="dimmed">
                    Pick a play
                  </Text>
                )}
              </InputBase>
            )}
          />
          {play?.survey?.length ? (
            <StepSurveyPanel
              survey={play.survey}
              value={(node.overrides?.survey_answers ?? {}) as SurveyAnswers}
              onChange={(answers) => setOverrides({ ...fromOverrides(node.overrides), surveyAnswers: answers })}
            />
          ) : null}
          <Button
            variant="subtle"
            color="gray"
            size="compact-sm"
            w="fit-content"
            leftSection={<HiOutlineAdjustments size={14} />}
            rightSection={
              <HiOutlineChevronDown size={14} style={{ transform: optionsOpen ? "rotate(180deg)" : undefined }} />
            }
            onClick={() => setOptionsOpen((open) => !open)}
            aria-expanded={optionsOpen}
            aria-label={`Launch options of ${node.key}`}
          >
            Launch options{optionCount ? ` (${optionCount})` : ""}
          </Button>
          <Collapse expanded={optionsOpen}>
            <Stack gap="sm">
              <Text size="xs" c="dimmed">
                For this step only: they override the play&apos;s saved settings.
              </Text>
              <RunOptionsFields
                value={fromOverrides(node.overrides)}
                onChange={setOverrides}
                locked={play?.locked_launch_options}
              />
            </Stack>
          </Collapse>
        </>
      )}
    </Stack>
  );
}

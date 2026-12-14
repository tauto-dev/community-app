"use client";

import { Divider, Group, Switch, TextInput, Textarea } from "@mantine/core";
import type { SurveyQuestion } from "@/types";
import { SurveyFields } from "./SurveyFields";
import { RunOptionsValues } from "./runOptions";

interface Props {
  value: RunOptionsValues;
  onChange: (value: RunOptionsValues) => void;
  /** Options the play locks: shown, but not editable */
  locked?: string[];
  /** The play's survey, asked first */
  survey?: SurveyQuestion[];
}

// Stable default: a fresh [] each render would defeat memoised children.
const NONE: never[] = [];

/** Launch-time overrides (survey, extra vars, limit, tags, modes), for a run or a schedule. */
export function RunOptionsFields({ value, onChange, locked = NONE, survey = NONE }: Props) {
  const set = <K extends keyof RunOptionsValues>(key: K, next: RunOptionsValues[K]) =>
    onChange({ ...value, [key]: next });
  const isLocked = (option: string) => locked.includes(option);
  const lockedNote = "Locked by the play's settings";

  return (
    <>
      {survey.length > 0 && (
        <>
          <SurveyFields
            survey={survey}
            value={value.surveyAnswers}
            onChange={(answers) => set("surveyAnswers", answers)}
          />
          <Divider label="Other options" labelPosition="left" />
        </>
      )}
      <Textarea
        label="Extra variables"
        description={
          isLocked("extra_vars")
            ? lockedNote
            : "YAML. Wins over the play's, the inventory's and the hosts' variables."
        }
        placeholder={"version: 1.4.2\nmaintenance: true"}
        autosize
        minRows={4}
        disabled={isLocked("extra_vars")}
        value={value.extraVars}
        onChange={(e) => set("extraVars", e.currentTarget.value)}
        styles={{ input: { fontFamily: "monospace" } }}
      />
      <TextInput
        label="Limit"
        description={
          isLocked("limit") ? lockedNote : "Only these hosts or groups, e.g. web-1, web or 10.0.0.5"
        }
        disabled={isLocked("limit")}
        value={value.limit}
        onChange={(e) => set("limit", e.currentTarget.value)}
      />
      <TextInput
        label="Tags"
        description={isLocked("tags") ? lockedNote : "Comma-separated, replaces the play's tags"}
        disabled={isLocked("tags")}
        value={value.tags}
        onChange={(e) => set("tags", e.currentTarget.value)}
      />
      <Group gap="xl">
        <Switch
          label="Check mode (dry run)"
          disabled={isLocked("check_mode")}
          checked={value.checkMode}
          onChange={(e) => set("checkMode", e.currentTarget.checked)}
        />
        <Switch
          label="Show diff"
          disabled={isLocked("diff_mode")}
          checked={value.diffMode}
          onChange={(e) => set("diffMode", e.currentTarget.checked)}
        />
      </Group>
    </>
  );
}

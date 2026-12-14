"use client";

import { useState } from "react";
import { Button, Group, Modal, Stack, Text } from "@mantine/core";
import type { RunOverrides, SurveyQuestion } from "@/types";
import { missingAnswers } from "@/components/ui/forms/surveyAnswers";
import { RunOptionsFields } from "@/components/ui/forms/RunOptionsFields";
import { EMPTY_RUN_OPTIONS, toOverrides } from "@/components/ui/forms/runOptions";

interface Props {
  opened: boolean;
  onClose: () => void;
  onRun: (overrides: RunOverrides) => void;
  entityName: string;
  pending: boolean;
  /** Options the play locks (RunOverrides field names) */
  locked?: string[];
  /** The play's survey: its required questions must be answered to run */
  survey?: SurveyQuestion[];
}

// Stable default: a fresh [] each render would defeat memoised children.
const NONE: never[] = [];

/**
 * Launch-time overrides for one run. Empty fields keep the play's saved value;
 * the API validates everything again (YAML mapping, safe characters, locks).
 */
export default function RunOptionsModal({
  opened,
  onClose,
  onRun,
  entityName,
  pending,
  locked,
  survey = NONE,
}: Props) {
  const [values, setValues] = useState(EMPTY_RUN_OPTIONS);
  const missing = missingAnswers(survey, values.surveyAnswers);

  return (
    <Modal opened={opened} onClose={onClose} title={`Run ${entityName} with options`} size="lg">
      <Stack gap="md">
        <Text size="sm" c="dimmed">
          These apply to this run only. Empty fields keep the play&apos;s saved settings.
        </Text>
        <RunOptionsFields value={values} onChange={setValues} locked={locked} survey={survey} />
        <Group justify="flex-end">
          <Button variant="default" onClick={onClose} disabled={pending}>
            Cancel
          </Button>
          <Button
            onClick={() => onRun(toOverrides(values))}
            loading={pending}
            disabled={missing.length > 0}
            title={missing.length ? `Answer: ${missing.join(", ")}` : undefined}
          >
            Run
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}

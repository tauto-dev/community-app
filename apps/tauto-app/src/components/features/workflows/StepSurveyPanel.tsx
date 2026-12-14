"use client";

import { Badge, Group, Paper, Stack, Text, ThemeIcon } from "@mantine/core";
import { HiOutlineCheck, HiOutlineClipboardList } from "react-icons/hi";
import { SurveyFields } from "@/components/ui/forms/SurveyFields";
import { missingAnswers } from "@/components/ui/forms/surveyAnswers";
import type { SurveyAnswers, SurveyQuestion } from "@/types";

const isBlank = (v: unknown) => v === undefined || v === null || v === "";

/**
 * A play step's survey answers, always in view: the step runs unattended, so
 * these are what every run uses. The workflow can't be saved while a required
 * one is missing (workflowChecks.problems).
 */
export default function StepSurveyPanel({
  survey,
  value,
  onChange,
}: {
  survey: SurveyQuestion[];
  value: SurveyAnswers;
  onChange: (answers: SurveyAnswers) => void;
}) {
  const missing = missingAnswers(survey, value);
  const required = survey.filter((q) => q.required && isBlank(q.default)).length;
  const complete = missing.length === 0;

  return (
    <Paper
      withBorder
      radius="md"
      p="sm"
      className={
        complete
          ? "border-line"
          : "border-amber-300 bg-amber-50/40 dark:border-amber-500/40 dark:bg-amber-500/5"
      }
    >
      <Stack gap="xs">
        <Group justify="space-between" wrap="nowrap" gap="xs">
          <Group gap={8} wrap="nowrap">
            <ThemeIcon variant="light" color="grape" size="sm" radius="xl" aria-hidden>
              <HiOutlineClipboardList size={13} />
            </ThemeIcon>
            <Text size="sm" fw={600}>
              Survey answers
            </Text>
          </Group>
          {required > 0 && (
            <Badge
              size="sm"
              variant="light"
              color={complete ? "green" : "orange"}
              leftSection={complete ? <HiOutlineCheck size={11} aria-hidden /> : undefined}
            >
              {complete ? "Complete" : `${required - missing.length} of ${required} required`}
            </Badge>
          )}
        </Group>
        <Text size="xs" c="dimmed" className="[text-wrap:pretty]">
          Nobody is asked when this step runs: every run uses these answers.
        </Text>
        <SurveyFields survey={survey} value={value} onChange={onChange} />
        {!complete && (
          <Text size="xs" c="orange.8" role="status">
            Answer {missing.join(", ")} to save the workflow.
          </Text>
        )}
      </Stack>
    </Paper>
  );
}

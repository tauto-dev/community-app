"use client";

import { useRef, useState } from "react";

import { Badge, Button, Group, Modal, Paper, Stack, Text } from "@mantine/core";
import type { SurveyAnswers, SurveyImpact, SurveyQuestion } from "@/types";
import { SurveyFields } from "@/components/ui/forms/SurveyFields";
import { filledAnswers, missingAnswers } from "@/components/ui/forms/surveyAnswers";
import { checkSurveyImpact } from "@/server/actions/play.actions";
import { surveyFieldValue } from "./surveyFieldValue";

/** What the play save sends as `launch_answers` (tenant/services/survey_impact.py). */
export interface LaunchAnswers {
  kind: SurveyImpact["kind"];
  name: string;
  step: string;
  survey_answers: SurveyAnswers;
}

const keyOf = (l: SurveyImpact) => `${l.kind}:${l.name}:${l.step}`;

/**
 * The saved launches (workflow steps, schedules) the new survey breaks, each
 * with the survey to answer. The play can't be saved until all are answered:
 * they run unattended, so nobody would be there to answer at run time.
 */
export default function SurveyImpactModal({
  launches,
  survey,
  pending,
  onCancel,
  onSave,
}: {
  launches: SurveyImpact[];
  survey: SurveyQuestion[];
  pending?: boolean;
  onCancel: () => void;
  onSave: (answers: LaunchAnswers[]) => void;
}) {
  const asked = new Set(survey.map((q) => q.variable));
  // Prefill with what each launch had, minus answers to removed questions.
  const [answers, setAnswers] = useState<Record<string, SurveyAnswers>>(() =>
    Object.fromEntries(
      launches.map((l) => [
        keyOf(l),
        Object.fromEntries(
          Object.entries((l.answers ?? {}) as SurveyAnswers).filter(([name]) => asked.has(name))
        ),
      ])
    )
  );
  const missing = launches.some((l) => missingAnswers(survey, answers[keyOf(l)] ?? {}).length > 0);
  const first = launches[0] ? (answers[keyOf(launches[0])] ?? {}) : {};

  return (
    <Modal
      opened
      onClose={onCancel}
      size="lg"
      title={`Survey changed: ${launches.length} saved ${launches.length === 1 ? "launch needs" : "launches need"} answers`}
    >
      <Stack gap="md">
        <Text size="sm" c="dimmed" className="[text-wrap:pretty]">
          These run on their own, so nobody is there to answer the survey when they start.
          Answer it for each one to save the play.
        </Text>
        {launches.map((l) => (
          <Paper key={keyOf(l)} withBorder radius="md" p="sm">
            <Stack gap="xs">
              <Group gap="xs">
                <Badge size="sm" variant="light">{l.kind}</Badge>
                <Text size="sm" fw={600}>{l.name}</Text>
                {l.kind === "workflow" && (
                  <Text size="sm" c="dimmed">step “{l.step_label || l.step}”</Text>
                )}
              </Group>
              <Text size="xs" c="dimmed">{l.problem}</Text>
              <SurveyFields
                survey={survey}
                value={answers[keyOf(l)] ?? {}}
                onChange={(next) => setAnswers((all) => ({ ...all, [keyOf(l)]: next }))}
              />
            </Stack>
          </Paper>
        ))}
        <Group justify="space-between">
          {launches.length > 1 ? (
            <Button
              variant="subtle"
              onClick={() =>
                setAnswers(Object.fromEntries(launches.map((l) => [keyOf(l), { ...first }])))
              }
            >
              Copy the first answers to all
            </Button>
          ) : (
            <span />
          )}
          <Group>
            <Button variant="default" onClick={onCancel} disabled={pending}>
              Cancel
            </Button>
            <Button
              disabled={missing}
              loading={pending}
              onClick={() =>
                onSave(
                  launches.map((l) => ({
                    kind: l.kind,
                    name: l.name,
                    step: l.step ?? "",
                    survey_answers: filledAnswers(answers[keyOf(l)] ?? {}),
                  }))
                )
              }
            >
              Save play
            </Button>
          </Group>
        </Group>
      </Stack>
    </Modal>
  );
}

/**
 * For the play's update form: when the survey changed, submitting first asks
 * which saved launches it breaks and opens the modal for their answers; the
 * form then submits with them in its `launch_answers` input.
 */
export function useSurveyImpact({
  enabled,
  namespace,
  play,
  survey,
}: {
  enabled: boolean;
  namespace: string;
  play: string;
  survey: SurveyQuestion[];
}) {
  const [initialSurvey] = useState(() => surveyFieldValue(survey));
  const formRef = useRef<HTMLFormElement>(null);
  const skipCheck = useRef(false);
  const [impact, setImpact] = useState<SurveyImpact[] | null>(null);
  const [launchAnswers, setLaunchAnswers] = useState("");
  const [checking, setChecking] = useState(false);

  const submitNow = (answers: string) => {
    // Write the hidden field now: requestSubmit reads the DOM before React re-renders.
    const field = formRef.current?.elements.namedItem("launch_answers");
    if (field instanceof HTMLInputElement) field.value = answers;
    setLaunchAnswers(answers);
    skipCheck.current = true;
    formRef.current?.requestSubmit();
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    if (!enabled || skipCheck.current) {
      skipCheck.current = false;
      return;
    }
    const draft = surveyFieldValue(survey);
    if (draft === initialSurvey) return;
    e.preventDefault();
    setChecking(true);
    const result = await checkSurveyImpact(namespace, play, draft);
    setChecking(false);
    if (result.success && result.data?.length) {
      setImpact(result.data);
      return;
    }
    // Nothing broken, or the check failed: the save checks again and says why.
    submitNow("");
  };

  const modal = impact && (
    <SurveyImpactModal
      launches={impact}
      survey={survey}
      pending={checking}
      onCancel={() => setImpact(null)}
      onSave={(answers) => {
        setImpact(null);
        submitNow(JSON.stringify(answers));
      }}
    />
  );

  return { formRef, onSubmit, launchAnswers, modal };
}

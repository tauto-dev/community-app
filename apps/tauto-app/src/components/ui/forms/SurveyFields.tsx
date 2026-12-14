"use client";

import { NumberInput, PasswordInput, Select, TextInput } from "@mantine/core";
import type { SurveyAnswers, SurveyQuestion } from "@/types";
import { isBlank } from "./surveyAnswers";

/**
 * The play's survey as launch fields. Checked again by the API: types,
 * choices, bounds and required answers.
 */
export function SurveyFields({
  survey,
  value,
  onChange,
}: {
  survey: SurveyQuestion[];
  value: SurveyAnswers;
  onChange: (value: SurveyAnswers) => void;
}) {
  const set = (variable: string, next: string | number) => onChange({ ...value, [variable]: next });

  return (
    <>
      {survey.map((q) => {
        const common = {
          label: q.label,
          description: q.description || undefined,
          required: q.required,
          placeholder: isBlank(q.default) ? undefined : String(q.default),
        };
        const answer = value[q.variable] ?? "";
        if (q.type === "number") {
          return (
            <NumberInput
              key={q.variable}
              {...common}
              min={q.min ?? undefined}
              max={q.max ?? undefined}
              value={answer}
              onChange={(next) => set(q.variable, next)}
            />
          );
        }
        if (q.type === "choice") {
          return (
            <Select
              key={q.variable}
              {...common}
              data={q.choices ?? []}
              value={answer === "" ? null : String(answer)}
              onChange={(next) => set(q.variable, next ?? "")}
              clearable={!q.required}
            />
          );
        }
        const Input = q.type === "secret" ? PasswordInput : TextInput;
        return (
          <Input
            key={q.variable}
            {...common}
            autoComplete={q.type === "secret" ? "new-password" : undefined}
            minLength={q.min ?? undefined}
            maxLength={q.max ?? undefined}
            value={String(answer)}
            onChange={(e) => set(q.variable, e.currentTarget.value)}
          />
        );
      })}
    </>
  );
}

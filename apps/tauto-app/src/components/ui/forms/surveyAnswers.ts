import type { SurveyAnswers, SurveyQuestion } from "@/types";

export const isBlank = (value: unknown) => value === undefined || value === null || value === "";

/** Labels of required questions with neither an answer nor a default. */
export function missingAnswers(survey: SurveyQuestion[], answers: SurveyAnswers): string[] {
  return survey
    .filter((q) => q.required && isBlank(answers[q.variable]) && isBlank(q.default))
    .map((q) => q.label);
}

/** Only what was answered: an empty field gets the question's default on the API side. */
export function filledAnswers(answers: SurveyAnswers): SurveyAnswers {
  return Object.fromEntries(Object.entries(answers).filter(([, v]) => !isBlank(v)));
}

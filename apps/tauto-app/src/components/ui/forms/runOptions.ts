import type { RunOverrides, SurveyAnswers } from "@/types";
import { filledAnswers } from "./surveyAnswers";

export interface RunOptionsValues {
  extraVars: string;
  limit: string;
  tags: string;
  checkMode: boolean;
  diffMode: boolean;
  surveyAnswers: SurveyAnswers;
}

export const EMPTY_RUN_OPTIONS: RunOptionsValues = {
  extraVars: "",
  limit: "",
  tags: "",
  checkMode: false,
  diffMode: false,
  surveyAnswers: {},
};

/** Only what was filled in: an empty field keeps the play's saved value. */
export function toOverrides(values: RunOptionsValues): RunOverrides {
  const overrides: RunOverrides = {};
  if (values.extraVars.trim()) overrides.extra_vars = values.extraVars;
  if (values.limit.trim()) overrides.limit = values.limit.trim();
  if (values.tags.trim()) overrides.tags = values.tags.trim();
  if (values.checkMode) overrides.check_mode = true;
  if (values.diffMode) overrides.diff_mode = true;
  const answers = filledAnswers(values.surveyAnswers);
  if (Object.keys(answers).length) overrides.survey_answers = answers;
  return overrides;
}

export function fromOverrides(overrides?: RunOverrides | null): RunOptionsValues {
  return {
    extraVars: overrides?.extra_vars ?? "",
    limit: overrides?.limit ?? "",
    tags: overrides?.tags ?? "",
    checkMode: overrides?.check_mode ?? false,
    diffMode: overrides?.diff_mode ?? false,
    surveyAnswers: (overrides?.survey_answers as SurveyAnswers | null | undefined) ?? {},
  };
}

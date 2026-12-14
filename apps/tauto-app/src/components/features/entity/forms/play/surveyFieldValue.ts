import type { SurveyQuestion } from '@/types';

/** The survey as the API's form field: JSON without empty keys, "" when there is none. */
export const surveyFieldValue = (survey: SurveyQuestion[]) =>
  survey.length
    ? JSON.stringify(
        survey.map((q) =>
          Object.fromEntries(
            Object.entries(q).filter(([, v]) => v !== null && v !== undefined && v !== '')
          )
        )
      )
    : '';

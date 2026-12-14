import type { RunOverrides } from '@/types';

/** A launch-time override a play can lock (the API's RunOverrides fields, minus
 * survey answers: the survey itself says what a launch may set). */
export type LaunchOption = Exclude<keyof RunOverrides, 'survey_answers'>;

export const LAUNCH_OPTION_LABELS: Record<LaunchOption, string> = {
  extra_vars: 'Extra variables',
  limit: 'Limit',
  tags: 'Tags',
  skip_tags: 'Skip tags',
  check_mode: 'Check mode',
  diff_mode: 'Diff mode',
  verbosity: 'Verbosity',
};

export const LAUNCH_OPTIONS = Object.keys(LAUNCH_OPTION_LABELS) as LaunchOption[];

/**
 * Community edition of `./run`: no run cost. Copied over `run.ts` in the
 * community export.
 */
import type { ReactNode } from 'react';
import type { Run } from '@/types';
import type { RunCost } from './types';

export const RunCostPanel = (_: { run: Run; runCost: RunCost | null; loading: boolean }): ReactNode => null;
export const getRunCostAction = async (_namespace: string, _runId: number): Promise<RunCost> => ({
  cost_cents: 0,
  meter: 'tauto_job_minutes',
  quantity: 0,
  status: 'not_billable',
  unit_price_cents: 0,
});
export const refreshBillingDataAction = async (_namespace: string): Promise<void> => {};

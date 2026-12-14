/**
 * Workflow server actions
 */

'use server';

import { tenantApi } from '@/lib/api/fetcher';
import type { ActionResult } from '@/types/api.types';
import type { SurveyQuestion, WorkflowInput, WorkflowRun } from '@/types';
import { TENANT_API_ENDPOINTS } from '@/config/constants';
import { getSession } from '@/lib/auth/session';

async function call<T>(request: () => Promise<T>, fallback: string): Promise<ActionResult<T>> {
  try {
    const session = await getSession();
    if (!session.isAuthenticated) return { success: false, error: 'Not authenticated' };
    return { success: true, data: await request() };
  } catch (error) {
    if (error instanceof Error && error.message.includes('NEXT_REDIRECT')) throw error;
    return { success: false, error: error instanceof Error ? error.message : fallback };
  }
}

// Workflow pages fetch without a cache (api.service.ts): the caller's
// router.refresh() is enough after a change.

/** Create a workflow, or update the one named `current`. */
export async function saveWorkflow(
  namespace: string,
  body: WorkflowInput,
  current?: string
): Promise<ActionResult<null>> {
  return call(async () => {
    const endpoint = current
      ? TENANT_API_ENDPOINTS.workflow(namespace, current)
      : TENANT_API_ENDPOINTS.workflows(namespace);
    await tenantApi.post(endpoint, body, { json: true });
    return null;
  }, 'Could not save the workflow.');
}

export async function deleteWorkflow(namespace: string, name: string): Promise<ActionResult<null>> {
  return call(async () => {
    await tenantApi.delete(TENANT_API_ENDPOINTS.workflow(namespace, name));
    return null;
  }, 'Could not delete the workflow.');
}

/** Start a run; returns its name. */
export async function launchWorkflow(namespace: string, name: string): Promise<ActionResult<string>> {
  return call(async () => {
    const response = await tenantApi.post<{ run_name: string }>(
      TENANT_API_ENDPOINTS.workflowLaunch(namespace, name),
      {},
      { json: true }
    );
    return response.res?.run_name ?? '';
  }, 'Could not start the workflow.');
}

export async function cancelWorkflowRun(namespace: string, name: string): Promise<ActionResult<null>> {
  return call(async () => {
    await tenantApi.post(TENANT_API_ENDPOINTS.workflowRunCancel(namespace, name), {}, { json: true });
    return null;
  }, 'Could not cancel the workflow run.');
}

export async function decideApproval(
  namespace: string,
  run: string,
  node: string,
  decision: 'approve' | 'deny'
): Promise<ActionResult<null>> {
  return call(async () => {
    await tenantApi.post(TENANT_API_ENDPOINTS.workflowApproval(namespace, run, node), { decision }, {
      json: true,
    });
    return null;
  }, 'Could not record the decision.');
}

/** What a workflow step needs to know about a play: the picker's line, and the launch-option rules. */
export interface PlayChoice {
  name: string;
  project?: string | null;
  inventory?: string | null;
  survey?: SurveyQuestion[];
  locked_launch_options?: string[];
}

/** Plays whose name matches *query*, by name: the step picker searches as you type (a namespace may hold hundreds). */
export async function searchPlays(namespace: string, query: string): Promise<ActionResult<PlayChoice[]>> {
  return call(async () => {
    const params = new URLSearchParams({ page_size: '30', sort_by: 'name', order: 'asc' });
    if (query.trim()) params.set('search', query.trim());
    const response = await tenantApi.get<PlayChoice[]>(
      `${TENANT_API_ENDPOINTS.entities('plays', namespace)}&${params.toString()}`
    );
    return (response.res ?? []).map((p) => ({
      name: p.name,
      project: p.project ?? null,
      inventory: p.inventory ?? null,
      survey: p.survey,
      locked_launch_options: p.locked_launch_options ?? [],
    }));
  }, 'Could not search the plays.');
}

/** One workflow's runs, newest first (the runs drawer); `limit` grows with "Show more". */
export async function listWorkflowRuns(
  namespace: string,
  workflow?: string,
  limit = 20,
  /** A status, or "active" (running or waiting). */
  status?: string
): Promise<ActionResult<{ runs: WorkflowRun[]; total: number }>> {
  return call(async () => {
    const query = `&page_size=${Math.min(limit, 100)}${status ? `&status=${encodeURIComponent(status)}` : ''}`;
    const response = await tenantApi.get<WorkflowRun[]>(`${TENANT_API_ENDPOINTS.workflowRuns(namespace, workflow)}${query}`);
    return { runs: response.res ?? [], total: Number(response.meta?.total_count ?? response.res?.length ?? 0) };
  }, 'Could not load the runs.');
}

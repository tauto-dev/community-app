import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@/test/render';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));
const listWorkflowRuns = vi.hoisted(() => vi.fn());
vi.mock('@/server/actions/workflow.actions', () => ({ listWorkflowRuns, decideApproval: vi.fn() }));
const has = vi.hoisted(() => vi.fn());
vi.mock('@/contexts/NamespacePermissionContext', () => ({ useNamespacePermissions: () => ({ has }) }));
// The lanes' graphs are React Flow: not what these tests are about.
vi.mock('./WorkflowGraph', () => ({ default: () => <div data-testid="graph" /> }));
vi.stubGlobal('EventSource', undefined);

import WorkflowRunsBoard from './WorkflowRunsBoard';

const run = (name: string, status: string) => ({
  name,
  workflow: 'release',
  status,
  graph: { nodes: [{ key: 'gate', kind: 'approval' }], edges: [] },
  nodes: [{ node_key: 'gate', status: status === 'awaiting_approval' ? 'awaiting_approval' : 'approved' }],
  waiting: status === 'awaiting_approval' ? [{ node_key: 'gate', label: 'Ops' }] : [],
  steps_done: 0,
  steps_total: 1,
  createdAt: '2026-11-27T10:00:00Z',
});

describe('workflow runs board', () => {
  it('lists runs in progress (running first) with their steps, and folds finished ones', async () => {
    has.mockReturnValue(true);
    listWorkflowRuns.mockImplementation(async (_ns: string, _wf: unknown, _limit: number, status?: string) => ({
      success: true,
      data: status === 'active'
        ? { total: 2, runs: [run('release-3', 'awaiting_approval'), run('release-2', 'running')] }
        : { total: 3, runs: [run('release-3', 'awaiting_approval'), run('release-2', 'running'), run('release-1', 'succeeded')] },
    }));
    render(<WorkflowRunsBoard namespace="ns" />);

    const progress = await screen.findByRole('region', { name: 'In progress' });
    const lanes = within(progress).getAllByLabelText(/^Workflow run /);
    expect(lanes.map((l) => l.getAttribute('aria-label'))).toEqual([
      'Workflow run release-2 of release, Running',
      'Workflow run release-3 of release, Waiting for approval',
    ]);
    expect(within(progress).getAllByTestId('graph')).toHaveLength(2);
    expect(within(progress).getByRole('button', { name: 'Approve' })).toBeInTheDocument();

    const finished = screen.getByRole('region', { name: 'Recently finished' });
    expect(within(finished).queryByTestId('graph')).toBeNull();
    expect(within(finished).getByRole('button', { name: 'Show the steps of release-1' })).toBeInTheDocument();
    expect(within(finished).getByRole('link', { name: 'release-1' })).toHaveAttribute('href', '/core/ns/workflow-runs/get/release-1');
  });

  it('says when no workflow ran yet', async () => {
    listWorkflowRuns.mockResolvedValue({ success: true, data: { total: 0, runs: [] } });
    render(<WorkflowRunsBoard namespace="ns" />);
    expect(await screen.findByText('No workflow runs yet')).toBeInTheDocument();
  });
});

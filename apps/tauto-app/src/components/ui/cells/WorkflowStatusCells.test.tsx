import { describe, expect, it, vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import { render, screen, waitFor } from '@/test/render';

const pathname = vi.hoisted(() => ({ current: '/core/ns/workflows' }));
vi.mock('next/navigation', () => ({ usePathname: () => pathname.current }));
const listWorkflowRuns = vi.hoisted(() => vi.fn());
vi.mock('@/server/actions/workflow.actions', () => ({ listWorkflowRuns, decideApproval: vi.fn() }));
// The drawer listens to the canvas's event stream; jsdom has none.
vi.stubGlobal('EventSource', undefined);

import { WorkflowRunsCell } from './WorkflowStatusCells';

describe('workflow runs cell', () => {
  it('counts the runs, says what runs and waits, and opens them in a drawer', async () => {
    listWorkflowRuns.mockResolvedValue({
      success: true,
      data: {
        total: 1,
        runs: [{ name: 'release-1', status: 'succeeded', steps_done: 2, steps_total: 2, waiting: [], createdAt: '2026-11-27T01:00:00Z' }],
      },
    });
    render(<WorkflowRunsCell value={5} entity={{ name: 'release', active_runs: 2, awaiting_approval: 1 }} />);

    expect(screen.getByText('1 running')).toBeInTheDocument();
    expect(screen.getByText('1 waiting')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Show the 5 workflow runs of release' }));

    expect(await screen.findByText('release-1')).toBeInTheDocument();
    expect(listWorkflowRuns).toHaveBeenCalledWith('ns', 'release', 20);
    // The whole entry opens the run (an intercepted modal on the Workflows page).
    expect(screen.getByRole('link', { name: /Open run release-1/ })).toHaveAttribute('href', '/core/ns/workflow-runs/get/release-1');
  });

  it('hides the drawer while a run it opened is on screen', async () => {
    listWorkflowRuns.mockResolvedValue({ success: true, data: { total: 0, runs: [] } });
    pathname.current = '/core/ns/workflows';
    const { rerender } = render(<WorkflowRunsCell value={0} entity={{ name: 'release' }} />);
    await userEvent.click(screen.getByRole('button', { name: /workflow runs of release/ }));
    expect(await screen.findByText('release · history')).toBeInTheDocument();

    pathname.current = '/core/ns/workflow-runs/get/release-1';
    rerender(<WorkflowRunsCell value={0} entity={{ name: 'release' }} />);
    await waitFor(() => expect(screen.queryByText('release · history')).toBeNull());
  });
});

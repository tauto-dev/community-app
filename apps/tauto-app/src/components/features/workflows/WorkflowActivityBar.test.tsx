import { describe, expect, it, vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import { render, screen } from '@/test/render';
import type { Workflow } from '@/types';

vi.mock('next/navigation', () => ({ usePathname: () => '/core/ns/workflows/get/release' }));
const listWorkflowRuns = vi.hoisted(() => vi.fn());
vi.mock('@/server/actions/workflow.actions', () => ({ listWorkflowRuns, decideApproval: vi.fn() }));
vi.stubGlobal('EventSource', undefined);

import WorkflowActivityBar from './WorkflowActivityBar';

const workflow = { name: 'release', total_runs: 0 } as unknown as Workflow;

describe('workflow activity bar', () => {
  it('says what runs now, links the live run and opens the history', async () => {
    listWorkflowRuns.mockResolvedValue({
      success: true,
      data: { total: 2, runs: [
        { name: 'release-2', status: 'awaiting_approval', nodes: [], createdAt: '2026-11-27T01:00:00Z' },
        { name: 'release-1', status: 'succeeded', nodes: [], createdAt: '2026-11-26T01:00:00Z' },
      ] },
    });
    render(<WorkflowActivityBar namespace="ns" workflow={workflow} />);

    expect(await screen.findByText('1 waiting for approval')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Open live run/ })).toHaveAttribute('href', '/core/ns/workflow-runs/get/release-2');
    await userEvent.click(screen.getByRole('button', { name: 'Show the 2 workflow runs of release' }));
    expect(await screen.findByText('release · history')).toBeInTheDocument();
  });

  it('says when it never ran', async () => {
    listWorkflowRuns.mockResolvedValue({ success: true, data: { total: 0, runs: [] } });
    render(<WorkflowActivityBar namespace="ns" workflow={workflow} />);
    expect(await screen.findByText('Not run yet')).toBeInTheDocument();
  });
});

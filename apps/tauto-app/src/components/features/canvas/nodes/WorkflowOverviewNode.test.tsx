import type { NodeProps } from '@xyflow/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { NamespacePermissionProvider } from '@/contexts/NamespacePermissionContext';
import { render, screen, userEvent, waitFor } from '@/test/render';
import type { TopologyWorkflow } from '@/types';
import WorkflowOverviewNode from './WorkflowOverviewNode';

// The card renders outside a flow: its link dots need a node id it does not have.
vi.mock('@xyflow/react', async (original) => ({
  ...(await original<typeof import('@xyflow/react')>()),
  Handle: () => null,
  NodeToolbar: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  useNodeConnections: () => [],
}));

const push = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ push, refresh: vi.fn() }) }));

const decideApproval = vi.fn();
const launchWorkflow = vi.fn();
vi.mock('@/server/actions/workflow.actions', () => ({
  decideApproval: (...args: unknown[]) => decideApproval(...args),
  launchWorkflow: (...args: unknown[]) => launchWorkflow(...args),
  cancelWorkflowRun: vi.fn(),
}));
vi.mock('@/lib/notifications', () => ({ notifyActionResult: () => true }));

const waiting: TopologyWorkflow = {
  id: 1,
  name: 'release',
  steps: 3,
  status: 'awaiting_approval',
  run: 'release-7',
  active_runs: 1,
  steps_done: 1,
  steps_total: 3,
  waiting: [{ node_key: 'gate', label: 'Prod sign-off' }],
  plays: ['build', 'deploy'],
};

function renderNode(permissions: Record<string, string>, onDecided = vi.fn(), over: Partial<TopologyWorkflow> = {}) {
  const props = { data: { ...waiting, ...over, namespace: 'ns', onDecided }, selected: false } as unknown as NodeProps;
  render(
    <NamespacePermissionProvider permissions={permissions}>
      <WorkflowOverviewNode {...props} />
    </NamespacePermissionProvider>,
  );
  return onDecided;
}

describe('WorkflowOverviewNode', () => {
  beforeEach(() => {
    push.mockClear();
    decideApproval.mockReset();
  });

  it('shows progress, the waiting step and a link to the run', () => {
    renderNode({});
    expect(screen.getByText('Waiting for approval')).toBeInTheDocument();
    expect(screen.getByText('1 of 3 steps done')).toBeInTheDocument();
    expect(screen.getByText('Prod sign-off')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'View run' })).toHaveAttribute('href', '/core/ns/workflow-runs/get/release-7');
  });

  it('without the Approvals write permission, says who can decide instead of offering buttons', () => {
    renderNode({ approvals: 'r' });
    expect(screen.queryByRole('button', { name: /approve/i })).toBeNull();
    expect(screen.getByText('Waiting for someone with the Approvals permission')).toBeInTheDocument();
  });

  it('with the permission, approves the step, refreshes, and does not open the workflow', async () => {
    decideApproval.mockResolvedValue({ success: true, data: null });
    const onDecided = renderNode({ approvals: 'rw' });

    await userEvent.click(screen.getByRole('button', { name: 'Approve Prod sign-off' }));

    expect(decideApproval).toHaveBeenCalledWith('ns', 'release-7', 'gate', 'approve');
    await waitFor(() => expect(onDecided).toHaveBeenCalled());
    expect(push).not.toHaveBeenCalled();
  });

  it('denies the step', async () => {
    decideApproval.mockResolvedValue({ success: true, data: null });
    renderNode({ approvals: 'rw' });
    await userEvent.click(screen.getByRole('button', { name: 'Deny Prod sign-off' }));
    expect(decideApproval).toHaveBeenCalledWith('ns', 'release-7', 'gate', 'deny');
  });

  it('opens the workflow when the card is clicked', async () => {
    renderNode({});
    await userEvent.click(screen.getByText('release'));
    expect(push).toHaveBeenCalledWith('/core/ns/workflows/get/release');
  });

  it('starts a run from its hover icons, and offers Stop only while one is in progress', async () => {
    launchWorkflow.mockResolvedValue({ success: true, data: 'release-8' });
    const onDecided = renderNode({ runs: 'rw' });
    expect(screen.getByRole('button', { name: 'Stop release-7' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Start release' }));
    expect(launchWorkflow).toHaveBeenCalledWith('ns', 'release');
    await waitFor(() => expect(onDecided).toHaveBeenCalled());
    expect(push).not.toHaveBeenCalled();
  });

  it('idle: Start only', () => {
    renderNode({ runs: 'rw' }, vi.fn(), { status: 'idle', run: null, waiting: [] });
    expect(screen.getByRole('button', { name: 'Start release' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Stop/ })).toBeNull();
  });

  it('without the Runs write permission, no start or stop', () => {
    renderNode({ runs: 'r' });
    expect(screen.queryByRole('button', { name: 'Start release' })).toBeNull();
    expect(screen.queryByRole('button', { name: /^Stop/ })).toBeNull();
  });
});

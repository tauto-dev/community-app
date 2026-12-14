import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import WorkflowRunView from './WorkflowRunView';
import type { WorkflowRun } from '@/types';

const has = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock('@/contexts/NamespacePermissionContext', () => ({ useNamespacePermissions: () => ({ has }) }));
vi.mock('@/server/actions/workflow.actions', () => ({ cancelWorkflowRun: vi.fn(), decideApproval: vi.fn() }));
vi.mock('./WorkflowGraph', () => ({ default: () => null }));

const run = {
  name: 'r1',
  workflow: 'wf',
  status: 'awaiting_approval',
  graph: { nodes: [], edges: [] },
  nodes: [{ node_key: 'ok', status: 'awaiting_approval' }],
} as unknown as WorkflowRun;

const view = () => render(<MantineProvider><WorkflowRunView namespace="ns" run={run} /></MantineProvider>);

describe('WorkflowRunView steps', () => {
  it('links each play step to its run, or says it is gone', () => {
    has.mockReturnValue(true);
    const withRuns = {
      ...run,
      status: 'running',
      graph: { nodes: [{ key: 'a', kind: 'play', play: 'deploy' }, { key: 'b', kind: 'play', play: 'smoke' }], edges: [] },
      nodes: [
        { node_key: 'a', status: 'succeeded', run_name: 'deploy-1' },
        { node_key: 'b', status: 'failed', run_name: 'smoke-1', run_exists: false },
      ],
    } as unknown as WorkflowRun;
    render(<MantineProvider><WorkflowRunView namespace="ns" run={withRuns} /></MantineProvider>);
    expect(screen.getByRole('link', { name: 'Open play run deploy-1' })).toHaveAttribute('href', '/core/ns/runs/get/deploy-1');
    expect(screen.getByText('Run deleted')).toBeInTheDocument();
  });
});

describe('WorkflowRunView approvals', () => {
  it('shows Approve and Deny with approvals:write', () => {
    has.mockReturnValue(true);
    view();
    expect(screen.getByRole('button', { name: 'Approve' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Deny' })).toBeInTheDocument();
  });

  it('shows a note instead without it', () => {
    has.mockReturnValue(false);
    view();
    expect(screen.queryByRole('button', { name: 'Approve' })).toBeNull();
    expect(screen.getByText(/Approvals permission decides/)).toBeInTheDocument();
  });
});

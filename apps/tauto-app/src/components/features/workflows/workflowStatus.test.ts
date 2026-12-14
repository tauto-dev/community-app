import { describe, expect, it } from 'vitest';
import type { WorkflowRun } from '@/types';
import { inRunOrder, stepCounts } from './workflowStatus';

const run = {
  graph: { nodes: [{ key: 'gate' }, { key: 'a' }, { key: 'b' }], edges: [] },
  steps_done: 3,
  steps_total: 3,
  nodes: [
    { node_key: 'b', status: 'skipped', started_at: '2026-11-27T10:00:09Z' },
    { node_key: 'a', status: 'succeeded', started_at: '2026-11-27T10:00:05Z' },
    { node_key: 'gate', status: 'approved', started_at: '2026-11-27T10:00:00Z' },
  ],
} as unknown as WorkflowRun;

describe('workflow run steps', () => {
  it('orders steps as they ran, skipped ones last in graph order', () => {
    expect(inRunOrder(run).map((n) => n.node_key)).toEqual(['gate', 'a', 'b']);
  });

  it('puts steps not started yet in link order, not saved order', () => {
    const waiting = {
      graph: {
        nodes: [{ key: 'tailscale' }, { key: 'approval' }, { key: 'tailscale-2' }],
        edges: [{ source: 'approval', target: 'tailscale' }, { source: 'tailscale', target: 'tailscale-2' }],
      },
      nodes: [
        { node_key: 'tailscale-2', status: 'pending' },
        { node_key: 'tailscale', status: 'pending' },
        { node_key: 'approval', status: 'awaiting_approval', started_at: '2026-11-27T10:00:00Z' },
      ],
    } as unknown as WorkflowRun;
    expect(inRunOrder(waiting).map((n) => n.node_key)).toEqual(['approval', 'tailscale', 'tailscale-2']);
    expect(inRunOrder({ ...waiting, nodes: waiting.nodes!.map((n) => ({ ...n, started_at: null })) } as unknown as WorkflowRun).map((n) => n.node_key))
      .toEqual(['approval', 'tailscale', 'tailscale-2']);
  });

  it('does not count skipped steps as done', () => {
    expect(stepCounts(run)).toEqual({ done: 2, skipped: 1, total: 3 });
  });
});

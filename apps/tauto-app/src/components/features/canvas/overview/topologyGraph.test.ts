import { describe, expect, it, vi } from 'vitest';

import type { TopologyResponse, TopologyWorkflow } from '@/types';
import type { Node } from '@xyflow/react';
import { buildFlowGraph, filterTopology, hasActiveTopologyRuns, reconcileNodes } from './topologyGraph';

const workflow = (over: Partial<TopologyWorkflow>): TopologyWorkflow => ({
  id: 1,
  name: 'release',
  steps: 2,
  status: 'idle',
  run: null,
  active_runs: 0,
  steps_done: 0,
  steps_total: 0,
  waiting: [],
  plays: ['deploy'],
  ...over,
});

// host 1 -> inventory 1 -> play 1 -> workflow 1 (step); play 2 is unrelated.
const topology = (wf: TopologyWorkflow): TopologyResponse => ({
  nodes: {
    hosts: [{ id: 1, name: 'web' }],
    inventories: [{ id: 1, name: 'prod' }],
    plays: [{ id: 1, name: 'deploy' }, { id: 2, name: 'other' }],
    runs: [],
    workflows: [wf],
  } as unknown as TopologyResponse['nodes'],
  edges: [
    { source_type: 'host', source_id: 1, target_type: 'inventory', target_id: 1, relation: 'member_of' },
    { source_type: 'inventory', source_id: 1, target_type: 'play', target_id: 1, relation: 'used_by_play' },
    { source_type: 'play', source_id: 1, target_type: 'workflow', target_id: 1, relation: 'step_of' },
  ],
  truncated: false,
});

describe('topology graph: workflows', () => {
  it('active mode keeps a running workflow and walks back to its plays, inventories and hosts', () => {
    const active = filterTopology(topology(workflow({ status: 'running', run: 'release-1' })), 'active');
    expect(active.nodes.workflows.map((w) => w.id)).toEqual([1]);
    expect(active.nodes.plays.map((p) => p.id)).toEqual([1]);
    expect(active.nodes.inventories.map((i) => i.id)).toEqual([1]);
    expect(active.nodes.hosts.map((h) => h.id)).toEqual([1]);
    expect(active.edges.map((e) => e.relation)).toEqual(['member_of', 'used_by_play', 'step_of']);
  });

  it('active mode drops an idle workflow, and an idle workspace is not active', () => {
    const idle = topology(workflow({}));
    expect(filterTopology(idle, 'active').nodes.workflows).toEqual([]);
    expect(filterTopology(idle, 'active').edges).toEqual([]);
    expect(hasActiveTopologyRuns(idle)).toBe(false);
    expect(hasActiveTopologyRuns(topology(workflow({ status: 'awaiting_approval' })))).toBe(true);
  });

  it('builds a workflow node and a step_of edge, animated in the brand colour only while it runs', () => {
    const onChanged = vi.fn();
    const idle = buildFlowGraph(topology(workflow({})), 'ns', onChanged);
    const node = idle.nodes.find((n) => n.id === 'workflow-1');
    expect(node?.type).toBe('workflow');
    expect(node?.data).toMatchObject({ name: 'release', namespace: 'ns', onDecided: onChanged });

    const idleEdge = idle.edges.find((e) => e.target === 'workflow-1');
    expect(idleEdge).toMatchObject({ source: 'play-1', sourceHandle: 'out', targetHandle: 'in', animated: false });
    // What the workflow is made of: dashed and still while it is idle.
    expect(idleEdge?.style).toEqual({ strokeDasharray: '4 4' });

    const running = buildFlowGraph(topology(workflow({ status: 'running' })), 'ns', onChanged);
    const runningEdge = running.edges.find((e) => e.target === 'workflow-1');
    expect(runningEdge?.animated).toBe(true);
    expect(runningEdge?.style).toHaveProperty('stroke');
  });

  it('puts a play run a workflow started between its play and the workflow, with no doubled line', () => {
    const base = topology(workflow({ status: 'running', run: 'release-1' }));
    const withRun: TopologyResponse = {
      ...base,
      nodes: {
        ...base.nodes,
        runs: [{ id: 7, name: 'job-deploy-1', status: 'running', runnedBy: 'workflow:release-1', workflow: 'release' }],
      } as unknown as TopologyResponse['nodes'],
      edges: [...base.edges, { source_type: 'play', source_id: 1, target_type: 'run', target_id: 7, relation: 'executed_as' }],
    };
    const graph = buildFlowGraph(withRun, 'ns', vi.fn());
    expect(graph.edges.find((e) => e.source === 'run-7')).toMatchObject({ target: 'workflow-1', animated: true });
    expect(graph.edges.some((e) => e.source === 'play-1' && e.target === 'run-7')).toBe(true);
    // The play reaches the workflow through its run: no second, direct line.
    expect(graph.edges.some((e) => e.source === 'play-1' && e.target === 'workflow-1')).toBe(false);
    const x = (id: string) => graph.nodes.find((n) => n.id === id)!.position.x;
    expect(x('play-1')).toBeLessThan(x('run-7'));
    expect(x('run-7')).toBeLessThan(x('workflow-1'));
  });
});

describe('topology graph: live updates', () => {
  const card = (id: string, x: number, y: number, data: Record<string, unknown> = {}): Node => ({
    id,
    type: 'play',
    position: { x, y },
    data,
  });

  it('moves a card the user did not drag to its new layout position', () => {
    const [moved] = reconcileNodes([card('workflow-1', 760, 0)], [card('workflow-1', 1140, 0)]);
    expect(moved?.position).toEqual({ x: 1140, y: 0 });
  });

  it('keeps a dragged card where it was dropped, and pushes a new card clear of it', () => {
    const next = reconcileNodes(
      [card('play-1', 500, 500)],
      [card('play-1', 0, 0), card('run-1', 500, 500)],
      new Set(['play-1']),
    );
    expect(next[0]?.position).toEqual({ x: 500, y: 500 });
    expect(next[1]?.position.y).toBeGreaterThan(500);
  });

  it('returns the same card object when nothing changed (no re-render)', () => {
    const before = card('play-1', 0, 0, { name: 'deploy' });
    expect(reconcileNodes([before], [card('play-1', 0, 0, { name: 'deploy' })])[0]).toBe(before);
  });
});

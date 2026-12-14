import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { render, screen } from '@/test/render';
import type { Workflow, WorkflowRun } from '@/types';

const mocks = vi.hoisted(() => ({
  saveWorkflow: vi.fn(),
  launchWorkflow: vi.fn(),
  deleteWorkflow: vi.fn(),
  cancelWorkflowRun: vi.fn(),
  decideApproval: vi.fn(),
  push: vi.fn(),
  refresh: vi.fn(),
}));

vi.mock('@/server/actions/workflow.actions', () => ({
  saveWorkflow: mocks.saveWorkflow,
  launchWorkflow: mocks.launchWorkflow,
  deleteWorkflow: mocks.deleteWorkflow,
  cancelWorkflowRun: mocks.cancelWorkflowRun,
  decideApproval: mocks.decideApproval,
}));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: mocks.push, refresh: mocks.refresh }) }));
vi.mock('@/lib/notifications', () => ({ notifyActionResult: (r: { success: boolean }) => r.success }));
vi.mock('@/contexts/NamespacePermissionContext', () => ({ useNamespacePermissions: () => ({ has: () => true }) }));
// React Flow needs real layout; these tests only check the forms around it.
const graph = vi.hoisted(() => ({ editing: null as null | Record<string, (...a: never[]) => void> }));
vi.mock('./WorkflowGraph', async (original) => ({
  ...(await original<typeof import('./WorkflowGraph')>()),
  default: (props: { editing?: Record<string, (...a: never[]) => void> }) => {
    graph.editing = props.editing ?? null;
    return <div data-testid="graph" />;
  },
}));

import WorkflowEditor from './WorkflowEditor';

const call = (name: string, ...args: unknown[]) =>
  act(() => (graph.editing![name] as (...a: unknown[]) => void)(...args));
import WorkflowRunView from './WorkflowRunView';

beforeEach(() => {
  Object.values(mocks).forEach((m) => m.mockReset());
  mocks.saveWorkflow.mockResolvedValue({ success: true, data: null });
  mocks.decideApproval.mockResolvedValue({ success: true, data: null });
});

describe('WorkflowEditor', () => {
  it('sends the steps and links it was given', async () => {
    const workflow = {
      name: 'release',
      description: '',
      graph: {
        nodes: [
          { key: 'build', kind: 'play', play: 'deploy', label: '', overrides: null },
          { key: 'gate', kind: 'approval', label: 'Ops', approval_timeout_minutes: 30 },
        ],
        edges: [{ source: 'build', target: 'gate', condition: 'success' }],
      },
    } as unknown as Workflow;
    render(<WorkflowEditor namespace="ns" workflow={workflow} plays={[{ name: 'deploy' }]} />);

    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    const [namespace, body, current] = mocks.saveWorkflow.mock.calls[0]!;
    expect([namespace, current]).toEqual(['ns', 'release']);
    expect(body.graph.nodes).toEqual([
      expect.objectContaining({ key: 'build', kind: 'play', play: 'deploy', approval_timeout_minutes: null }),
      expect.objectContaining({ key: 'gate', kind: 'approval', play: null, approval_timeout_minutes: 30 }),
    ]);
    expect(body.graph.edges).toEqual([{ source: 'build', target: 'gate', condition: 'success' }]);
  });

  it('removing a step removes its links', async () => {
    const workflow = {
      name: 'w',
      description: '',
      graph: {
        nodes: [
          { key: 'a', kind: 'approval' },
          { key: 'b', kind: 'approval' },
        ],
        edges: [{ source: 'a', target: 'b', condition: 'always' }],
      },
    } as unknown as Workflow;
    render(<WorkflowEditor namespace="ns" workflow={workflow} plays={[]} />);

    await userEvent.click(screen.getByRole('button', { name: 'a' }));
    await userEvent.click(screen.getByRole('button', { name: 'Remove step a' }));
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    const body = mocks.saveWorkflow.mock.calls[0]![1];
    expect(body.graph.nodes.map((n: { key: string }) => n.key)).toEqual(['b']);
    expect(body.graph.edges).toEqual([]);
  });
});

describe('WorkflowEditor canvas', () => {
  const two = {
    name: 'w',
    description: '',
    graph: {
      nodes: [
        { key: 'a', kind: 'approval' },
        { key: 'b', kind: 'approval' },
      ],
      edges: [],
    },
  } as unknown as Workflow;

  it('lays out an old workflow, then saves where steps were dragged and what was linked', async () => {
    render(<WorkflowEditor namespace="ns" workflow={two} plays={[]} />);

    await call('onMove', 'a', 300, 40);
    await call('onConnect', 'a', 'b');
    await call('onConnect', 'a', 'b'); // a second identical link is ignored
    await call('onConnect', 'b', 'b'); // so is a self-link
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    const body = mocks.saveWorkflow.mock.calls[0]![1];
    const [a, b] = body.graph.nodes;
    expect([a.x, a.y]).toEqual([300, 40]);
    expect([b.x, b.y]).not.toEqual([0, 0]); // laid out, not left on top of a
    expect(body.graph.edges).toEqual([{ source: 'a', target: 'b', condition: 'success' }]);
  });

  it('selecting a step on the canvas opens its form, and deleting it there drops its links', async () => {
    const linked = { ...two, graph: { ...two.graph, edges: [{ source: 'a', target: 'b', condition: 'always' }] } };
    render(<WorkflowEditor namespace="ns" workflow={linked as unknown as Workflow} plays={[]} />);

    expect(screen.queryByLabelText('Key')).toBeNull();
    await call('onSelect', { node: 'b' });
    expect(screen.getByLabelText('Key')).toHaveValue('b');
    await call('onRemoveNodes', ['a']);
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    const body = mocks.saveWorkflow.mock.calls[0]![1];
    expect(body.graph.nodes.map((n: { key: string }) => n.key)).toEqual(['b']);
    expect(body.graph.edges).toEqual([]);
  });
});

describe('WorkflowEditor links and checks', () => {
  const ab = {
    name: 'w',
    description: '',
    graph: {
      nodes: [
        { key: 'a', kind: 'approval' },
        { key: 'b', kind: 'approval' },
      ],
      edges: [],
    },
  } as unknown as Workflow;

  it('the Link button never adds the same link twice, nor a loop', async () => {
    render(<WorkflowEditor namespace="ns" workflow={ab} plays={[]} />);
    const link = screen.getByRole('button', { name: 'Link' });

    await userEvent.click(link);
    expect(link).toBeDisabled(); // a -> b exists, b -> a would loop
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(mocks.saveWorkflow.mock.calls[0]![1].graph.edges).toEqual([
      { source: 'a', target: 'b', condition: 'success' },
    ]);
  });

  it('a link selected on the canvas can change its condition or be removed', async () => {
    const linked = { ...ab, graph: { ...ab.graph, edges: [{ source: 'a', target: 'b', condition: 'success' }] } };
    render(<WorkflowEditor namespace="ns" workflow={linked as unknown as Workflow} plays={[]} />);

    await call('onSelect', { edge: 'a->b' });
    expect(screen.getByText('a → b')).toBeInTheDocument();
    await userEvent.click(screen.getAllByText('On failure')[0]!);
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(mocks.saveWorkflow.mock.calls[0]![1].graph.edges[0].condition).toBe('failure');

    await userEvent.click(screen.getByRole('button', { name: 'Remove link' }));
    expect(screen.queryByText('a → b')).toBeNull();
  });

  it("a step's key is saved on blur, only when free: typing another step's key re-wires nothing", async () => {
    const linked = { ...ab, graph: { ...ab.graph, edges: [{ source: 'a', target: 'b', condition: 'success' }] } };
    render(<WorkflowEditor namespace="ns" workflow={linked as unknown as Workflow} plays={[]} />);
    await call('onSelect', { node: 'a' });
    const key = screen.getByLabelText('Key');

    await userEvent.clear(key);
    await userEvent.type(key, 'b');
    expect(screen.getByText('Another step uses this key')).toBeInTheDocument();
    await userEvent.tab(); // blur: refused, back to "a"
    expect(key).toHaveValue('a');

    await userEvent.clear(key);
    await userEvent.type(key, 'build{Enter}');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    const body = mocks.saveWorkflow.mock.calls[0]![1];
    expect(body.graph.nodes.map((n: { key: string }) => n.key)).toEqual(['build', 'b']);
    expect(body.graph.edges).toEqual([{ source: 'build', target: 'b', condition: 'success' }]);
  });

  it('lists what the API would refuse, and a click selects that step', async () => {
    const noPlay = { ...ab, graph: { nodes: [{ key: 'deploy', kind: 'play', play: null }], edges: [] } };
    render(<WorkflowEditor namespace="ns" workflow={noPlay as unknown as Workflow} plays={[{ name: 'x' }]} />);

    expect(screen.getByText('1 thing to fix before saving')).toBeInTheDocument();
    await userEvent.click(screen.getByText('Step deploy needs a play'));
    expect(screen.getByLabelText('Key')).toHaveValue('deploy');
  });
});

describe('WorkflowRunView', () => {
  it('offers approve and deny on a waiting step', async () => {
    const run = {
      name: 'release-1',
      workflow: 'release',
      status: 'awaiting_approval',
      launchedBy: 'bob',
      graph: { nodes: [{ key: 'gate', kind: 'approval', label: 'Ops' }], edges: [] },
      nodes: [{ node_key: 'gate', status: 'awaiting_approval' }],
    } as unknown as WorkflowRun;
    render(<WorkflowRunView namespace="ns" run={run} />);

    expect(screen.getByText('gate')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Approve' }));
    expect(mocks.decideApproval).toHaveBeenCalledWith('ns', 'release-1', 'gate', 'approve');
    expect(mocks.refresh).toHaveBeenCalled();
  });

  it('refreshes on each stream event, and opens no stream for an ended run', () => {
    class FakeEventSource {
      static CLOSED = 2;
      static last: FakeEventSource | null = null;
      readyState = 1;
      listeners: Record<string, (() => void)[]> = {};
      constructor(public url: string) {
        FakeEventSource.last = this;
      }
      addEventListener(type: string, listener: () => void) {
        (this.listeners[type] ??= []).push(listener);
      }
      emit(type: string) {
        for (const listener of this.listeners[type] ?? []) listener();
      }
      close() {}
    }
    vi.stubGlobal('EventSource', FakeEventSource);
    const run = {
      name: 'release-1',
      workflow: 'release',
      status: 'running',
      graph: { nodes: [], edges: [] },
      nodes: [],
    } as unknown as WorkflowRun;
    const { unmount } = render(<WorkflowRunView namespace="ns" run={run} />);
    const events = FakeEventSource.last!;
    expect(events.url).toBe('/api/v1/workflow-runs/release-1/events?namespace=ns');
    events.emit('run_changed');
    expect(mocks.refresh).toHaveBeenCalledTimes(1);
    unmount();

    FakeEventSource.last = null;
    render(<WorkflowRunView namespace="ns" run={{ ...run, status: 'succeeded' }} />);
    expect(FakeEventSource.last).toBeNull();
    vi.unstubAllGlobals();
  });
});

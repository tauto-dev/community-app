import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { act, fireEvent } from '@testing-library/react';
import { render, screen } from '@/test/render';

const searchPlays = vi.hoisted(() => vi.fn());
vi.mock('@/server/actions/workflow.actions', () => ({
  saveWorkflow: vi.fn(),
  launchWorkflow: vi.fn(),
  deleteWorkflow: vi.fn(),
  searchPlays,
}));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }));
vi.mock('@/contexts/ThemeContext', () => ({ useTheme: () => ({ isDark: false }) }));
// React Flow measures nodes; jsdom has no ResizeObserver.
globalThis.ResizeObserver ??= class { observe() {} unobserve() {} disconnect() {} } as never;

import WorkflowEditor from './WorkflowEditor';

// The real canvas (other editor tests mock it): selection must not loop with it.
describe('WorkflowEditor with the real canvas', () => {
  it('adds steps one after another, and a click on the canvas selects a step', async () => {
    const { container } = render(<WorkflowEditor namespace="ns" plays={[{ name: 'deploy' }]} />);

    expect(screen.getByText('No steps yet')).toBeInTheDocument();
    // + Play opens a search dropdown; the step is keyed by the play picked.
    await userEvent.click(screen.getByRole('button', { name: 'Play' }));
    // (jsdom keeps the dropdown mid-transition, so options are found by text, not role.)
    await userEvent.click(await screen.findByText('deploy', { selector: '[data-combobox-option] *, [data-combobox-option]' }));
    await userEvent.click(screen.getByRole('button', { name: 'Approval' }));
    // The overview's node card, with the start badge on steps nothing links into.
    expect(container.querySelectorAll('.react-flow__node')).toHaveLength(2);
    expect(screen.getAllByText('Starts first')).toHaveLength(2);
    expect(screen.getByLabelText('Key')).toHaveValue('approval');

    // A click selects (d3-drag reads event.view on mousedown, which jsdom events lack).
    act(() => {
      fireEvent.click(container.querySelector('.react-flow__node[data-id="deploy"]')!);
    });
    expect(screen.getByLabelText('Key')).toHaveValue('deploy');
  });

  it('names only the line colours in use, with no text on the lines', () => {
    const workflow = {
      name: 'w',
      description: '',
      graph: {
        nodes: [
          { key: 'a', kind: 'approval', x: 0, y: 0 },
          { key: 'b', kind: 'approval', x: 320, y: 0 },
        ],
        edges: [{ source: 'a', target: 'b', condition: 'failure' }],
      },
    };
    render(<WorkflowEditor namespace="ns" workflow={workflow as never} plays={[]} />);

    expect(screen.getByText('on failure')).toBeInTheDocument();
    expect(screen.queryByText('on success')).toBeNull();
    expect(screen.queryByText('always')).toBeNull();
  });

  it('searches the plays on the server as you type: hundreds need not be loaded', async () => {
    searchPlays.mockResolvedValue({ success: true, data: [{ name: 'patch-db-17', project: 'infra' }] });
    render(<WorkflowEditor namespace="ns" plays={[{ name: 'deploy' }]} />);

    await userEvent.click(screen.getByRole('button', { name: 'Play' }));
    await userEvent.type(screen.getByLabelText('Search plays'), 'patch');
    const option = await screen.findByText('patch-db-17', undefined, { timeout: 2000 });
    expect(searchPlays).toHaveBeenCalledWith('ns', 'patch');
    expect(screen.getByText('infra')).toBeInTheDocument();
    await userEvent.click(option);

    expect(screen.getByLabelText('Key')).toHaveValue('patch-db-17');
  });
});

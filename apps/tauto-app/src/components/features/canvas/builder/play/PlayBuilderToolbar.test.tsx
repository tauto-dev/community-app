import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@/test/render';

import { PlayBuilderToolbar } from './PlayBuilderToolbar';

describe('PlayBuilderToolbar: the graph is buildable without dragging', () => {
  it('offers "add" for a missing node and "connect" for a present but unconnected one', async () => {
    const onAddNode = vi.fn();
    render(
      <PlayBuilderToolbar
        presentNodes={new Set(['project', 'inventory'] as const)}
        connectedNodes={new Set(['project'])}
        onAddNode={onAddNode}
      />,
    );

    expect(screen.queryByRole('button', { name: /project/i })).toBeNull(); // present and connected
    await userEvent.click(screen.getByRole('button', { name: 'Connect inventory to the play' }));
    await userEvent.click(screen.getByRole('button', { name: 'Add environment' }));

    expect(onAddNode.mock.calls).toEqual([['inventory'], ['environment']]);
  });

  it('offers the settings that only had a form view before', async () => {
    const onAddNode = vi.fn();
    render(<PlayBuilderToolbar presentNodes={new Set()} connectedNodes={new Set()} onAddNode={onAddNode} />);

    await userEvent.click(screen.getByRole('button', { name: 'Add infrastructure' }));
    await userEvent.click(screen.getByRole('button', { name: 'Add locked at launch' }));
    await userEvent.click(screen.getByRole('button', { name: 'Add survey' }));

    expect(onAddNode.mock.calls).toEqual([['infrastructure'], ['launch-locks'], ['survey']]);
  });
});

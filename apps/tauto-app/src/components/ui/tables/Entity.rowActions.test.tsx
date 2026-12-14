import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@/test/render';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }));
vi.mock('@/server/actions/run.actions', () => ({
  joinNamespace: vi.fn(),
  rerunRun: vi.fn(),
  runEntity: vi.fn(),
}));

import { MultipleEntitiesTableRows } from './Entity';

const Cell = ({ value }: { value: unknown }) => <span>{String(value)}</span>;

function renderRow() {
  return render(
    <table>
      <MultipleEntitiesTableRows
        entity={{ id: 1, name: 'web' }}
        keys={['name']}
        cellsComponents={{ default: Cell }}
        actions={[{ type: 'edit', namespace: 'teamone', entityGroup: 'hosts', entityName: 'web' }]}
        selectable
      />
    </table>,
  );
}

describe('row actions', () => {
  it('appear when the keyboard focus enters the row, not only on hover', async () => {
    renderRow();
    expect(screen.queryByRole('link', { name: 'Edit' })).toBeNull();

    fireEvent.focus(screen.getByRole('checkbox', { name: 'Select row' }));

    expect(await screen.findByRole('link', { name: 'Edit' })).toBeInTheDocument();
  });

  it('render a link action as a link, with no button nested inside', async () => {
    renderRow();
    fireEvent.mouseEnter(screen.getByRole('row'));

    const link = await screen.findByRole('link', { name: 'Edit' });
    expect(within(link).queryByRole('button')).toBeNull();
  });
});

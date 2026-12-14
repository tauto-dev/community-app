import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@/test/render';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }));
vi.mock('@/server/actions/run.actions', () => ({ joinNamespace: vi.fn(), rerunRun: vi.fn(), runEntity: vi.fn() }));

import { MultipleEntitiesTableRows } from './Entity';

const Cell = ({ value }: { value: unknown }) => <span>{String(value)}</span>;

const row = (props: { selectDisabledReason?: string; disableActions?: boolean }) => (
  <MultipleEntitiesTableRows
    entity={{ id: props.disableActions ? 2 : 1, name: 'job-1', workflow: 'release', disableActions: props.disableActions }}
    keys={['name', 'workflow']}
    cellsComponents={{ default: Cell }}
    selectable
    selectDisabledReason={props.selectDisabledReason}
  />
);

// Regression: a row that couldn't be selected lost its checkbox cell, so its
// values slid one column left (the run name under the checkbox, the workflow under Name).
describe('a selectable table row that cannot be selected', () => {
  it('keeps its checkbox cell, disabled, so its values stay under their headers', () => {
    const { container } = render(
      <table>
        {row({})}
        {row({ selectDisabledReason: 'Still running' })}
        {row({ disableActions: true })}
      </table>,
    );

    const counts = [...container.querySelectorAll('tr')].map((tr) => tr.querySelectorAll('td').length);
    expect(new Set(counts).size).toBe(1);
    expect(screen.getAllByRole('checkbox', { name: 'Select row (unavailable)' })).toHaveLength(2);
    expect(screen.getByRole('checkbox', { name: 'Select row' })).toBeEnabled();
  });
});

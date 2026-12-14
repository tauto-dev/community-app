import { fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { DetailTable } from '../src/components/table/DetailTable';
import { TableCell, TableHead, TableHeadCell, TableRow } from '../src/components/table/TableCells';
import { TableLayout } from '../src/components/table/TableLayout';
import { wrap } from './render';

function UsersTable({ label, framed }: { label?: string; framed?: boolean }) {
  return (
    <TableLayout label={label} framed={framed}>
      <TableHead>
        <TableHeadCell>User</TableHeadCell>
        <TableHeadCell align="right">Namespaces</TableHeadCell>
      </TableHead>
      <tbody>
        <TableRow index={2}>
          <TableCell>ops@example.com</TableCell>
          <TableCell align="right" className="num" colSpan={1}>
            2
          </TableCell>
        </TableRow>
      </tbody>
    </TableLayout>
  );
}

describe('TableLayout', () => {
  it('with a label, the scroll area is a named, focusable region', () => {
    wrap(<UsersTable label="Users" />);

    const region = screen.getByRole('region', { name: 'Users' });
    expect(region).toHaveAttribute('tabindex', '0');
    expect(within(region).getByRole('table')).toBeInTheDocument();
  });

  it('without a label, no region (and none when unframed either)', () => {
    const { rerender } = wrap(<UsersTable />);
    expect(screen.queryByRole('region')).toBeNull();

    rerender(<UsersTable framed={false} label="Cohorts" />);
    expect(screen.getByRole('region', { name: 'Cohorts' })).toBeInTheDocument();
  });
});

describe('table cells', () => {
  it('align header and body cells and pass native props through', () => {
    wrap(<UsersTable />);

    expect(screen.getByRole('columnheader', { name: 'Namespaces' })).toHaveStyle({ textAlign: 'right' });
    expect(screen.getByRole('columnheader', { name: 'User' })).toHaveAttribute('scope', 'col');
    const count = screen.getByRole('cell', { name: '2' });
    expect(count).toHaveStyle({ textAlign: 'right' });
    expect(count).toHaveClass('num');
    // The entrance stagger follows the row index.
    expect(screen.getByRole('row', { name: /ops@example.com/ })).toHaveStyle({ animationDelay: '76ms' });
  });

  it('rows forward handlers (the app tracks hover for row actions)', () => {
    const onMouseEnter = vi.fn();
    wrap(
      <table>
        <tbody>
          <TableRow onMouseEnter={onMouseEnter}>
            <TableCell>x</TableCell>
          </TableRow>
        </tbody>
      </table>,
    );

    fireEvent.mouseEnter(screen.getByRole('row'));
    expect(onMouseEnter).toHaveBeenCalledOnce();
  });
});

describe('DetailTable', () => {
  it('lists label/value rows with an optional label extra', () => {
    wrap(
      <DetailTable
        columns={['Account', 'Value']}
        items={[
          { label: 'Name', value: 'ops' },
          { label: 'Roles', value: 'admin', labelExtra: <span>Child</span> },
        ]}
      />,
    );

    expect(screen.getByRole('columnheader', { name: 'Value' })).toHaveStyle({ textAlign: 'left' });
    expect(screen.getByRole('row', { name: /Name ops/ })).toBeInTheDocument();
    expect(screen.getByRole('row', { name: /Roles Child admin/ })).toBeInTheDocument();
  });
});

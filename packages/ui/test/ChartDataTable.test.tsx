import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ChartDataTable } from '../src/components/charts/ChartDataTable';
import { wrap } from './render';

describe('ChartDataTable', () => {
  it('renders caption, column headers and cell values, visually hidden', () => {
    wrap(<ChartDataTable caption="Runs per day" columns={['Day', 'Runs']} rows={[['Mon', 3], ['Tue', '5']]} />);
    const table = screen.getByRole('table', { name: 'Runs per day' });
    expect(table).toHaveClass('sr-only');
    const heads = within(table).getAllByRole('columnheader');
    expect(heads.map((h) => h.textContent)).toEqual(['Day', 'Runs']);
    expect(heads[0]).toHaveAttribute('scope', 'col');
    expect(within(table).getAllByRole('row')).toHaveLength(3);
    expect(within(table).getByRole('cell', { name: '3' })).toBeInTheDocument();
    expect(within(table).getByRole('cell', { name: 'Tue' })).toBeInTheDocument();
  });

  it('caps at 100 rows and says so in the caption', () => {
    const rows = Array.from({ length: 150 }, (_, i) => [`r${i}`]);
    wrap(<ChartDataTable caption="Big" columns={['Name']} rows={rows} />);
    expect(screen.getByRole('table', { name: 'Big (first 100 of 150)' })).toBeInTheDocument();
    expect(screen.getAllByRole('row')).toHaveLength(101);
  });
});

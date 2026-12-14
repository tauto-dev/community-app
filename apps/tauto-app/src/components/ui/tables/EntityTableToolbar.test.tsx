import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@/test/render';
import { EntityTableToolbar } from './EntityTableToolbar';

function renderToolbar() {
  return render(
    <EntityTableToolbar
      searchTerm=""
      onSearchChange={vi.fn()}
      filters={[
        { key: 'status', label: 'Status', options: [{ label: 'Failed', value: 'failed' }] },
        { key: 'runner', label: 'Runner', options: [{ label: 'eu', value: 'eu' }] },
      ]}
      searchParams={new URLSearchParams('runner=eu')}
      onFilterChange={vi.fn()}
      sortBy="name"
      sortOrder="asc"
      onSortChange={vi.fn()}
      onToggleSortOrder={vi.fn()}
      someSelected={false}
      selectedCount={0}
      isBulkDeleting={false}
      onBulkDelete={vi.fn()}
    />,
  );
}

describe('EntityTableToolbar', () => {
  it('names every control for assistive tech, whatever value is selected', () => {
    renderToolbar();

    const select = (name: string) => screen.getByRole('combobox', { name });

    expect(screen.getByRole('textbox', { name: 'Search' })).toBeInTheDocument();
    // "All" is selected here, so the placeholder alone would leave it unnamed.
    expect(select('Filter by status')).toHaveValue('All');
    expect(select('Filter by runner')).toHaveValue('eu');
    expect(select('Sort by')).toHaveValue('Name');
  });
});

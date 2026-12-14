import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { RunnedByCell } from './RunCells';

vi.mock('next/navigation', () => ({ usePathname: () => '/core/ns/runs' }));

const wrap = (value: string) =>
  render(<MantineProvider><RunnedByCell value={value} /></MantineProvider>);

describe('RunnedByCell', () => {
  it('links a workflow-started run to its workflow run', () => {
    wrap('workflow:release-1');
    expect(screen.getByRole('link')).toHaveAttribute('href', '/core/ns/workflow-runs/get/release-1');
    expect(screen.getByText('via release-1')).toBeInTheDocument();
  });

  it('shows anyone else as plain text', () => {
    wrap('alice');
    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.getByText('alice')).toBeInTheDocument();
  });
});

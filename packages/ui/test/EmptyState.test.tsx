import { MantineProvider } from '@mantine/core';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { EmptyState } from '../src/components/EmptyState';

const wrap = (ui: React.ReactNode) => render(<MantineProvider>{ui}</MantineProvider>);

describe('EmptyState', () => {
  it('renders title, description and an action', () => {
    const onClick = vi.fn();
    wrap(<EmptyState title="Nothing here" description="Try again later" action={{ label: 'Retry', onClick }} />);

    expect(screen.getByText('Nothing here')).toBeInTheDocument();
    expect(screen.getByText('Try again later')).toBeInTheDocument();
    screen.getByRole('button', { name: 'Retry' }).click();
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('shows a default icon, hidden from assistive tech, and none for null', () => {
    const { container, rerender } = wrap(<EmptyState title="Empty" />);
    expect(container.querySelector('[aria-hidden="true"] svg')).not.toBeNull();

    rerender(<MantineProvider><EmptyState title="Empty" icon={null} /></MantineProvider>);
    expect(container.querySelector('[aria-hidden="true"]')).toBeNull();
  });
});

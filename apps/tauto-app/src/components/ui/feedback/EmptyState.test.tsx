import { describe, expect, it, vi } from 'vitest';

import { render, screen, userEvent } from '@/test/render';

import { EmptyState } from './EmptyState';

describe('EmptyState', () => {
  it('renders the title', () => {
    render(<EmptyState title="No playbooks yet" />);
    expect(screen.getByText('No playbooks yet')).toBeInTheDocument();
  });

  it('renders the description only when given one', () => {
    const { rerender } = render(<EmptyState title="No hosts" />);
    expect(screen.queryByText('Add one to get started')).not.toBeInTheDocument();

    rerender(<EmptyState title="No hosts" description="Add one to get started" />);
    expect(screen.getByText('Add one to get started')).toBeInTheDocument();
  });

  it('renders no button when no action is given', () => {
    render(<EmptyState title="No hosts" />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('calls the action handler on click', async () => {
    const onClick = vi.fn();
    render(<EmptyState title="No hosts" action={{ label: 'Add host', onClick }} />);

    await userEvent.click(screen.getByRole('button', { name: 'Add host' }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('hides the decorative icon from assistive tech', () => {
    const { container } = render(<EmptyState title="No hosts" />);
    // The icon carries no information the title does not already give, so it
    // must not be announced.
    expect(container.querySelector('[aria-hidden="true"]')).not.toBeNull();
  });
});

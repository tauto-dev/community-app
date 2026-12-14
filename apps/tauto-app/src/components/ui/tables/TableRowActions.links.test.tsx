import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, userEvent, waitFor } from '@/test/render';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }));
vi.mock('@/server/actions/run.actions', () => ({ joinNamespace: vi.fn(), rerunRun: vi.fn(), runEntity: vi.fn() }));
const createLink = vi.fn();
vi.mock('@/server/actions/password-reset-link.actions', () => ({
  createPasswordResetLinkAction: (...a: unknown[]) => createLink(...a),
}));

import TableRowActions from './TableRowActions';

describe('copy-link action', () => {
  it('renders a Copy link button', () => {
    render(<TableRowActions actions={[{ type: 'copy-link', url: 'http://app/i#t' }]} isVisible />);
    expect(screen.getByRole('button', { name: 'Copy link' })).toBeInTheDocument();
  });
});

describe('reset-link action', () => {
  beforeEach(() => createLink.mockReset());
  const open = async () => {
    render(<TableRowActions actions={[{ type: 'reset-link', userId: 9, userName: 'ann' }]} isVisible />);
    await userEvent.click(screen.getByRole('button', { name: 'Generate reset link' }));
  };
  const generate = async () => {
    await open();
    await userEvent.click(await screen.findByRole('button', { name: 'Generate link' }));
  };

  it('opening only warns; the action runs once, on click', async () => {
    createLink.mockResolvedValue({ success: true, resetUrl: 'http://app/reset#tok', expiresAt: '2030-01-01T00:00:00Z' });
    await open();
    const dialog = await screen.findByRole('dialog', { name: 'Password reset link' });
    expect(dialog).toHaveTextContent('Generating a new link cancels any previous link for this user.');
    expect(createLink).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Generate link' }));
    expect(await screen.findByLabelText('Reset link')).toBeInTheDocument();
    expect(createLink).toHaveBeenCalledTimes(1);
    expect(createLink).toHaveBeenCalledWith(9);
  });

  it('opens a dialog with the link and its expiry', async () => {
    createLink.mockResolvedValue({ success: true, resetUrl: 'http://app/reset#tok', expiresAt: '2030-01-01T00:00:00Z' });
    await generate();
    const dialog = await screen.findByRole('dialog', { name: 'Password reset link' });
    expect(createLink).toHaveBeenCalledWith(9);
    expect(await screen.findByLabelText('Reset link')).toHaveValue('http://app/reset#tok');
    expect(dialog).toHaveTextContent(/Expires/);
    expect(screen.getByRole('button', { name: 'Copy link' })).toBeInTheDocument();
  });

  it('shows the mapped error inline and no link', async () => {
    createLink.mockResolvedValue({ success: false, error: 'User not found.' });
    await generate();
    expect(await screen.findByText('User not found.')).toBeInTheDocument();
    expect(screen.queryByLabelText('Reset link')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Copy link' })).toBeNull();
  });

  it('asks before an accidental close drops the link, and Done closes straight away', async () => {
    createLink.mockResolvedValue({ success: true, resetUrl: 'http://app/reset#tok', expiresAt: '2030-01-01T00:00:00Z' });
    await generate();
    await screen.findByLabelText('Reset link');
    await userEvent.keyboard('{Escape}');
    expect(await screen.findByText('Close without keeping the link?')).toBeInTheDocument();
    expect(screen.getByLabelText('Reset link')).toHaveValue('http://app/reset#tok');
    await userEvent.click(screen.getByRole('button', { name: 'Keep it open' }));
    expect(screen.queryByText('Close without keeping the link?')).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Done' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });
});

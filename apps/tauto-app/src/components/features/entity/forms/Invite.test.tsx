import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, userEvent, waitFor } from '@/test/render';

const createInvitationAction = vi.fn();
vi.mock('@/server/actions/invitation.actions', () => ({
  createInvitationAction: (...a: unknown[]) => createInvitationAction(...a),
}));
const navigate = vi.fn();
vi.mock('@/hooks/useSuccessNavigation', () => ({ useSuccessNavigation: () => navigate }));
vi.mock('@/lib/notifications', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), back: vi.fn(), refresh: vi.fn(), replace: vi.fn() }) }));

import InviteForm from './Invite';

async function submit() {
  render(<InviteForm namespace="acme" availableRoles={[]} grantable={{}} />);
  await userEvent.type(screen.getByLabelText(/Username or Email/), 'ann');
  await userEvent.click(screen.getByRole('button', { name: /Send Invitation/ }));
}

describe('InviteForm link', () => {
  beforeEach(() => {
    createInvitationAction.mockReset();
    navigate.mockReset();
  });

  it('shows the invite link with a copy button when the API returns one', async () => {
    createInvitationAction.mockResolvedValue({ success: true, error: '', inviteUrl: 'http://app/invite#tok' });
    await submit();
    const field = await screen.findByLabelText('Invite link');
    expect(field).toHaveValue('http://app/invite#tok');
    expect(field).toHaveAttribute('readonly');
    expect(screen.getByRole('button', { name: 'Copy link' })).toBeInTheDocument();
    expect(navigate).not.toHaveBeenCalled();
  });

  it('closes as before when there is no link (cloud)', async () => {
    createInvitationAction.mockResolvedValue({ success: true, error: '' });
    await submit();
    await waitFor(() => expect(navigate).toHaveBeenCalled());
    expect(screen.queryByLabelText('Invite link')).toBeNull();
  });
});

describe('InviteForm copy', () => {
  it('community creates a link instead of sending an email', () => {
    render(<InviteForm namespace="acme" availableRoles={[]} grantable={{}} isCommunity />);
    expect(screen.getByRole('button', { name: 'Create invite link' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Send Invitation/ })).toBeNull();
  });
});

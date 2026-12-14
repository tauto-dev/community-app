import { beforeEach, expect, it, vi } from 'vitest';
import { render, screen, userEvent, waitFor } from '@/test/render';
import { saveRunNotificationsAction } from '@/server/actions/preferences.actions';
import { toast } from '@/lib/notifications';
import { NotificationsSection } from './NotificationsSection';

vi.mock('@/server/actions/preferences.actions', () => ({ saveRunNotificationsAction: vi.fn() }));
vi.mock('@/lib/notifications', () => ({ toast: { error: vi.fn() } }));

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(saveRunNotificationsAction).mockResolvedValue({ success: true });
});

it('shows the saved outcomes and saves a change at once', async () => {
  render(<NotificationsSection saved={['failed']} />);

  expect(screen.getByRole('checkbox', { name: 'Failed' })).toBeChecked();
  await userEvent.click(screen.getByRole('checkbox', { name: 'Cancelled' }));

  await waitFor(() => expect(saveRunNotificationsAction).toHaveBeenCalledWith(['failed', 'cancelled']));
});

it('restores the previous choice and says so when the save fails', async () => {
  vi.mocked(saveRunNotificationsAction).mockResolvedValue({ success: false, error: 'API down' });
  render(<NotificationsSection saved={[]} />);

  await userEvent.click(screen.getByRole('checkbox', { name: 'Failed' }));

  await waitFor(() => expect(toast.error).toHaveBeenCalled());
  expect(screen.getByRole('checkbox', { name: 'Failed' })).not.toBeChecked();
});

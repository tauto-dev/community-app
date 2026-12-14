import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@/test/render';
import type { NotificationTarget } from '@/types';

vi.mock('@/server/actions/notification.actions', () => ({
  deleteNotification: vi.fn(),
  saveNotification: vi.fn(),
  testNotification: vi.fn(),
}));
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: vi.fn() }) }));

import NotificationsPanel from './NotificationsPanel';

const target = (fields: Partial<NotificationTarget>) =>
  ({
    name: 'ops',
    type: 'webhook',
    url_host: 'hooks.example.com',
    has_secret: false,
    emails: [],
    events: ['failed'],
    plays: [],
    enabled: true,
    last_status: null,
    last_error: '',
    last_attempt_at: null,
    ...fields,
  }) as NotificationTarget;

describe('NotificationsPanel: delivery status', () => {
  it('shows a failing target and why, not only in the logs', () => {
    render(
      <NotificationsPanel
        namespace="ns"
        plays={[]}
        targets={[
          target({ name: 'never' }),
          target({ name: 'ok', last_status: 'sent', last_attempt_at: '2026-11-21T10:00:00Z' }),
          target({
            name: 'broken',
            last_status: 'failed',
            last_error: 'HTTP 410',
            last_attempt_at: '2026-11-21T10:00:00Z',
          }),
        ]}
      />
    );

    expect(screen.getByText('Nothing sent yet')).toBeInTheDocument();
    expect(screen.getByText('delivered')).toBeInTheDocument();
    // Event badges say "failed" too, so the status badge says "delivery failed".
    expect(screen.getByText('delivery failed')).toBeInTheDocument();
    expect(screen.getByText(/HTTP 410/).textContent).toMatch(/ · HTTP 410$/);
  });
});

describe('NotificationsPanel: email option', () => {
  const open = async (community: boolean) => {
    const { userEvent } = await import('@/test/render');
    render(<NotificationsPanel namespace="ns" plays={[]} targets={[]} community={community} />);
    await userEvent.click(screen.getAllByRole('button', { name: /add/i })[0]!);
  };

  it('offers Email on cloud', async () => {
    await open(false);
    expect(await screen.findByText('Email')).toBeInTheDocument();
  });

  it('has no Email option in community', async () => {
    await open(true);
    expect(await screen.findByText('Slack')).toBeInTheDocument();
    expect(screen.queryByText('Email')).toBeNull();
  });
});

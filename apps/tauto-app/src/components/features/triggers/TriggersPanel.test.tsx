import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@/test/render';

const mocks = vi.hoisted(() => ({
  createWebhook: vi.fn(),
  deleteWebhook: vi.fn(),
  rotateWebhookSecret: vi.fn(),
  enableCallback: vi.fn(),
  disableCallback: vi.fn(),
  refresh: vi.fn(),
}));

vi.mock('@/server/actions/webhook.actions', () => ({
  createWebhook: mocks.createWebhook,
  deleteWebhook: mocks.deleteWebhook,
  rotateWebhookSecret: mocks.rotateWebhookSecret,
  enableCallback: mocks.enableCallback,
  disableCallback: mocks.disableCallback,
}));
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: mocks.refresh }) }));
vi.mock('@/lib/notifications', () => ({ notifyActionResult: (r: { success: boolean }) => r.success }));

import TriggersPanel from './TriggersPanel';

beforeEach(() => {
  Object.values(mocks).forEach((m) => m.mockReset());
});

describe('TriggersPanel', () => {
  it('shows a new webhook secret once, with its URL', async () => {
    mocks.createWebhook.mockResolvedValue({
      success: true,
      data: { url: 'https://api.example.com/hooks/v1/ns/abc', secret: 'shh-123' },
    });
    render(<TriggersPanel namespace="ns" target={{ play: 'deploy' }} webhooks={[]} />);

    await userEvent.type(screen.getByLabelText('Name'), 'gh');
    await userEvent.click(screen.getByRole('button', { name: 'Add webhook' }));

    expect(mocks.createWebhook).toHaveBeenCalledWith(
      'ns',
      expect.objectContaining({ name: 'gh', provider: 'github', branch: 'main', play: 'deploy', workflow: null }),
    );
    expect(await screen.findByText('shh-123')).toBeInTheDocument();
    expect(screen.getByText('https://api.example.com/hooks/v1/ns/abc')).toBeInTheDocument();
  });

  it('tells a generic sender how to sign and what to send', async () => {
    mocks.createWebhook.mockResolvedValue({
      success: true,
      data: { url: 'https://api.example.com/hooks/v1/ns/abc', secret: 'shh-123' },
    });
    render(<TriggersPanel namespace="ns" target={{ workflow: 'release' }} webhooks={[]} />);

    await userEvent.type(screen.getByLabelText('Name'), 'ci');
    await userEvent.click(screen.getAllByLabelText(/Provider/)[0]!);
    await userEvent.click(await screen.findByRole('option', { name: 'Other (generic)', hidden: true }));
    await userEvent.click(screen.getByRole('button', { name: 'Add webhook' }));

    expect(mocks.createWebhook).toHaveBeenCalledWith(
      'ns',
      expect.objectContaining({ name: 'ci', provider: 'generic', workflow: 'release', play: null }),
    );
    expect(await screen.findByText(/X-Tauto-Token/)).toBeInTheDocument();
    expect(screen.getByText(/"commit": "<sha>"/)).toBeInTheDocument();
  });

  it('offers the callback only on a play', () => {
    const { rerender } = render(<TriggersPanel namespace="ns" target={{ play: 'deploy' }} webhooks={[]} />);
    expect(screen.getByRole('button', { name: 'Turn on' })).toBeInTheDocument();
    rerender(<TriggersPanel namespace="ns" target={{ workflow: 'release' }} webhooks={[]} />);
    expect(screen.queryByRole('button', { name: 'Turn on' })).toBeNull();
  });
});

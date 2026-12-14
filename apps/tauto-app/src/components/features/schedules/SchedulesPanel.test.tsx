import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@/test/render';
import type { Schedule } from '@/types';

const mocks = vi.hoisted(() => ({
  saveSchedule: vi.fn(),
  deleteSchedule: vi.fn(),
  refresh: vi.fn(),
}));

vi.mock('@/server/actions/schedule.actions', () => ({
  saveSchedule: mocks.saveSchedule,
  deleteSchedule: mocks.deleteSchedule,
}));
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: mocks.refresh }) }));
vi.mock('@/lib/notifications', () => ({ notifyActionResult: (r: { success: boolean }) => r.success }));

import SchedulesPanel from './SchedulesPanel';

const nightly = {
  name: 'nightly',
  cron: '0 3 * * *',
  timezone: 'UTC',
  enabled: false,
  overrides: { limit: 'web' },
} as unknown as Schedule;

describe('SchedulesPanel: launch options', () => {
  beforeEach(() => {
    mocks.saveSchedule.mockReset().mockResolvedValue({ success: true, data: null });
  });

  it('saves a new schedule with its launch options', async () => {
    render(<SchedulesPanel namespace="ns" target={{ play: 'deploy' }} schedules={[]} />);

    await userEvent.type(screen.getByLabelText('Name'), 'nightly');
    await userEvent.click(screen.getByRole('button', { name: 'Launch options' }));
    await userEvent.type(screen.getByLabelText('Limit'), 'web-1');
    await userEvent.click(screen.getByLabelText('Check mode (dry run)'));
    await userEvent.click(screen.getByRole('button', { name: 'Add schedule' }));

    expect(mocks.saveSchedule).toHaveBeenCalledWith(
      'ns',
      { play: 'deploy' },
      expect.objectContaining({
        name: 'nightly',
        enabled: true,
        overrides: { limit: 'web-1', check_mode: true },
      }),
      undefined
    );
  });

  it('edits a schedule in place, keeping its state and options', async () => {
    render(<SchedulesPanel namespace="ns" target={{ play: 'deploy' }} schedules={[nightly]} />);

    await userEvent.click(screen.getByRole('button', { name: 'Edit schedule nightly' }));
    expect(screen.getByLabelText('Limit')).toHaveValue('web');
    await userEvent.click(screen.getByRole('button', { name: 'Save schedule' }));

    expect(mocks.saveSchedule).toHaveBeenCalledWith(
      'ns',
      { play: 'deploy' },
      expect.objectContaining({ name: 'nightly', enabled: false, overrides: { limit: 'web' } }),
      'nightly'
    );
  });

  it('does not let a schedule change an option the play locks', async () => {
    render(
      <SchedulesPanel namespace="ns" target={{ play: 'deploy' }} schedules={[]} lockedLaunchOptions={['limit']} />
    );

    await userEvent.click(screen.getByRole('button', { name: 'Launch options' }));

    expect(screen.getByLabelText('Limit')).toBeDisabled();
    expect(screen.getByLabelText('Tags')).toBeEnabled();
  });
});

describe('SchedulesPanel: a workflow', () => {
  beforeEach(() => {
    mocks.saveSchedule.mockReset().mockResolvedValue({ success: true, data: null });
  });

  it('saves without launch options and links the last workflow run', async () => {
    const ran = { ...nightly, overrides: null, last_run_name: 'release-1', last_run_at: '2026-11-26T03:00:00Z' };
    render(<SchedulesPanel namespace="ns" target={{ workflow: 'release' }} schedules={[ran as Schedule]} />);

    expect(screen.queryByRole('button', { name: 'Launch options' })).toBeNull();
    expect(screen.getByRole('link')).toHaveAttribute('href', '/core/ns/workflow-runs/get/release-1');
    await userEvent.type(screen.getByLabelText('Name'), 'weekly');
    await userEvent.click(screen.getByRole('button', { name: 'Add schedule' }));

    expect(mocks.saveSchedule).toHaveBeenCalledWith(
      'ns',
      { workflow: 'release' },
      expect.objectContaining({ name: 'weekly', overrides: null }),
      undefined
    );
  });
});

import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@/test/render';
import type { Run } from '@/types';

vi.mock('@/edition/run', () => ({ RunCostPanel: () => null }));

import { RunTimingBilling } from './RunTimingBilling';

const run = {
  name: 'r1',
  status: 'success',
  execution_target: 'tauto',
  duration_seconds: 40,
  playbook_duration_seconds: 30,
} as unknown as Run;
const logs = { isLive: false, elapsedMs: 40_000, phaseMs: 30_000 } as never;

describe('RunTimingBilling', () => {
  it('shows billing copy when billing is enabled', () => {
    render(<RunTimingBilling run={run} logs={logs} billingEnabled runCost={null} runCostLoading={false} />);
    expect(screen.getByText('Timing & billing')).toBeInTheDocument();
    expect(screen.getAllByText(/Billed/).length).toBeGreaterThan(0);
  });

  it('shows timing only when billing is off (community)', () => {
    render(
      <RunTimingBilling run={run} logs={logs} billingEnabled={false} runCost={null} runCostLoading={false} />,
    );
    expect(screen.getByText('Timing')).toBeInTheDocument();
    expect(screen.queryByText(/billed|metered/i)).not.toBeInTheDocument();
  });
});

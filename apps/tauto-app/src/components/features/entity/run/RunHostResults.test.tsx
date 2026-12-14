import { describe, expect, it, vi } from 'vitest';
import { render, screen, userEvent } from '@/test/render';
import type { Run } from '@/types';
import { RunHostResults } from './RunHostResults';
import { failedHostsLimit } from './hostOutcome';

const counts = { ok: 1, changed: 0, failed: 0, unreachable: 0, skipped: 0, rescued: 0, ignored: 0 };

function run(hosts: Array<Partial<typeof counts> & { host: string }>): Run {
  return {
    name: 'r-1',
    play: 'deploy',
    status: 'failed',
    host_results: hosts.map((h) => ({ ...counts, ...h })),
  } as unknown as Run;
}

describe('RunHostResults', () => {
  it('limits a rerun to the failed and unreachable hosts', async () => {
    const onRerunFailed = vi.fn();
    const failing = run([
      { host: '10.0.0.1' },
      { host: '10.0.0.2', failed: 1 },
      { host: '10.0.0.3', unreachable: 1 },
    ]);
    render(<RunHostResults namespace="ns" run={failing} onRerunFailed={onRerunFailed} />);

    await userEvent.click(screen.getByRole('button', { name: 'Rerun failed hosts' }));

    expect(onRerunFailed).toHaveBeenCalledWith('10.0.0.2,10.0.0.3');
  });

  it('offers no rerun when every host succeeded, or when a rerun is not possible', () => {
    const { rerender } = render(<RunHostResults namespace="ns" run={run([{ host: 'a' }])} onRerunFailed={vi.fn()} />);
    expect(screen.queryByRole('button', { name: 'Rerun failed hosts' })).toBeNull();

    rerender(<RunHostResults namespace="ns" run={run([{ host: 'a', failed: 2 }])} />);
    expect(screen.queryByRole('button', { name: 'Rerun failed hosts' })).toBeNull();
  });

  it('lists the worst hosts first, by their Tauto name, with a labelled result', () => {
    const mixed = run([
      { host: '10.0.0.1' },
      { host: '10.0.0.2', changed: 1 },
      { host: '10.0.0.3', ok: 0, skipped: 2 },
      { host: '10.0.0.4', ok: 0, unreachable: 1 },
      { host: '10.0.0.5', failed: 1, changed: 1 },
    ]);
    mixed.related_resources = [
      { resource_type: 'hosts', resource_name: 'web-01', exists: true, snapshot: { ip: '10.0.0.1' } },
      { resource_type: 'hosts', resource_name: 'db-01', exists: false, snapshot: { hostname: '10.0.0.5' } },
    ] as unknown as Run['related_resources'];
    render(<RunHostResults namespace="ns" run={mixed} />);

    const rows = screen.getAllByRole('row').slice(1).map((row) => row.textContent);
    expect(rows[0]).toMatch(/^db-0110\.0\.0\.5Failed/);
    expect(rows[1]).toMatch(/^10\.0\.0\.4Unreachable/);
    expect(rows[2]).toMatch(/^10\.0\.0\.2Changed/);
    expect(rows[3]).toMatch(/^web-0110\.0\.0\.1OK/);
    expect(rows[4]).toMatch(/^10\.0\.0\.3Skipped/);
    expect(screen.getByRole('link', { name: 'web-01' })).toHaveAttribute('href', expect.stringContaining('/ns/'));
    // A deleted host keeps its name but has no page to open.
    expect(screen.queryByRole('link', { name: 'db-01' })).toBeNull();
    expect(screen.getByText('1 Failed')).toBeInTheDocument();
  });

  it('builds an empty limit when nothing failed', () => {
    expect(failedHostsLimit(run([{ host: 'a' }]))).toBe('');
  });
});

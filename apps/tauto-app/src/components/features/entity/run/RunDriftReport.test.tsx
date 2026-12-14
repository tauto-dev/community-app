import { describe, expect, it } from 'vitest';
import { render, screen } from '@/test/render';
import type { Run } from '@/types';
import { RunDriftReport } from './RunDriftReport';

function run(drift: Run['drift']): Run {
  return { name: 'check-2', play: 'site', status: 'succeeded', drift } as unknown as Run;
}

const host = {
  baseline_changed: 0,
  tasks: [] as string[],
  tasks_added: [] as string[],
  tasks_gone: [] as string[],
};

describe('RunDriftReport', () => {
  it('renders nothing for runs without a report', () => {
    render(<RunDriftReport namespace="ns" run={run(null)} />);
    expect(screen.queryByText('Drift report')).toBeNull();
  });

  it('lists drifted hosts with their tasks and links the baseline', () => {
    render(
      <RunDriftReport
        namespace="ns"
        run={run({
          baseline_run: 'check-1',
          drifted: 1,
          new: 1,
          resolved: 1,
          hosts: [
            { ...host, host: 'web', state: 'new', changed: 2, tasks: ['copy motd'], tasks_added: ['copy motd'] },
            { ...host, host: 'db', state: 'resolved', changed: 0, baseline_changed: 1, tasks_gone: ['ntp'] },
            { ...host, host: 'cache', state: 'clean', changed: 0 },
          ],
        })}
      />
    );

    expect(screen.getByText('1 host drifted')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'check-1' })).toHaveAttribute(
      'href',
      expect.stringContaining('check-1')
    );
    expect(screen.getByText('New drift')).toBeInTheDocument();
    expect(screen.getByText('copy motd')).toBeInTheDocument();
    expect(screen.getByText('ntp')).toBeInTheDocument();
    expect(screen.queryByText('cache')).toBeNull();
  });

  it('says when there is nothing to compare with', () => {
    render(<RunDriftReport namespace="ns" run={run({ baseline_run: null, drifted: 0, new: 0, resolved: 0, hosts: [] })} />);
    expect(screen.getByText(/nothing to compare with/)).toBeInTheDocument();
    expect(screen.getByText('No drift')).toBeInTheDocument();
  });
});

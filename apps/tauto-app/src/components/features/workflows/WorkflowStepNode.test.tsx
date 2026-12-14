import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@/test/render';
import type { WorkflowNode } from '@/types';

vi.mock('@/contexts/ThemeContext', () => ({ useTheme: () => ({ isDark: false }) }));
// React Flow measures nodes; jsdom has no ResizeObserver.
globalThis.ResizeObserver ??= class { observe() {} unobserve() {} disconnect() {} } as never;

import WorkflowGraph from './WorkflowGraph';

const nodes = [
  { key: 'deploy', kind: 'play', play: 'deploy', x: 0, y: 0 },
  { key: 'smoke', kind: 'play', play: 'smoke', x: 300, y: 0 },
] as WorkflowNode[];

describe('workflow step cards in a run', () => {
  it('show the run each step executed, with its duration and a link, or that it was deleted', async () => {
    render(
      <WorkflowGraph
        nodes={nodes}
        edges={[{ source: 'deploy', target: 'smoke', condition: 'success' }]}
        statuses={{ deploy: 'succeeded', smoke: 'failed' }}
        stepRuns={{
          deploy: { name: 'job-deploy-1', href: '/core/ns/runs/get/job-deploy-1', exists: true, took: '20s' },
          smoke: { name: 'job-smoke-1', href: '#', exists: false },
        }}
      />
    );
    const card = await screen.findByTestId('rf__node-deploy');
    const link = within(card).getByText('job-deploy-1').closest('a');
    expect(link).toHaveAttribute('href', '/core/ns/runs/get/job-deploy-1');
    expect(link).toHaveTextContent('20s');
    expect(screen.getByText('Run deleted')).toBeInTheDocument();
  });
});

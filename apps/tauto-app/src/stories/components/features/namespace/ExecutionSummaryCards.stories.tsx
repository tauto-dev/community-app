import type { Meta, StoryObj } from '@storybook/react';
import { MantineProvider } from '@mantine/core';
import '@mantine/core/styles.css';
import ExecutionSummaryCards from '@/components/features/namespace/ExecutionSummaryCards';

const meta: Meta<typeof ExecutionSummaryCards> = {
  title: 'Features/Namespace/ExecutionSummaryCards',
  component: ExecutionSummaryCards,
  decorators: [
    (Story) => (
      <MantineProvider>
        <div style={{ maxWidth: 1200, padding: 24 }}>
          <Story />
        </div>
      </MantineProvider>
    ),
  ],
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof ExecutionSummaryCards>;

/** Mirrors the real-world numbers from the workspace/billing discrepancy report. */
export const RealisticPeriod: Story = {
  args: {
    executionTime: {
      total_seconds: 1204, // 20m 4s
      tauto_seconds: 1204,
      customer_seconds: 0,
      average_seconds: 36,
      average_queue_seconds: 0,
      run_count: 33,
    },
    series: [
      { period: '2026-07-22', total_seconds: 150, tauto_seconds: 150, customer_seconds: 0, playbook_seconds: 90, run_count: 3, duration_run_count: 3 },
      { period: '2026-07-27', total_seconds: 380, tauto_seconds: 380, customer_seconds: 0, playbook_seconds: 200, run_count: 6, duration_run_count: 6 },
      { period: '2026-08-01', total_seconds: 674, tauto_seconds: 674, customer_seconds: 0, playbook_seconds: 320, run_count: 24, duration_run_count: 24 },
    ],
  },
};

export const Empty: Story = {
  args: {
    executionTime: null,
  },
};

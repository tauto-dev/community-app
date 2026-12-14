import type { Meta, StoryObj } from '@storybook/react';
import { RingStatCard } from '@/components/ui/data-display/RingStatCard';
import { MantineProvider, Text } from '@mantine/core';
import '@mantine/core/styles.css';

const meta: Meta<typeof RingStatCard> = {
  title: 'Shared/RingStatCard',
  component: RingStatCard,
  decorators: [
    (Story) => (
      <MantineProvider>
        <div style={{ maxWidth: 400, padding: 24 }}>
          <Story />
        </div>
      </MantineProvider>
    ),
  ],
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof RingStatCard>;

export const RunReliability: Story = {
  args: {
    label: 'Run reliability',
    value: '87%',
    subtitle: '174 succeeded / 200 completed',
    sections: [
      { value: 87, color: 'teal' },
      { value: 13, color: 'red' },
    ],
    ringLabel: <Text ta="center" fw={700}>200</Text>,
    badges: [
      { label: 'Succeeded 174', color: 'green' },
      { label: 'Failed 20', color: 'red' },
      { label: 'Cancelled 6', color: 'orange' },
    ],
  },
};

export const PrivilegeRisk: Story = {
  args: {
    label: 'Privilege risk',
    value: '25%',
    subtitle: 'Admins among active operators',
    sections: [
      { value: 25, color: 'red' },
      { value: 75, color: 'blue' },
    ],
    ringLabel: <Text ta="center" fw={700}>12</Text>,
  },
};

export const InvitationConversion: Story = {
  args: {
    label: 'Invitation conversion',
    value: '60%',
    subtitle: 'Accepted invitations over total sent',
    sections: [
      { value: 60, color: 'teal' },
      { value: 40, color: 'yellow' },
    ],
    ringLabel: <Text ta="center" fw={700}>10</Text>,
  },
};

export const EmptyState: Story = {
  args: {
    label: 'Run reliability',
    value: '0%',
    subtitle: '0 succeeded / 0 completed',
    sections: [
      { value: 0, color: 'teal' },
      { value: 100, color: 'gray' },
    ],
    ringLabel: <Text ta="center" fw={700}>0</Text>,
  },
};

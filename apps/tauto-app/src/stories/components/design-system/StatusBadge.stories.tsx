import type { Meta, StoryObj } from '@storybook/react';
import { MantineProvider, Group, Stack, Text } from '@mantine/core';
import '@mantine/core/styles.css';
import { StatusBadge } from '@/components/ui/data-display/StatusBadge';

const ALL_STATUSES = [
  'succeeded', 'success', 'running', 'pending', 'queued',
  'failed', 'error', 'stopped', 'cancelled', 'connection_error',
];

const meta: Meta<typeof StatusBadge> = {
  title: 'Design System/StatusBadge',
  component: StatusBadge,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Authoritative status badge. Color + icon + label — never color alone. ' +
          '`running` state includes a pulsing ring (suppressed by `prefers-reduced-motion`).',
      },
    },
  },
  decorators: [
    (Story) => (
      <MantineProvider>
        <Story />
      </MantineProvider>
    ),
  ],
  argTypes: {
    status: { control: 'select', options: ALL_STATUSES },
    size:   { control: 'select', options: ['sm', 'md', 'lg'] },
  },
};

export default meta;
type Story = StoryObj<typeof StatusBadge>;

export const AllStatuses: Story = {
  name: 'All statuses',
  render: () => (
    <Stack gap="sm">
      {ALL_STATUSES.map((s) => (
        <Group key={s} gap="md" align="center">
          <Text size="xs" style={{ width: 160, color: 'var(--text-muted)', fontFamily: 'monospace' }}>
            {s}
          </Text>
          <StatusBadge status={s} />
        </Group>
      ))}
    </Stack>
  ),
};

export const Playground: Story = {
  args: { status: 'running', size: 'md' },
};

export const RunningLive: Story = {
  name: 'Running — live pulse',
  render: () => (
    <MantineProvider>
      <Group gap="md" align="center">
        <StatusBadge status="running" />
        <Text size="xs" c="dimmed">Pulsing ring signals an active run</Text>
      </Group>
    </MantineProvider>
  ),
};

export const Sizes: Story = {
  render: () => (
    <Stack gap="sm">
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <Group key={size} gap="md" align="center">
          <Text size="xs" style={{ width: 40, color: 'var(--text-muted)', fontFamily: 'monospace' }}>{size}</Text>
          <StatusBadge status="succeeded" size={size} />
          <StatusBadge status="running"   size={size} />
          <StatusBadge status="failed"    size={size} />
        </Group>
      ))}
    </Stack>
  ),
};

export const FallbackUnknown: Story = {
  name: 'Unknown / arbitrary status',
  render: () => <StatusBadge status="some_custom_value" />,
};

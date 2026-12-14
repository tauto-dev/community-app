import type { Meta, StoryObj } from '@storybook/react';
import { MantineProvider, Paper, Stack, Text, Group, SimpleGrid } from '@mantine/core';
import '@mantine/core/styles.css';
import { FadeUp } from '@/components/ui/motion';

const meta: Meta = {
  title: 'Design System/Motion',
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Motion primitives for the Tauto design system. ' +
          'All animations are suppressed when `prefers-reduced-motion: reduce` is set. ' +
          'Use `index` for staggered lists.',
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
};

export default meta;

export const FadeUpSingle: StoryObj = {
  name: 'FadeUp — single element',
  render: () => (
    <FadeUp>
      <Paper withBorder p="md" radius="md" style={{ maxWidth: 320 }}>
        <Text fw={600}>Panel</Text>
        <Text size="sm" c="dimmed">Fades up from 10px on mount.</Text>
      </Paper>
    </FadeUp>
  ),
};

export const FadeUpStaggered: StoryObj = {
  name: 'FadeUp — staggered list',
  render: () => (
    <Stack gap="sm" style={{ maxWidth: 360 }}>
      {['Projects', 'Inventories', 'Credentials', 'Hosts', 'Plays'].map((label, i) => (
        <FadeUp key={label} index={i}>
          <Paper withBorder p="sm" radius="md">
            <Group gap="sm">
              <Text size="sm" fw={500}>{label}</Text>
              <Text size="xs" c="dimmed" style={{ fontFamily: 'monospace' }}>index={i}</Text>
            </Group>
          </Paper>
        </FadeUp>
      ))}
    </Stack>
  ),
};

export const FadeUpGrid: StoryObj = {
  name: 'FadeUp — grid cards',
  render: () => (
    <SimpleGrid cols={3} spacing="sm">
      {['Run ID', 'Triggered by', 'Started at', 'Elapsed', 'Status', 'Play'].map((label, i) => (
        <FadeUp key={label} index={i}>
          <Paper withBorder p="md" radius="md">
            <Text size="xs" c="dimmed" tt="uppercase" fw={600} className="tracking-wider">{label}</Text>
            <Text fw={700} size="sm">—</Text>
          </Paper>
        </FadeUp>
      ))}
    </SimpleGrid>
  ),
};

export const AnimateRowIn: StoryObj = {
  name: 'animate-row-in — table rows',
  render: () => (
    <div style={{ maxWidth: 480 }}>
      <Text size="xs" c="dimmed" mb="sm">
        Table rows use <code>motion-safe:animate-row-in</code> with inline{' '}
        <code>animationDelay</code>. Reload to replay.
      </Text>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <tbody>
          {['play-deploy', 'play-rollback', 'play-healthcheck', 'play-cleanup'].map((name, i) => (
            <tr
              key={name}
              className="motion-safe:animate-row-in"
              style={{
                animationDelay: `${i * 38}ms`,
                borderBottom: '1px solid var(--border-default)',
              }}
            >
              <td style={{ padding: '10px 12px' }}>
                <Text size="sm" fw={500}>{name}</Text>
              </td>
              <td style={{ padding: '10px 12px' }}>
                <Text size="xs" c="dimmed" style={{ fontFamily: 'monospace' }}>delay {i * 38}ms</Text>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ),
};

export const RingPulse: StoryObj = {
  name: 'animate-ring-pulse',
  render: () => (
    <Group gap="lg" align="center">
      <span className="inline-flex rounded-full motion-safe:animate-ring-pulse">
        <Paper withBorder p="xs" radius="xl" style={{ background: 'var(--color-status-running-bg)' }}>
          <Text size="sm" fw={500} style={{ color: 'var(--color-status-running-text)', padding: '2px 8px' }}>● Running</Text>
        </Paper>
      </span>
      <Text size="xs" c="dimmed">Blue pulsing ring — active run indicator</Text>
    </Group>
  ),
};

export const SpinSmooth: StoryObj = {
  name: 'animate-spin-smooth',
  render: () => (
    <Group gap="sm" align="center">
      <span className="inline-flex animate-spin-smooth" style={{ color: 'var(--color-status-running)' }}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M21 12a9 9 0 1 1-6.219-8.56" />
        </svg>
      </span>
      <Text size="sm" c="dimmed">Smooth 1s linear spin for activity icons</Text>
    </Group>
  ),
};

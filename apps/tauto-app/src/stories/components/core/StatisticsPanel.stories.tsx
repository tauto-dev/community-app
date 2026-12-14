/**
 * Statistics Panel Component Stories
 * Dynamic stories for the dashboard statistics visualization
 */

import type { Meta, StoryObj } from '@storybook/react';
import { MantineProvider, Paper, Container, Stack, Title, Text, Group, Grid, Badge } from "@mantine/core";
import '@mantine/core/styles.css';
import StatisticsPanel from '@/components/features/namespace/StatisticsPanel';
import type { StatPoint, TenantStatistics } from '@/types';

function buildDailySeries(
  days: number,
  makePoint: (isoDate: string, index: number) => Pick<StatPoint, 'failed' | 'succeed'>
): StatPoint[] {
  const now = new Date();
  const series: StatPoint[] = [];

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    const iso = date.toISOString().split('T')[0]!;
    const { failed, succeed } = makePoint(iso, days - 1 - i);
    series.push({ date: iso, failed, succeed });
  }
  return series;
}

function buildTenantStatistics(dailyCompleted: StatPoint[]): TenantStatistics {
  const totals = dailyCompleted.reduce(
    (acc, cur) => {
      acc.failed += cur.failed;
      acc.succeed += cur.succeed;
      return acc;
    },
    { failed: 0, succeed: 0 }
  );

  // Keep counts deterministic-ish but plausible; this is only for Storybook.
  const totalRuns = totals.failed + totals.succeed;

  return {
    counts: {
      projects: 6,
      credentials: 12,
      hosts: 18,
      inventories: 5,
      plays: 9,
      runs: Math.max(totalRuns, 0),
      users: 4,
    },
    runs: {
      byStatus: {
        succeed: totals.succeed,
        failed: totals.failed,
      },
      dailyCompleted,
    },
    execution_time: {
      total_seconds: 5400,
      tauto_seconds: 3600,
      customer_seconds: 1800,
      average_seconds: 90,
      average_queue_seconds: 4,
    },
  };
}

function buildTenantStatisticsWithStatuses(options: {
  dailyCompleted: StatPoint[];
  byStatus: Record<string, number>;
  counts?: Partial<TenantStatistics['counts']>;
}): TenantStatistics {
  const base = buildTenantStatistics(options.dailyCompleted);
  return {
    ...base,
    counts: {
      ...base.counts,
      ...(options.counts ?? {}),
    },
    runs: {
      ...base.runs,
      byStatus: options.byStatus,
    },
  };
}

// Compact Stats Display
const CompactStats = ({ 
  totalRuns = 150, 
  successRate = 94, 
  failed = 9, 
  succeed = 141 
}: {
  totalRuns?: number;
  successRate?: number;
  failed?: number;
  succeed?: number;
}) => (
  <Paper p="md" radius="md" withBorder>
    <Group justify="space-between">
      <Group gap="xl">
        <div>
          <Text size="xs" c="dimmed">Total Runs</Text>
          <Text fw={600}>{totalRuns}</Text>
        </div>
        <div>
          <Text size="xs" c="dimmed">Succeeded</Text>
          <Text fw={600} c="green">{succeed}</Text>
        </div>
        <div>
          <Text size="xs" c="dimmed">Failed</Text>
          <Text fw={600} c="red">{failed}</Text>
        </div>
      </Group>
      <Badge color={successRate >= 90 ? 'green' : successRate >= 70 ? 'yellow' : 'red'}>
        {successRate}% Success
      </Badge>
    </Group>
  </Paper>
);

const meta: Meta<typeof StatisticsPanel> = {
  title: 'Core/StatisticsPanel',
  component: StatisticsPanel,
  decorators: [
    (Story) => (
      <MantineProvider>
        <Story />
      </MantineProvider>
    ),
  ],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: 'Dashboard statistics panel showing run metrics, success rates, and historical data.',
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {
    namespace: {
      control: 'text',
      description: 'Current namespace name',
    },
  },
};

export default meta;
type Story = StoryObj<typeof StatisticsPanel>;

// Default
export const Default: Story = {
  args: {
    namespace: 'admin',
    stats: buildTenantStatistics(
      buildDailySeries(30, () => ({
        succeed: Math.floor(Math.random() * 20) + 5,
        failed: Math.floor(Math.random() * 5),
      }))
    ),
  },
};

// High success rate
export const HighSuccessRate: Story = {
  args: {
    namespace: 'production',
    stats: buildTenantStatistics(
      buildDailySeries(30, () => ({
        succeed: Math.floor(Math.random() * 15) + 20,
        failed: Math.floor(Math.random() * 2),
      }))
    ),
  },
};

// Low success rate
export const LowSuccessRate: Story = {
  args: {
    namespace: 'development',
    stats: buildTenantStatistics(
      buildDailySeries(30, () => ({
        succeed: Math.floor(Math.random() * 10) + 5,
        failed: Math.floor(Math.random() * 10) + 5,
      }))
    ),
  },
};

// Without chart
export const WithoutChart: Story = {
  render: () => (
    <MantineProvider>
      <Container size="xl" className="py-6">
        <Paper p="md" withBorder>
          <Text size="sm" c="dimmed">
            The real `StatisticsPanel` always renders its chart section; there is no `showChart` toggle anymore.
          </Text>
        </Paper>
      </Container>
    </MantineProvider>
  ),
};

// Empty data
export const EmptyData: Story = {
  args: {
    namespace: 'new-namespace',
    stats: buildTenantStatistics([]),
  },
};

export const ManyStatuses: Story = {
  args: {
    namespace: 'ops',
    stats: buildTenantStatisticsWithStatuses({
      dailyCompleted: buildDailySeries(14, () => ({
        succeed: Math.floor(Math.random() * 10) + 2,
        failed: Math.floor(Math.random() * 3),
      })),
      byStatus: {
        succeed: 86,
        failed: 12,
        running: 3,
        queued: 5,
        canceled: 1,
      },
      counts: {
        projects: 10,
        users: 7,
      },
    }),
  },
};

// Compact display
export const Compact: Story = {
  render: () => (
    <MantineProvider>
      <Container size="md" className="py-8">
        <Stack gap="md">
          <Text fw={600}>Compact Statistics Display</Text>
          <CompactStats totalRuns={150} successRate={94} failed={9} succeed={141} />
          <CompactStats totalRuns={50} successRate={72} failed={14} succeed={36} />
          <CompactStats totalRuns={200} successRate={98} failed={4} succeed={196} />
        </Stack>
      </Container>
    </MantineProvider>
  ),
};

// Multiple namespaces comparison
export const NamespaceComparison: Story = {
  render: () => (
    <MantineProvider>
      <Container size="xl" className="py-8">
        <Title order={2} mb="xl">Namespace Comparison</Title>
        <Grid>
          {['Production', 'Staging', 'Development'].map((ns, i) => {
            const rates = [98, 85, 72];
            const runs = [200, 100, 50];
            return (
              <Grid.Col span={{ base: 12, md: 4 }} key={ns}>
                <Paper p="lg" radius="md" withBorder>
                  <Stack gap="md">
                    <Group justify="space-between">
                      <Text fw={600}>{ns}</Text>
                      <Badge color={rates[i]! >= 90 ? 'green' : rates[i]! >= 70 ? 'yellow' : 'red'}>
                        {rates[i]!}%
                      </Badge>
                    </Group>
                    <div>
                      <Text size="xs" c="dimmed">Total Runs</Text>
                      <Title order={3}>{runs[i]!}</Title>
                    </div>
                    <Group gap="lg">
                      <div>
                        <Text size="xs" c="dimmed">Succeeded</Text>
                        <Text fw={600} c="green">{Math.round(runs[i]! * rates[i]! / 100)}</Text>
                      </div>
                      <div>
                        <Text size="xs" c="dimmed">Failed</Text>
                        <Text fw={600} c="red">{runs[i]! - Math.round(runs[i]! * rates[i]! / 100)}</Text>
                      </div>
                    </Group>
                  </Stack>
                </Paper>
              </Grid.Col>
            );
          })}
        </Grid>
      </Container>
    </MantineProvider>
  ),
};

'use client';

import { runnerColor, runnerLabel } from '@/components/ui/cells/runner';
import { Badge, Button, Group, Paper, SimpleGrid, Text, ThemeIcon, Title } from '@mantine/core';
import { HiOutlineFastForward, HiOutlineStop, HiOutlineTerminal } from 'react-icons/hi';
import type { ReactNode } from 'react';
import type { Run } from '@/types';

export interface RunHeroSummaryItem {
  label: string;
  value: ReactNode;
  icon: ReactNode;
  color?: string;
}

interface RunHeroHeaderProps {
  run: Run;
  statusColor: string;
  statusLabel: string;
  statusCssKey: string;
  isLive: boolean;
  isMutating: boolean;
  summaryItems: RunHeroSummaryItem[];
  onRunAgain: () => void;
  onStop: () => void;
}

export function RunHeroHeader({
  run,
  statusColor,
  statusLabel,
  statusCssKey,
  isLive,
  isMutating,
  summaryItems,
  onRunAgain,
  onStop,
}: RunHeroHeaderProps) {
  return (
    <Paper
      withBorder
      p="lg"
      radius="xl"
      className="relative overflow-hidden border-[var(--color-brand-100)] dark:border-line bg-surface shadow-sm"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-[radial-gradient(circle_at_top_right,_rgba(52,71,170,0.14),_transparent_55%)] dark:bg-[radial-gradient(circle_at_top_right,_rgba(52,71,170,0.2),_transparent_55%)]"
      />

      <div className="relative">
        <Group justify="space-between" align="flex-start" wrap="wrap" gap="md">
          <Group gap="sm" wrap="nowrap" className="flex-1 min-w-0 items-start">
            <ThemeIcon size={42} radius="xl" variant="light" color="violet" className="mt-1">
              <HiOutlineTerminal size={20} />
            </ThemeIcon>
            <div className="flex-1 min-w-0">
              <Text size="xs" fw={700} tt="uppercase" c="dimmed" className="tracking-[0.18em]">
                Run detail
              </Text>
              <Title
                order={2}
                style={{
                  fontFamily: 'var(--font-display-loaded, var(--font-display))',
                  letterSpacing: '-0.02em',
                }}
                className="break-words"
              >
                {run.name}
              </Title>
              <Group gap="xs" mt={8} align="center">
                <Badge
                  size="sm"
                  variant="light"
                  radius="sm"
                  style={{
                    color:           `var(--color-status-${statusCssKey}-text)`,
                    backgroundColor: `var(--color-status-${statusCssKey}-bg)`,
                    borderColor:     `var(--color-status-${statusCssKey}-border)`,
                  }}
                  leftSection={
                    isLive ? (
                      <span
                        className="inline-flex h-1.5 w-1.5 rounded-full motion-safe:animate-pulse"
                        style={{ backgroundColor: 'currentColor' }}
                        aria-hidden
                      />
                    ) : undefined
                  }
                >
                  {statusLabel}
                </Badge>
                {run.play && (
                  <Badge size="sm" color="violet" variant="subtle" radius="sm">
                    Play {run.play}
                  </Badge>
                )}
                {run.execution_target && (
                  <Badge
                    size="sm"
                    color={runnerColor(run.execution_target)}
                    variant="subtle"
                    radius="sm"
                    // A runner's name is the user's identifier; keep its case.
                    tt={run.runner_name ? 'none' : undefined}
                  >
                    {runnerLabel(run.execution_target, run.runner_name)}
                  </Badge>
                )}
                {isLive && (
                  <Badge size="sm" color="green" variant="dot" radius="sm">
                    Live updates
                  </Badge>
                )}
              </Group>
              <div aria-live="polite" aria-atomic="true" className="sr-only">
                Run status: {statusLabel}
              </div>
            </div>
          </Group>

          <Group gap="xs" wrap="nowrap" className="flex-shrink-0">
            {run.play && (
              <Button
                leftSection={<HiOutlineFastForward size={14} />}
                variant="filled"
                color="violet"
                size="sm"
                onClick={onRunAgain}
                loading={isMutating}
              >
                Re-run
              </Button>
            )}
            {isLive && (
              <Button
                leftSection={<HiOutlineStop size={14} />}
                variant="light"
                color="orange"
                size="sm"
                onClick={onStop}
                disabled={isMutating}
              >
                Stop
              </Button>
            )}
          </Group>
        </Group>

        <SimpleGrid cols={{ base: 1, sm: 2, xl: 4 }} spacing="sm" mt="lg">
          {summaryItems.map((item) => (
            <Paper
              key={item.label}
              withBorder
              radius="lg"
              p="sm"
              className="border-line bg-[color-mix(in_srgb,var(--bg-surface)_85%,transparent)] backdrop-blur-sm"
            >
              <Group gap="sm" wrap="nowrap" align="flex-start">
                <ThemeIcon size={34} radius="md" variant="light" color={item.color ?? 'violet'}>
                  {item.icon}
                </ThemeIcon>
                <div className="min-w-0 flex-1">
                  <Text size="xs" fw={700} tt="uppercase" c="dimmed" className="tracking-[0.14em]">
                    {item.label}
                  </Text>
                  <Text component="div" fw={600} size="sm" mt={2} className="whitespace-pre-wrap break-words leading-snug">
                    {item.value}
                  </Text>
                </div>
              </Group>
            </Paper>
          ))}
        </SimpleGrid>
      </div>
    </Paper>
  );
}

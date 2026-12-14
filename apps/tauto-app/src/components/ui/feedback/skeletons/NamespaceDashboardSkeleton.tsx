import { Container, Group, Paper, SimpleGrid, Skeleton, Stack } from '@mantine/core';
import BillingQuickStatsSkeleton from './BillingQuickStatsSkeleton';

export function StatCardSkeleton() {
  return (
    <Paper withBorder radius="md" p="md" aria-hidden>
      <Group gap="sm" wrap="nowrap" justify="space-between" align="flex-start">
        <Stack gap={6} style={{ flex: 1, minWidth: 0 }}>
          <Skeleton height={10} width="60%" radius="sm" />
          <Skeleton height={20} width="40%" radius="sm" />
        </Stack>
        <Skeleton height={38} width={38} radius="md" />
      </Group>
    </Paper>
  );
}

/**
 * Route-level fallback for the namespace dashboard's statistics Suspense
 * boundary. Shape-matches StatisticsPanel (banner, billing strip, run health
 * card with a ring + 3 stat cards, a 6-card resource grid, and the trend
 * chart) so nothing reflows once real data streams in.
 *
 * `showBilling` mirrors the permission check the page already made before
 * choosing this fallback — a user without billing:r (or with billing
 * disabled) never gets billing:r-shaped content, so the skeleton shouldn't
 * promise it either.
 */
export default function NamespaceDashboardSkeleton({ showBilling = false }: { showBilling?: boolean }) {
  return (
    <Container size="xl" className="py-6" aria-live="polite">
      <Stack gap="xl">
        {/* Banner */}
        <Paper withBorder radius="lg" p="xl" aria-hidden>
          <Stack gap="md">
            <Skeleton height={10} width={160} radius="sm" />
            <Group justify="space-between" align="flex-start" wrap="wrap">
              <Group gap="md" align="center" wrap="nowrap">
                <Skeleton height={52} width={52} radius="lg" />
                <Stack gap={6}>
                  <Skeleton height={22} width={220} radius="sm" />
                  <Skeleton height={12} width={280} radius="sm" />
                </Stack>
              </Group>
              <Skeleton height={32} width={120} radius="md" />
            </Group>
          </Stack>
        </Paper>

        {/* Billing — StatisticsPanel renders this slot directly after the banner */}
        {showBilling && <BillingQuickStatsSkeleton />}

        {/* Run health */}
        <Stack gap="sm">
          <Skeleton height={10} width={140} radius="sm" />
          <Paper withBorder radius="lg" p="lg" aria-hidden>
            <Group align="center" gap="xl" wrap="wrap">
              <Group gap="md" wrap="nowrap">
                <Skeleton height={132} width={132} circle />
                <Stack gap={6}>
                  <Skeleton height={14} width={100} radius="sm" />
                  <Skeleton height={10} width={160} radius="sm" />
                </Stack>
              </Group>
              <SimpleGrid cols={{ base: 1, xs: 3 }} spacing="sm" className="flex-1 min-w-[280px]">
                <StatCardSkeleton />
                <StatCardSkeleton />
                <StatCardSkeleton />
              </SimpleGrid>
            </Group>
          </Paper>
        </Stack>

        {/* Resource inventory */}
        <Stack gap="sm">
          <Group justify="space-between" align="baseline">
            <Skeleton height={10} width={90} radius="sm" />
            <Skeleton height={10} width={110} radius="sm" />
          </Group>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <StatCardSkeleton key={i} />
            ))}
          </div>
        </Stack>

        {/* Daily run trend */}
        <Paper p="xl" radius="lg" withBorder aria-hidden>
          <Stack gap="md">
            <Group justify="space-between" align="flex-end" wrap="wrap" gap="sm">
              <Stack gap={4}>
                <Skeleton height={16} width={160} radius="sm" />
                <Skeleton height={10} width={220} radius="sm" />
              </Stack>
              <Skeleton height={28} width={180} radius="md" />
            </Group>
            <Skeleton height={260} radius="md" />
          </Stack>
        </Paper>
      </Stack>
    </Container>
  );
}

import { Group, SimpleGrid, Skeleton, Stack } from '@mantine/core';
import { StatCardSkeleton } from './NamespaceDashboardSkeleton';

/**
 * Fallback for the namespace dashboard's billing Suspense slot, shape-matched
 * to BillingQuickStats (label + link row, 4 stat cards). Only shown while
 * BillingContent resolves whether billing applies at all — if it resolves to
 * null (disabled, no permission, not configured) this never renders.
 */
export default function BillingQuickStatsSkeleton() {
  return (
    <Stack gap="sm" aria-hidden>
      <Group justify="space-between" align="baseline">
        <Skeleton height={10} width={140} radius="sm" />
        <Skeleton height={10} width={80} radius="sm" />
      </Group>
      <SimpleGrid cols={{ base: 1, sm: 2, lg: 4 }} spacing="md">
        <StatCardSkeleton />
        <StatCardSkeleton />
        <StatCardSkeleton />
        <StatCardSkeleton />
      </SimpleGrid>
    </Stack>
  );
}

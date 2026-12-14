import { Container, Stack, Paper, Skeleton, Group, SimpleGrid, Text } from '@mantine/core';

// Mirrors WorkspaceSectionNav's item shape (15px icon + label, rail line on
// the left) rather than an icon-only rail — the real nav always renders
// icon+text, it never collapses to icons alone.
function NavItemSkeleton({ width }: { width: number }) {
  return (
    <Group gap={10} py={7} pl={16} wrap="nowrap" aria-hidden>
      <Skeleton height={15} width={15} radius="sm" />
      <Skeleton height={12} width={width} radius="sm" />
    </Group>
  );
}

// Widths vary to avoid a wall of identical bars — roughly matches the real
// section labels (Overview, Payment Methods, Usage This Period, Spending
// Limit, ...).
const NAV_LABEL_WIDTHS = [70, 110, 120, 95, 115, 90, 100, 85];

function NavSkeleton() {
  return (
    <div
      className="hidden lg:block"
      style={{ width: 175, flexShrink: 0, paddingRight: 4, paddingTop: 4 }}
      aria-hidden
    >
      <div style={{ position: 'relative' }}>
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 4,
            bottom: 4,
            width: 3,
            borderRadius: 4,
            backgroundColor: 'var(--border-default)',
          }}
        />
        <Stack gap={0}>
          {NAV_LABEL_WIDTHS.map((width, i) => (
            <NavItemSkeleton key={i} width={width} />
          ))}
        </Stack>
      </div>
    </div>
  );
}

// Matches BillingHeroSection: icon tile + eyebrow/title/status badge on the
// left, card-on-file badge on the right.
function HeroSkeleton() {
  return (
    <Paper withBorder p="lg" radius="xl" aria-hidden>
      <Group justify="space-between" align="flex-start" wrap="wrap" gap="md">
        <Group gap="sm" wrap="nowrap" className="flex-1 min-w-0 items-start">
          <Skeleton height={42} width={42} radius="xl" />
          <Stack gap={6} style={{ minWidth: 0 }}>
            <Text style={{ display: 'none' }}>Loading billing</Text>
            <Skeleton height={10} width={60} radius="sm" />
            <Skeleton height={22} width={180} radius="sm" />
            <Skeleton height={20} width={70} radius="sm" mt={2} />
            <Skeleton height={12} width={320} radius="sm" mt={4} />
          </Stack>
        </Group>
        <Skeleton height={28} width={130} radius="sm" />
      </Group>
    </Paper>
  );
}

// Matches CollapsibleSection's header: icon tile + title/description + chevron.
function SectionHeaderRow() {
  return (
    <Group justify="space-between" align="flex-start" gap="md" aria-hidden>
      <Group gap="sm" align="flex-start" wrap="nowrap">
        <Skeleton height={28} width={28} radius="md" />
        <Stack gap={4} style={{ minWidth: 0 }}>
          <Skeleton height={14} width={150} radius="sm" />
          <Skeleton height={10} width={260} radius="sm" />
        </Stack>
      </Group>
      <Skeleton height={16} width={16} radius="sm" />
    </Group>
  );
}

function CollapsedSectionSkeleton() {
  return (
    <Paper withBorder radius="lg" p="lg" aria-hidden>
      <SectionHeaderRow />
    </Paper>
  );
}

// Matches PaymentMethodRow: icon + brand/last4 + expiry, plus the "Add
// another card" button beneath.
function PaymentMethodsSectionSkeleton() {
  return (
    <Paper withBorder radius="lg" p="lg" aria-hidden>
      <SectionHeaderRow />
      <Stack gap="sm" mt="md">
        <Paper withBorder radius="md" p="sm">
          <Group gap="sm" wrap="nowrap">
            <Skeleton height={36} width={36} radius="md" />
            <Stack gap={4}>
              <Skeleton height={12} width={150} radius="sm" />
              <Skeleton height={10} width={90} radius="sm" />
            </Stack>
          </Group>
        </Paper>
        <Skeleton height={32} width={160} radius="md" />
      </Stack>
    </Paper>
  );
}

// Matches UsageMeterTile: label/value/hint on the left, icon tile on the right.
function UsageMeterTileSkeleton() {
  return (
    <Paper withBorder radius="md" p="md" aria-hidden>
      <Group justify="space-between" align="flex-start" wrap="nowrap">
        <Stack gap={6}>
          <Skeleton height={10} width={100} radius="sm" />
          <Skeleton height={24} width={50} radius="sm" />
          <Skeleton height={10} width={80} radius="sm" />
        </Stack>
        <Skeleton height={38} width={38} radius="md" />
      </Group>
    </Paper>
  );
}

// Matches BillingUsageStats: "Usage Summary" heading + date range, the
// refresh-cadence note, the all-runs/billed reconciliation card, and the
// three usage-meter tiles.
function UsageSectionSkeleton() {
  return (
    <Paper withBorder radius="lg" p="lg" aria-hidden>
      <SectionHeaderRow />
      <Stack gap="sm" mt="md">
        <Group justify="space-between">
          <Skeleton height={14} width={110} radius="sm" />
          <Skeleton height={10} width={140} radius="sm" />
        </Group>
        <Skeleton height={10} width="85%" radius="sm" />
        <Skeleton height={56} radius="md" />
        <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
          <UsageMeterTileSkeleton />
          <UsageMeterTileSkeleton />
          <UsageMeterTileSkeleton />
        </SimpleGrid>
      </Stack>
    </Paper>
  );
}

/**
 * Route-level loading fallback for the billing page. Mirrors
 * SectionNavPage's shape (sticky nav + stacked cards) and BillingDashboard's
 * actual sections: the hero, the two sections open by default (Payment
 * Methods, Usage This Period) with their real card shapes, and the
 * collapsed headers for the rest (Spending Limit, How Billing Works, Cost
 * Insights, Billing History, Subscription).
 *
 * Spending Limit is drawn collapsed even though the real section opens itself
 * when the cap is blocking plays: that depends on account state this fallback
 * renders before knowing. A collapsed header that then expands is a smaller
 * lie than an expanded card that collapses.
 */
export default function BillingPageSkeleton() {
  const collapsedCount = 5;

  return (
    <Container fluid py="xl" px="md" style={{ maxWidth: 1920, marginInline: 'auto' }} aria-live="polite">
      <div className="flex items-start gap-6">
        <NavSkeleton />
        <Stack gap="lg" className="flex-1 min-w-0">
          <HeroSkeleton />
          <PaymentMethodsSectionSkeleton />
          <UsageSectionSkeleton />
          {Array.from({ length: collapsedCount }).map((_, i) => (
            <CollapsedSectionSkeleton key={i} />
          ))}
        </Stack>
      </div>
    </Container>
  );
}

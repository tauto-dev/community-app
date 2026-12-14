/**
 * Namespace Dashboard Page
 * Shows statistics and overview for the selected namespace.
 *
 * Uses React Suspense to stream the statistics section independently:
 * - The page shell renders immediately
 * - Statistics stream in once the API responds
 * - 403 (no statistics:r permission) gracefully shows an empty state
 *   instead of redirecting the user to the access-denied page
 */

import type { Metadata } from 'next';
import { Suspense } from 'react';
import NamespaceTracker from '@/components/features/namespace/NamespaceTracker';
import StatisticsPanel from '@/components/features/namespace/StatisticsPanel';
import ForbiddenResource from '@/components/ui/feedback/ForbiddenResource';
import NamespaceDashboardSkeleton from '@/components/ui/feedback/skeletons/NamespaceDashboardSkeleton';
import BillingQuickStatsSkeleton from '@/components/ui/feedback/skeletons/BillingQuickStatsSkeleton';
import { getTenantStatistics } from '@/server/services/api.service';
import { ForbiddenError } from '@/lib/api/errors';
import { getSSOStatus, BillingQuickStats } from '@/edition';
import { getBillingSummary } from '@/edition/server';
import { getWorkspaceBranding } from '@/server/services/branding.service';
import { getWorkspaceCapabilities } from '@/server/services/workspace-capabilities.service';
import { getApiConfig } from '@/lib/api/root-config';
import { Container } from '@mantine/core';
import { cookies } from 'next/headers';
import { config } from '@/config/app.config';
import { McpHint } from '@/components/features/mcp/McpHint';

export const metadata: Metadata = { title: 'Dashboard' };

interface PageProps {
  params: Promise<{ namespace: string }>;
}

export default async function NamespaceDashboard({ params }: PageProps) {
  const { namespace } = await params;

  // Both calls are already-cached lookups the namespace layout made moments
  // ago (getApiConfig via Next's fetch cache, getWorkspaceCapabilities via
  // the React.cache-wrapped profile fetch) — resolving them here costs no
  // extra round trip, and lets the skeleton only reserve billing space for
  // users who can actually see it.
  const [{ billing_enabled }, capabilities] = await Promise.all([
    getApiConfig(),
    getWorkspaceCapabilities(namespace),
  ]);
  const canViewBilling = billing_enabled && capabilities.billing.read.allowed;
  const showMcpHint = !(await cookies()).get(config.auth.cookieNames.mcpHintDismissed);

  return (
    <>
      <NamespaceTracker namespace={namespace} />
      {showMcpHint && (
        <Container size="xl" className="pt-6">
          <McpHint />
        </Container>
      )}
      {/* Stream statistics independently — page shell is immediate.
          Billing rides along as a JSX slot carrying its own Suspense boundary:
          passing the element (rather than awaiting it here) keeps the two
          fetches independent, and StatisticsContent renders the slot on every
          branch so a user holding billing:r but not statistics:r still sees it. */}
      <Suspense fallback={<NamespaceDashboardSkeleton showBilling={canViewBilling} />}>
        <StatisticsContent
          namespace={namespace}
          billingSlot={
            canViewBilling ? (
              <Suspense fallback={<BillingQuickStatsSkeleton />}>
                <BillingContent namespace={namespace} />
              </Suspense>
            ) : null
          }
        />
      </Suspense>
    </>
  );
}

/**
 * Async server component that fetches statistics.
 * Wrapped in Suspense above — renders once data is ready.
 * If the user lacks statistics:r permission (403) → renders StatisticsPanel
 * with stats=undefined (shows "Statistics unavailable" empty state).
 * SSO redirect errors are re-thrown so the gate still fires correctly.
 */
async function StatisticsContent({
  namespace,
  billingSlot,
}: {
  namespace: string;
  billingSlot: React.ReactNode;
}) {
  // Cached: the layout already fetched it for the header.
  const displayName = (await getWorkspaceBranding(namespace))?.displayName;
  const ssoStatus = await getSSOStatus(namespace);
  if (ssoStatus.sso_enforced && !ssoStatus.sso_verified) {
    return <StatisticsPanel namespace={namespace} displayName={displayName} stats={undefined} billingSlot={billingSlot} />;
  }

  const today = new Date();
  const thirtyDaysAgo = new Date(today);
  thirtyDaysAgo.setDate(today.getDate() - 30);
  const filters = {
    from_date: thirtyDaysAgo.toISOString().slice(0, 10),
    to_date: today.toISOString().slice(0, 10),
  };

  try {
    const stats = await getTenantStatistics(namespace, filters);
    return <StatisticsPanel namespace={namespace} displayName={displayName} stats={stats} billingSlot={billingSlot} />;
  } catch (err) {
    if (err instanceof ForbiddenError) {
      return (
        <>
          <ForbiddenResource resource="statistics" namespace={namespace} requiredPermission="statistics:r" />
          <Container size="xl" className="pb-6">{billingSlot}</Container>
        </>
      );
    }
    throw err;
  }
}

/**
 * Async server component for the billing strip. Gated three ways, in order of
 * cost: the global feature flag, then `billing:r` on the caller's namespace
 * role, then whether the namespace has a billing row at all.
 */
async function BillingContent({ namespace }: { namespace: string }) {
  const { billing_enabled } = await getApiConfig();
  if (!billing_enabled) return null;

  // Silent, not a ForbiddenResource block: this strip now sits directly under
  // the banner, so a denial notice here would push the whole dashboard down for
  // every operator without billing:r. Billing is opt-in extra context.
  const capabilities = await getWorkspaceCapabilities(namespace);
  if (!capabilities.billing.read.allowed) return null;

  // Null means billing was never configured for this namespace (the API
  // returns null rather than creating the row and starting a trial clock), or
  // the fetch failed. Either way the namespace-entry banner already prompts
  // for setup, so a second empty card here would only nag.
  const summary = await getBillingSummary(namespace);
  if (!summary) return null;

  return <BillingQuickStats namespace={namespace} summary={summary} />;
}


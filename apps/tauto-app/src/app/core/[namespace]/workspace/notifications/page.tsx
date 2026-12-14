import type { Metadata } from "next";
import { Container } from "@mantine/core";
import NotificationsPanel from "@/components/features/notifications/NotificationsPanel";
import { ErrorBoundary } from "@/components/ui/feedback/ErrorBoundary";
import ForbiddenResource from "@/components/ui/feedback/ForbiddenResource";
import { getApiConfig } from "@/lib/api/root-config";
import { isCommunity } from "@/lib/edition";
import { getNotificationTargets, getPlays } from "@/server/services/api.service";

export const metadata: Metadata = { title: "Notifications" };

export default async function NotificationsPage({ params }: { params: Promise<{ namespace: string }> }) {
  const { namespace } = await params;
  const community = isCommunity(await getApiConfig());
  const [targets, plays] = await Promise.all([
    getNotificationTargets(namespace),
    getPlays(namespace, { page_size: 100 }).then((r) => r.items.map((p) => p.name)),
  ]);

  return (
    <ErrorBoundary>
      <Container size="lg" py="md">
        {targets === null ? (
          <ForbiddenResource resource="notifications" namespace={namespace} requiredPermission="notifications:r" />
        ) : (
          <NotificationsPanel namespace={namespace} targets={targets} plays={plays} community={community} />
        )}
      </Container>
    </ErrorBoundary>
  );
}

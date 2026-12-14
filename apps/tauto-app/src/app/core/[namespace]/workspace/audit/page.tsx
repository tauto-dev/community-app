import type { Metadata } from "next";
import { Container } from "@mantine/core";
import AuditLogPanel, { type AuditFilters } from "@/components/features/audit/AuditLogPanel";
import { ErrorBoundary } from "@/components/ui/feedback/ErrorBoundary";
import ForbiddenResource from "@/components/ui/feedback/ForbiddenResource";
import { getAuditEvents } from "@/server/services/api.service";

export const metadata: Metadata = { title: "Audit log" };

const PAGE_SIZE = 50;

export default async function AuditPage({
  params,
  searchParams,
}: {
  params: Promise<{ namespace: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const { namespace } = await params;
  const query = await searchParams;
  const filters: AuditFilters = {
    actor: query.actor || undefined,
    action: query.action || undefined,
    resource_type: query.resource_type || undefined,
    search: query.search || undefined,
  };
  const page = Math.max(1, Number(query.page) || 1);
  const result = await getAuditEvents(namespace, { ...filters, page, page_size: PAGE_SIZE });
  const total = result?.meta?.total_count ?? 0;

  return (
    <ErrorBoundary>
      <Container size="xl" py="md">
        {result === null ? (
          <ForbiddenResource resource="security" namespace={namespace} requiredPermission="security:r" />
        ) : (
          <AuditLogPanel
            namespace={namespace}
            events={result.items}
            filters={filters}
            page={page}
            totalPages={Math.max(1, Math.ceil(total / PAGE_SIZE))}
            total={total}
          />
        )}
      </Container>
    </ErrorBoundary>
  );
}

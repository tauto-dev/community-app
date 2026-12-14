import { ReactNode } from "react";
import { ErrorBoundary } from "@/components/ui/feedback/ErrorBoundary";
import { NamespaceProvider } from "@/contexts/NamespaceContext";
import { InvitationProvider } from "@/contexts/InvitationContext";
import { ResourceViewProvider } from "@/contexts/ResourceViewContext";
import { TableColumnsProvider } from "@/contexts/TableColumnsContext";
import { requireAuth } from "@/lib/auth/validation";
import { AccentSync } from "@/components/features/account/AccentSync";
import { getNamespaces, getInvitations, getUserPreferences, getAccentPreference, getResourceViewPreference } from "@/server/services/api.service";

/**
 * Core layout: Fetches namespaces and invitations for all nested routes.
 * Revalidate every 60 seconds to avoid stale data while preventing
 * unnecessary refetches that could cause infinite loading loops.
 */
export const revalidate = 60;

export default async function CoreLayout({
  children,
  modal,
}: Readonly<{
  children: ReactNode;
  modal: ReactNode;
}>) {
  // Require authentication
  await requireAuth();

  // Fetch data in parallel
  const [namespaces, invitations, tableColumns, accent, resourceView] = await Promise.all([
    getNamespaces(),
    getInvitations(),
    getUserPreferences(),
    getAccentPreference(),
    getResourceViewPreference(),
  ]);

  const now = Date.now();
  const pendingInvitationsCount = Array.isArray(invitations)
    ? invitations.filter((inv: any) => {
        const expiresAt = inv?.expires_at ? new Date(inv.expires_at).getTime() : null;
        return expiresAt === null || Number.isNaN(expiresAt) || expiresAt > now;
      }).length
    : 0;

  return (
    <ErrorBoundary>
      <AccentSync accent={accent} />
      <InvitationProvider pendingInvitationsCount={pendingInvitationsCount}>
        <NamespaceProvider namespaces={namespaces}>
          <TableColumnsProvider initial={tableColumns}>
            <ResourceViewProvider initial={resourceView}>
              {children}
              {modal}
            </ResourceViewProvider>
          </TableColumnsProvider>
        </NamespaceProvider>
      </InvitationProvider>
    </ErrorBoundary>
  );
}

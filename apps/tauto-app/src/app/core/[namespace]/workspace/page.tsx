import NamespaceManagement from "@/components/features/namespace/NamespaceManagement";
import {
  getNamespaceUsers,
  getRoles,
  getSSOConnections,
  getPendingInvitations,
  getRunners,
  getDepartureCheck,
} from "@/server/services/api.service";
import { settle } from "@/lib/api/settle";
import { ErrorBoundary } from "@/components/ui/feedback/ErrorBoundary";
import type { Invitation } from "@/types";
import { getWorkspaceCapabilities } from "@/server/services/workspace-capabilities.service";
import { getNamespaceSettings } from "@/server/actions/namespace.actions";
import { getWorkspaceBranding } from "@/server/services/branding.service";
import { getSSOStatus } from "@/edition";
import { getMyNamespaceRoleNames } from "@/lib/auth/namespace-permissions";

interface NamespacePageProps {
  params: Promise<{ namespace: string }>;
}

export default async function NamespacePage({ params }: NamespacePageProps) {
  const { namespace } = await params;

  const [
    users,
    roles,
    ssoConnections,
    invitations,
    runners,
    capabilities,
    namespaceSettings,
    ssoStatus,
    myRoles,
    departureCheck,
    branding,
  ] = await Promise.all([
    settle(() => getNamespaceUsers(namespace).then((r) => r.items)),
    settle(() => getRoles(namespace).then((r) => r.items)),
    settle(() => getSSOConnections(namespace)),
    settle(() => getPendingInvitations<Invitation>(namespace).then((r) => r.items)),
    settle(() => getRunners(namespace)),
    getWorkspaceCapabilities(namespace),
    getNamespaceSettings(namespace).catch(() => null),
    getSSOStatus(namespace).catch(() => null),
    // Already resolved by getWorkspaceCapabilities above — React.cache dedupes
    // the underlying profile fetch, so this costs no extra round-trip.
    getMyNamespaceRoleNames(namespace),
    getDepartureCheck(namespace),
    getWorkspaceBranding(namespace),
  ]);

  const transformedUsers = (users ?? []).map((user) => ({
    ...user,
    roles: Array.isArray(user.roles)
      ? user.roles.map((role: string | { name: string; description?: string }) =>
          typeof role === "string" ? { name: role, description: "" } : role
        )
      : [],
  }));

  return (
    <ErrorBoundary>
      <NamespaceManagement
        namespace={namespace}
        users={transformedUsers}
        roles={roles ?? []}
        ssoConnections={ssoConnections ?? []}
        invitations={invitations ?? []}
        runners={runners ?? undefined}
        capabilities={capabilities}
        namespaceSettings={namespaceSettings ?? { require_2fa: false, display_name: null, has_logo: false, logo_version: null }}
        ssoTokenLifetime={ssoStatus?.token_lifetime_seconds ?? null}
        myRoles={myRoles}
        departureCheck={departureCheck}
        branding={branding}
      />
    </ErrorBoundary>
  );
}

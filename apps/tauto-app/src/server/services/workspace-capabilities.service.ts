import { getNamespacePermissionMap, type NamespacePermissionMap } from '@/lib/auth/namespace-permissions';
import type { CapabilityState, WorkspaceCapabilities } from '@/types';
import { redirect } from 'next/navigation';
import { getApiConfig } from '@/lib/api/root-config';
import { isCommunity } from '@/lib/edition';
import { ROUTES } from '@/config/constants';

function hasPermission(
  permissions: NamespacePermissionMap,
  resource: string,
  action: 'r' | 'w' | 'd'
): boolean {
  return (permissions[resource] ?? '').includes(action);
}

function hasAnyPermission(
  permissions: NamespacePermissionMap,
  resources: string[],
  action: 'r' | 'w' | 'd'
): boolean {
  return resources.some((resource) => hasPermission(permissions, resource, action));
}

function capability(allowed: boolean, reason: string): CapabilityState {
  if (allowed) return { allowed: true };
  return { allowed: false, reason };
}

const COMMUNITY_REASON = 'Not available in the community edition.';

export function resolveWorkspaceCapabilities(
  permissions: NamespacePermissionMap,
  community = false
): WorkspaceCapabilities {
  const unavailable: CapabilityState = { ...capability(false, COMMUNITY_REASON), unavailable: true };
  const canReadUsers = hasPermission(permissions, 'namespace_users', 'r');
  const canWriteUsers = hasPermission(permissions, 'namespace_users', 'w');
  const canReadRoles = hasPermission(permissions, 'roles', 'r');
  const canWriteRoles = hasPermission(permissions, 'roles', 'w');
  const canDeleteNamespace = hasPermission(permissions, 'namespace', 'd');
  const canReadSSO = hasPermission(permissions, 'sso', 'r');
  const canWriteSSO = hasPermission(permissions, 'sso', 'w');
  const canReadStatistics = hasPermission(permissions, 'statistics', 'r');
  const canReadBilling = hasPermission(permissions, 'billing', 'r');
  const canWriteBilling = hasPermission(permissions, 'billing', 'w');
  // Removing a saved card is a DELETE on the billing API, so it demands the
  // delete flag rather than write — a `billing: "rw"` role can add and set a
  // default card but cannot detach one.
  const canDeleteBilling = hasPermission(permissions, 'billing', 'd');
  // security:w → can toggle namespace-level TOTP enforcement (PATCH /api/v1/security)
  // security:r is not needed to read settings (any namespace member can GET /api/v1/security)
  // but `canReadSecurity` is kept for future read-gated UI sections
  const canReadSecurity = hasAnyPermission(permissions, ['security', 'namespace'], 'r');
  const canWriteSecurity = hasAnyPermission(permissions, ['security', 'namespace'], 'w');

  // Kubernetes capabilities are intentionally independent from SSO and namespace write.
  const canReadKubernetes = hasAnyPermission(permissions, ['cluster', 'kubernetes'], 'r');
  const canWriteKubernetes = hasAnyPermission(permissions, ['cluster', 'kubernetes'], 'w');

  return {
    namespace: {
      delete: community ? unavailable : capability(canDeleteNamespace, 'Requires namespace delete permission.'),
      leave: community ? unavailable : { allowed: true },
    },
    users: {
      read: capability(canReadUsers, 'Requires namespace users read permission.'),
      write: capability(canWriteUsers, 'Requires namespace users write permission.'),
    },
    roles: {
      read: capability(canReadRoles, 'Requires roles read permission.'),
      write: capability(canWriteRoles, 'Requires roles write permission.'),
    },
    invitations: {
      read: capability(canReadUsers, 'Requires namespace users read permission.'),
      write: capability(canWriteUsers, 'Requires namespace users write permission.'),
    },
    sso: {
      read: community ? unavailable : capability(canReadSSO, 'Requires SSO read permission.'),
      write: community ? unavailable : capability(canWriteSSO, 'Requires SSO write permission.'),
    },
    kubernetes: {
      read: community ? unavailable : capability(canReadKubernetes, 'Requires kubernetes or cluster read permission.'),
      write: community ? unavailable : capability(canWriteKubernetes, 'Requires kubernetes or cluster write permission.'),
    },
    security: {
      read: capability(canReadSecurity, 'Requires security or namespace read permission.'),
      write: capability(canWriteSecurity, 'Requires security or namespace write permission.'),
    },
    statistics: {
      read: capability(canReadStatistics, 'Requires statistics read permission.'),
    },
    billing: {
      read: community ? unavailable : capability(canReadBilling, 'Requires billing read permission.'),
      write: community ? unavailable : capability(canWriteBilling, 'Requires billing write permission.'),
      delete: community ? unavailable : capability(canDeleteBilling, 'Requires billing delete permission.'),
    },
  };
}

export async function getWorkspaceCapabilities(namespace: string): Promise<WorkspaceCapabilities> {
  const [permissions, apiConfig] = await Promise.all([
    getNamespacePermissionMap(namespace),
    getApiConfig(),
  ]);
  return resolveWorkspaceCapabilities(permissions, isCommunity(apiConfig));
}

/**
 * Guard for Kubernetes routes: redirects to the workspace home when the current user
 * lacks kubernetes/cluster read permission. Centralizes the check shared by the cluster
 * panel and the create modal so it lives in exactly one place.
 */
export async function requireKubernetesRead(namespace: string): Promise<void> {
  const capabilities = await getWorkspaceCapabilities(namespace);
  if (!capabilities.kubernetes.read.allowed) {
    redirect(ROUTES.workspace(namespace));
  }
}

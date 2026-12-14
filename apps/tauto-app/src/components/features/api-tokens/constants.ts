/**
 * Shared constants and utilities for API token components
 */

import type { GranularPermissions, PermissionAction } from '@/types/api-token.types';
import type { PermissionsMap } from '@/components/ui/forms/permissions/types';

/** System permissions that are always added by the backend and hidden from users */
export const HIDDEN_PERMISSIONS = ['blueprints', 'namespace'];

/** Human-readable names for permission resources */
export const PERMISSION_DISPLAY_NAMES: Record<string, string> = {
  projects: 'Projects',
  credentials: 'Credentials',
  hosts: 'Hosts',
  inventories: 'Inventories',
  plays: 'Playbooks',
  runs: 'Runs',
  roles: 'IAM Roles',
  namespace_users: 'Users',
  statistics: 'Statistics',
};

/** Short labels for permission actions */
export const ACTION_LABELS: Record<PermissionAction, string> = {
  read: 'R',
  write: 'W',
  delete: 'D',
};

/**
 * Convert PermissionsMap (e.g., { projects: "rwd" }) to GranularPermissions
 * (e.g., { projects: ["read", "write", "delete"] })
 */
export function permissionsMapToGranular(map: PermissionsMap): GranularPermissions {
  const result: GranularPermissions = {};
  for (const [resource, flags] of Object.entries(map)) {
    if (!flags) continue;
    const actions: PermissionAction[] = [];
    if (flags.includes('r')) actions.push('read');
    if (flags.includes('w')) actions.push('write');
    if (flags.includes('d')) actions.push('delete');
    if (actions.length > 0) {
      result[resource] = actions;
    }
  }
  return result;
}

const ACTION_FLAGS: Record<PermissionAction, string> = { read: 'r', write: 'w', delete: 'd' };

/**
 * Inverse of permissionsMapToGranular, minus hidden resources — also the
 * matrix ceiling (`allowedFlags`) when given what the user may delegate.
 */
export function granularToPermissionsMap(permissions: GranularPermissions): PermissionsMap {
  return Object.fromEntries(
    Object.entries(permissions)
      .filter(([resource]) => !HIDDEN_PERMISSIONS.includes(resource))
      .map(([resource, actions]) => [resource, actions.map((action) => ACTION_FLAGS[action]).join('')])
  );
}

'use server';

import { cache } from 'react';
import { getMyNamespaceProfile } from '@/server/services/api.service';
import { isAuthenticated } from '@/lib/auth/session';

export type NamespacePermissionMap = Record<string, string>;

const FLAG_ORDER = ['r', 'w', 'd'] as const;

function normalizeFlags(value: unknown): string {
  if (typeof value !== 'string') return '';
  const set = new Set(value.split(''));
  return FLAG_ORDER.filter((flag) => set.has(flag)).join('');
}

function mergeFlags(currentFlags: string, nextFlags: string): string {
  const set = new Set(`${currentFlags}${nextFlags}`.split(''));
  return FLAG_ORDER.filter((flag) => set.has(flag)).join('');
}

function normalizeEndpoints(input: unknown): Record<string, string> {
  if (!input) return {};

  let data: unknown = input;
  if (typeof input === 'string') {
    try {
      data = JSON.parse(input);
    } catch {
      return {};
    }
  }

  if (!data || typeof data !== 'object') return {};

  const normalized: Record<string, string> = {};
  for (const [resource, permissionValue] of Object.entries(data as Record<string, unknown>)) {
    const flags = normalizeFlags(permissionValue);
    if (flags) normalized[resource] = flags;
  }

  return normalized;
}

/**
 * Fetch the current user's namespace profile, deduplicated per request via
 * React.cache — the layout and any server component calling this within the
 * same render will share a single network round-trip.
 */
const fetchMyProfile = cache(getMyNamespaceProfile);

export async function getNamespacePermissionMap(namespace: string): Promise<NamespacePermissionMap> {
  try {
    if (!(await isAuthenticated())) return {};

    const profile = await fetchMyProfile(namespace);
    if (!profile?.roles?.length) return {};

    const permissions: NamespacePermissionMap = {};

    for (const role of profile.roles) {
      const endpoints = normalizeEndpoints(role.endpoints);
      for (const [resource, flags] of Object.entries(endpoints)) {
        permissions[resource] = mergeFlags(permissions[resource] ?? '', flags);
      }
    }

    return permissions;
  } catch {
    return {};
  }
}

/**
 * Role names the current user holds in a namespace, for display.
 *
 * Shares `fetchMyProfile` with `getNamespacePermissionMap`, so a page that has
 * already resolved its capabilities pays nothing extra for this. Degrades to an
 * empty list rather than throwing — missing badges beat a dead page.
 */
export async function getMyNamespaceRoleNames(namespace: string): Promise<string[]> {
  try {
    if (!(await isAuthenticated())) return [];

    const profile = await fetchMyProfile(namespace);
    if (!profile?.roles?.length) return [];

    return profile.roles.flatMap((role) => (role.name ? [role.name] : []));
  } catch {
    return [];
  }
}

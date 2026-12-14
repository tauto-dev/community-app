/** Server-only data loader for workspace branding (kept out of the 'use server' actions file). */

import { cache } from 'react';
import { rootApi } from '@/lib/api/fetcher';
import { ROOT_API_ENDPOINTS } from '@/config/api-endpoints';
import { getSession } from '@/lib/auth/session';
import { brandingTag, type Branding } from '@/lib/branding';
import type { components } from '@/types/generated/root';

type Settings = components['schemas']['NamespaceSettingsResponse'];

const toBranding = (s: Settings): Branding => ({
  displayName: s.display_name ?? null,
  hasLogo: s.has_logo ?? false,
  logoVersion: s.logo_version ?? null,
});

/** Display name + logo version for the shell and the settings page (members only). */
export const getWorkspaceBranding = cache(async (namespace: string): Promise<Branding | null> => {
  const session = await getSession();
  if (!session.isAuthenticated) return null;
  try {
    const res = await rootApi.get<Settings>(ROOT_API_ENDPOINTS.NAMESPACE_SETTINGS(namespace), {
      next: { tags: [brandingTag(namespace)] },
    });
    return res.res ? toBranding(res.res) : null;
  } catch {
    return null;
  }
});

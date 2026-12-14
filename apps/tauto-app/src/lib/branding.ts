/** Workspace branding: shared limits and URLs. The API is the authority on every rule. */

import type { ApiPublicConfig } from '@/lib/api/root-config';
import { isCommunity } from '@/lib/edition';

export const LOGO_MAX_BYTES = 512 * 1024;
export const LOGO_TYPES = ['image/png', 'image/jpeg'];
export const DISPLAY_NAME_MAX = 64;

export interface Branding {
  displayName: string | null;
  hasLogo: boolean;
  logoVersion: string | null;
}

/** Same-origin logo URL (Next proxy); the version busts the browser cache on change. */
export function workspaceLogoUrl(namespace: string, version: string | null): string {
  const q = new URLSearchParams({ namespace });
  if (version) q.set('v', version);
  return `/api/v1/workspace-logo?${q}`;
}

export function instanceLogoUrl(version: string | null): string {
  return version ? `/api/v1/instance-logo?v=${encodeURIComponent(version)}` : '/api/v1/instance-logo';
}

/** Logo props for AppFrame and CenteredContainer; empty keeps the Tauto logo. */
export interface BrandLogo {
  logoSrc?: string;
  logoLabel?: string;
}

/** Inside a workspace (both editions): its uploaded logo. */
export function workspaceBrandLogo(namespace: string, branding: Branding | null): BrandLogo {
  if (!branding?.hasLogo) return {};
  return {
    logoSrc: workspaceLogoUrl(namespace, branding.logoVersion),
    logoLabel: `${branding.displayName || namespace} home`,
  };
}

/** Pages outside a workspace (sign-in, account): community only, its one workspace brands the instance. */
export function instanceBrandLogo(
  cfg: Pick<ApiPublicConfig, 'edition' | 'instance_name' | 'has_logo' | 'logo_version'>,
): BrandLogo {
  if (!isCommunity(cfg) || !cfg.has_logo) return {};
  return { logoSrc: instanceLogoUrl(cfg.logo_version ?? null), logoLabel: `${cfg.instance_name || 'Tauto'} home` };
}

/** Client-side hint only; returns an error message or null. */
export function checkLogoFile(file: { type: string; size: number }): string | null {
  if (!LOGO_TYPES.includes(file.type)) return 'Logo must be a PNG or JPEG image.';
  if (file.size > LOGO_MAX_BYTES) return `Logo must be at most ${LOGO_MAX_BYTES / 1024} KB.`;
  return null;
}

/** Cache tag of GET /api/v1/config, which carries the community instance's name and logo. */
export const API_CONFIG_TAG = 'api-config';

/** Cache tag of a workspace's branding fetch. */
export const brandingTag = (namespace: string) => `branding:${namespace}`;

/** Namespace slug shape: lowercase letters and digits (cloud) or a custom COMMUNITY_NAMESPACE; never `.` or `/`. */
export const NAMESPACE_SLUG = /^[a-z0-9][a-z0-9_-]{0,63}$/;

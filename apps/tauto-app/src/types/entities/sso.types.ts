/**
 * SSO Connection Types
 *
 * Corresponds to the SSOConnection model's `to_admin_dict()` response
 * from the tenant API at `/api/sso`.
 */

import type { components } from '@/types/generated/tenant';

type Tenant = components['schemas'];

// ── Auth-flow types (used by sso-auth.actions.ts and SSO gate pages) ─────────

export type SSOAuthProvider = Tenant['SSOPublicView'];

export type SSOStatus = Tenant['SSOStatusResponse'];

// ── Connection management types ───────────────────────────────────────────────

export type SSOProviderType = Tenant['SSOAdminView']['provider_type'];
export type RoleSyncMode = Tenant['SSOAdminView']['role_sync_mode'];

/**
 * SSO Connection as returned by the tenant API (admin view).
 * Secrets are never exposed; boolean flags indicate their presence.
 */
/** Admin view; `scim_base_url` is only present on GET /sso/{id}. */
export type SSOConnection = Tenant['SSOAdminView'] & Partial<Pick<Tenant['SSOConnectionDetail'], 'scim_base_url'>>;

/**
 * Response from POST /api/v1/sso/{id}/scim/token — the raw bearer token,
 * shown once and never retrievable again.
 */
export interface SSOScimTokenResponse {
  token: string;
}

/**
 * Form data for creating an SSO connection.
 */
export interface SSOConnectionFormData {
  name: string;
  provider_type: SSOProviderType;
  enabled: boolean;
  issuer_url?: string;
  client_id?: string;
  client_secret?: string;
  scopes: string;
  role_claim?: string;
  role_map?: string; // JSON string
  role_sync_mode: RoleSyncMode;
  auto_provision: boolean;
  enforce_sso: boolean;
}

/**
 * Test connection result returned by POST /api/sso/{id}/test.
 */
export interface SSOTestResult {
  success: boolean;
  issuer?: string;
  authorization_endpoint?: string;
  token_endpoint?: string;
  error?: string;
}

/**
 * Sync users result returned by POST /api/sso/{id}/sync-users.
 */
export type SSOSyncResult = Tenant['RoleSyncResult'];

/**
 * Summary returned inline by PATCH /api/sso/{id} when enabling with role mapping.
 */
export type SSOSyncSummary = Tenant['SyncSummary'];

/** A member linked to the namespace's IdP (the IdP's own id is never exposed). */
export type SSOIdentity = Tenant['SSOIdentityView'];
/** A SCIM seat; `claimed` once its member passed the SSO gate. */
export type ScimSeat = Tenant['ScimSeatView'];

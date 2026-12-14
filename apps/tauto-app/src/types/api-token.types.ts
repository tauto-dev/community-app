/**
 * API Token types
 * Types for API token management feature
 */

import { BaseEntity, WithDescription } from './common.types';

import type { components } from '@/types/generated/root';

type Root = components['schemas'];

/**
 * Permission actions
 */
export type PermissionAction = 'read' | 'write' | 'delete';

/**
 * Granular permissions object
 * Maps resource names to arrays of allowed actions
 */
export type GranularPermissions = Record<string, PermissionAction[]>;

/**
 * Namespace option for token selection
 */
export type NamespaceOption = Root['NamespaceRef'];

/**
 * API Token response from backend
 */
export type APIToken = Omit<Root['APITokenResponse'], 'permissions'> & {
  permissions: GranularPermissions;
  disableActions?: boolean;
};

/**
 * API Token creation response - includes the actual token
 */
export type APITokenCreateResponse = Omit<Root['APITokenCreateResponse'], 'permissions'> & {
  permissions: GranularPermissions;
};

/**
 * Form data for creating a new API token
 */
export interface APITokenFormData {
  name: string;
  description?: string;
  namespace_id: number;
  permissions: GranularPermissions;
  expires_in_days?: number;
}

/**
 * API Token management form props
 */
export interface APITokenFormProps {
  onSuccess?: (token?: APITokenCreateResponse) => void;
  onError?: (error: string) => void;
  availablePermissions: GranularPermissions;
  namespaces: NamespaceOption[];
}

/**
 * Available permissions for API tokens
 */
export interface PermissionsResponse {
  permissions: GranularPermissions;
}

/**
 * Namespaces response
 */
export interface NamespacesResponse {
  namespaces: NamespaceOption[];
}

/**
 * List response metadata
 */
export type ListMeta = Root['PageMeta'];

/**
 * API Token list response
 */
// APIToken, not the generated row: `permissions` is retyped (see APIToken above).
export type APITokenListResponse = Omit<Root['APITokenListResponse'], 'data'> & { data: APIToken[] };

/**
 * Token detail response
 */
export interface APITokenDetailResponse {
  data: APIToken;
}

/**
 * Message response from API
 */
export type MessageResponse = Root['MessageResponse'];

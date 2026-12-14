/**
 * API Token service
 * Handles API token CRUD operations
 * Server-side only - for use in Server Components and Server Actions
 */

import { fetchAPI } from './fetcher';
import { ROOT_API_ENDPOINTS } from '@/config/constants';
import type {
  APITokenCreateResponse,
  APITokenFormData,
  PermissionsResponse,
  NamespacesResponse,
  APITokenListResponse,
  APITokenDetailResponse,
  MessageResponse,
} from '@/types/api-token.types';

/**
 * Token API service for server-side operations
 * Uses fetchAPI for consistent authentication and error handling
 */
export const tokenApi = {
  /**
   * Get available permissions for API tokens
   */
  async getPermissions(namespaceId: number): Promise<PermissionsResponse> {
    const response = await fetchAPI<PermissionsResponse>(
      `${ROOT_API_ENDPOINTS.TOKENS.PERMISSIONS}?namespace_id=${namespaceId}`,
      { method: 'GET', api: 'root' }
    );
    return response.res;
  },

  /**
   * Get user's namespaces for token creation
   */
  async getNamespaces(): Promise<NamespacesResponse> {
    const response = await fetchAPI<NamespacesResponse>(
      ROOT_API_ENDPOINTS.TOKENS.NAMESPACES,
      { method: 'GET', api: 'root' }
    );
    return response.res;
  },

  /**
   * List all API tokens for current user
   */
  async list(page: number = 1, pageSize: number = 10): Promise<APITokenListResponse> {
    // fetchAPI unwraps the `data` envelope and returns `meta` beside it.
    const response = await fetchAPI<APITokenListResponse['data']>(
      `${ROOT_API_ENDPOINTS.TOKENS.LIST}?page=${page}&page_size=${pageSize}`,
      { method: 'GET', api: 'root' }
    );
    return { data: response.res ?? [], meta: response.meta as APITokenListResponse['meta'] };
  },

  /**
   * Create a new API token
   */
  async create(data: APITokenFormData): Promise<APITokenCreateResponse> {
    const response = await fetchAPI<APITokenCreateResponse>(
      ROOT_API_ENDPOINTS.TOKENS.CREATE,
      {
        method: 'POST',
        api: 'root',
        body: {
          name: data.name,
          description: data.description || '',
          namespace_id: data.namespace_id.toString(),
          permissions: JSON.stringify(data.permissions),
          // The API defaults an absent value to 90 days; 0 is its explicit "never".
          expires_in_days: data.expires_in_days ? data.expires_in_days.toString() : '0',
        },
      }
    );
    return response.res;
  },

  /**
   * Get a specific API token
   */
  async get(tokenId: number): Promise<APITokenDetailResponse> {
    const response = await fetchAPI<APITokenDetailResponse['data']>(
      ROOT_API_ENDPOINTS.TOKENS.DETAIL(tokenId),
      { method: 'GET', api: 'root' }
    );
    return { data: response.res };
  },

  /**
   * Update an API token
   */
  async update(
    tokenId: number,
    data: Partial<APITokenFormData>
  ): Promise<MessageResponse> {
    const body: Record<string, string> = {};
    
    if (data.name) body.name = data.name;
    if (data.description !== undefined) body.description = data.description;
    if (data.permissions) body.permissions = JSON.stringify(data.permissions);

    const response = await fetchAPI<MessageResponse>(
      ROOT_API_ENDPOINTS.TOKENS.UPDATE(tokenId),
      {
        method: 'PUT',
        api: 'root',
        body,
      }
    );
    return response.res;
  },

  /**
   * Revoke/delete an API token
   */
  async revoke(tokenId: number): Promise<MessageResponse> {
    const response = await fetchAPI<MessageResponse>(
      ROOT_API_ENDPOINTS.TOKENS.REVOKE(tokenId),
      {
        method: 'DELETE',
        api: 'root',
      }
    );
    return response.res;
  },
};

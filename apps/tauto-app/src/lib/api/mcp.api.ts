/**
 * MCP consent API service
 * Server-side only - for use in Server Components and Server Actions
 */

import { fetchAPI } from './fetcher';
import { ROOT_API_ENDPOINTS } from '@/config/constants';
import type { McpConsentDecision, McpConsentRedirect, McpConsentRequest } from '@/types/mcp.types';

export const mcpApi = {
  /** Describe a pending MCP client login (client name, where it returns to). */
  async getConsentRequest(requestId: string): Promise<McpConsentRequest> {
    const response = await fetchAPI<McpConsentRequest>(
      ROOT_API_ENDPOINTS.MCP_CONSENT_REQUEST(requestId),
      { method: 'GET', api: 'root' }
    );
    return response.res;
  },

  /** Approve or deny it; returns the MCP client's redirect URL. */
  async decide(requestId: string, decision: McpConsentDecision): Promise<McpConsentRedirect> {
    const response = await fetchAPI<McpConsentRedirect>(
      ROOT_API_ENDPOINTS.MCP_CONSENT_REQUEST(requestId),
      { method: 'POST', api: 'root', body: decision, json: true }
    );
    return response.res;
  },
};

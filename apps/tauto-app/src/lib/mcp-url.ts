import { env } from '@/config/env';

/**
 * Public URL of the Tenant API's MCP endpoint — what AI clients connect to.
 * `MCP_SERVER_URL` overrides it where TENANT_API_URL is an internal address.
 */
export function getMcpServerUrl(): string {
  return env.MCP_SERVER_URL ?? `${env.TENANT_API_URL}/mcp`;
}

/**
 * Next.js Route Handler: GET /api/v1/mcp-url
 *
 * The homepage is statically generated, so reading the MCP URL while rendering
 * it would bake in whatever env the build had (often a localhost default). The
 * "Onboard your agent" pill asks here instead, so the snippet it copies always
 * carries the running deployment's URL. Public: the URL is not a secret — every
 * MCP client is given it.
 */

import { getMcpServerUrl } from '@/lib/mcp-url';

export const dynamic = 'force-dynamic';

export function GET(): Response {
  return Response.json({ url: getMcpServerUrl() }, { headers: { 'Cache-Control': 'public, max-age=300' } });
}

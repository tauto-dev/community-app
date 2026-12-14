/**
 * GET /api/v1/workflow-runs/[name]/events?namespace=<ns>
 *
 * Streams the tenant API's workflow run events (a signal per change; the
 * client refetches the run) without exposing TENANT_API_URL or the JWT.
 */
import type { NextRequest } from "next/server";

import { TENANT_API_ENDPOINTS } from "@/config/constants";
import { proxyEventStream } from "@/lib/api/sse-proxy";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ name: string }> },
): Promise<Response> {
  const { name } = await context.params;
  const namespace = request.nextUrl.searchParams.get("namespace");
  if (!namespace) {
    return Response.json(
      { error: "namespace query parameter is required" },
      { status: 400 },
    );
  }
  return proxyEventStream(request, TENANT_API_ENDPOINTS.workflowRunEvents(namespace, name));
}

import type { NextRequest } from "next/server";

import { TENANT_API_ENDPOINTS } from "@/config/constants";
import { proxyEventStream } from "@/lib/api/sse-proxy";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: NextRequest): Promise<Response> {
  const namespace = request.nextUrl.searchParams.get("namespace");
  if (!namespace) {
    return Response.json(
      { error: "namespace query parameter is required" },
      { status: 400 },
    );
  }
  return proxyEventStream(request, TENANT_API_ENDPOINTS.topologyEvents(namespace));
}

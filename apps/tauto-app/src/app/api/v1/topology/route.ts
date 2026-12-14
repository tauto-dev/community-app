/**
 * Next.js Route Handler: GET /api/topology
 *
 * Proxies to the Tenant API topology endpoint so the client component can poll
 * without exposing TENANT_API_URL or the JWT token to the browser directly.
 *
 * Query params forwarded:  ?namespace=<ns>
 */

import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { config } from '@/config/app.config';
import { TENANT_API_ENDPOINTS } from '@/config/constants';
import { createServerLogger } from '@/lib/logger/server';
import { decryptToken } from '@/lib/auth/token-crypto';

const logger = createServerLogger('topology-proxy');

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const namespace = request.nextUrl.searchParams.get('namespace');
  const includeAllRuns = request.nextUrl.searchParams.get('include_all_runs');

  if (!namespace) {
    return NextResponse.json({ error: 'namespace query parameter is required' }, { status: 400 });
  }

  const cookieStore = await cookies();
  const token = await decryptToken(cookieStore.get(config.auth.cookieNames.token)?.value);

  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const upstreamUrl = new URL(`${config.api.tenantURL}${TENANT_API_ENDPOINTS.topology(namespace)}`);
  if (includeAllRuns === 'true') {
    upstreamUrl.searchParams.set('include_all_runs', 'true');
  }
  const upstream = upstreamUrl.toString();

  try {
    const traceparent = request.headers.get('traceparent');
    const xRequestId = request.headers.get('x-request-id');

    const response = await fetch(upstream, {
      headers: {
        'Authorization': `Bearer ${token}`,
        Accept: 'application/json',
        ...(traceparent ? { traceparent } : {}),
        ...(xRequestId ? { 'X-Request-ID': xRequestId } : {}),
      },
      cache: 'no-store',
    });

    const body = await response.json().catch(() => ({ error: 'Invalid JSON from upstream' }));

    return NextResponse.json(body, { status: response.status });
  } catch (err) {
    logger.error({ err, upstream }, 'upstream fetch failed');
    return NextResponse.json({ error: 'Failed to reach tenant API' }, { status: 502 });
  }
}

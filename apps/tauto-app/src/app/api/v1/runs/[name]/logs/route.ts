/**
 * Next.js Route Handler: GET /api/runs/[name]/logs
 *
 * Proxies to the Tenant API logs endpoint so the client component can poll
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
import { mergeAbortSignals } from '@/lib/utils/abort';

const logger = createServerLogger('runs-logs-proxy');
const POLL_TIMEOUT_MS = 30_000;

export const dynamic = 'force-dynamic';

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ name: string }> },
) {
  const { name } = await context.params;
  const namespace = request.nextUrl.searchParams.get('namespace');

  if (!namespace) {
    return NextResponse.json({ error: 'namespace query parameter is required' }, { status: 400 });
  }

  const cookieStore = await cookies();
  const token = await decryptToken(cookieStore.get(config.auth.cookieNames.token)?.value);

  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const upstream = new URL(`${config.api.tenantURL}${TENANT_API_ENDPOINTS.runLogs(
    namespace, // encoded by the builder
    encodeURIComponent(name),
  )}`);
  const download = request.nextUrl.searchParams.get('download') === '1';
  if (download) upstream.pathname += '/download';

  try {
    const traceparent = request.headers.get('traceparent');
    const xRequestId = request.headers.get('x-request-id');

    const response = await fetch(upstream, {
      headers: {
        'Authorization': `Bearer ${token}`,
        Accept: download ? '*/*' : 'application/json',
        ...(traceparent ? { traceparent } : {}),
        ...(xRequestId ? { 'X-Request-ID': xRequestId } : {}),
      },
      // Never cache — this is a live-log polling endpoint
      cache: 'no-store',
      signal: download
        ? request.signal
        : mergeAbortSignals(request.signal, POLL_TIMEOUT_MS),
    });

    const headers = new Headers({
      'Content-Type': response.headers.get('content-type') ?? 'application/json',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      // The upstream content type is passed through: never let it run as a page.
      'Content-Security-Policy': "default-src 'none'; sandbox",
    });
    if (download && response.ok) {
      headers.set('Content-Disposition', `attachment; filename*=UTF-8''${encodeURIComponent(name)}.txt`);
    }
    // Keep backpressure and disconnect cancellation all the way upstream.
    return new Response(response.body, { status: response.status, headers });
  } catch (err) {
    logger.error({ err }, 'upstream fetch failed');
    return NextResponse.json({ error: 'Failed to reach tenant API' }, { status: 502 });
  }
}

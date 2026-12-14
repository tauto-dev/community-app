import { cookies } from 'next/headers';
import type { NextRequest } from 'next/server';

import { config } from '@/config/app.config';
import { decryptToken } from '@/lib/auth/token-crypto';
import { createServerLogger } from '@/lib/logger/server';

const logger = createServerLogger('sse-proxy');

/**
 * Streams a tenant API Server-Sent Events endpoint to the browser, with the
 * session's token: the browser never sees TENANT_API_URL or the JWT. Route
 * handlers only. `upstreamPath` is the API path with its query string (from
 * TENANT_API_ENDPOINTS).
 */
export async function proxyEventStream(request: NextRequest, upstreamPath: string): Promise<Response> {
  const cookieStore = await cookies();
  const token = await decryptToken(cookieStore.get(config.auth.cookieNames.token)?.value);
  if (!token) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const upstream = `${config.api.tenantURL}${upstreamPath}`;
  const traceparent = request.headers.get('traceparent');
  const requestId = request.headers.get('x-request-id');

  try {
    const response = await fetch(upstream, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'text/event-stream',
        ...(traceparent ? { traceparent } : {}),
        ...(requestId ? { 'X-Request-ID': requestId } : {}),
      },
      cache: 'no-store',
      signal: request.signal,
    });

    return new Response(response.body, {
      status: response.status,
      headers: {
        'Content-Type': response.headers.get('content-type') ?? 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        'X-Accel-Buffering': 'no',
      },
    });
  } catch (error) {
    if (request.signal.aborted) {
      return new Response(null, { status: 499 });
    }
    logger.error({ err: error, upstream }, 'upstream event stream failed');
    return Response.json({ error: 'Failed to reach tenant API' }, { status: 502 });
  }
}

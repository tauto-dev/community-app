/**
 * Next.js Route Handler: GET /api/v1/audit/export
 *
 * Proxies the Tenant API audit CSV so the browser can download it without
 * seeing TENANT_API_URL or the JWT. Query params are forwarded as-is
 * (namespace, actor, action, resource_type, search, since, until).
 */

import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { config } from '@/config/app.config';
import { decryptToken } from '@/lib/auth/token-crypto';

export const dynamic = 'force-dynamic';

const FORWARDED = ['namespace', 'actor', 'action', 'resource_type', 'search', 'since', 'until'];

export async function GET(request: NextRequest) {
  if (!request.nextUrl.searchParams.get('namespace')) {
    return NextResponse.json({ error: 'namespace query parameter is required' }, { status: 400 });
  }
  const cookieStore = await cookies();
  const token = await decryptToken(cookieStore.get(config.auth.cookieNames.token)?.value);
  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const upstream = new URL(`${config.api.tenantURL}/api/v1/audit/export`);
  for (const key of FORWARDED) {
    const value = request.nextUrl.searchParams.get(key);
    if (value) upstream.searchParams.set(key, value);
  }

  const response = await fetch(upstream, {
    headers: { Authorization: `Bearer ${token}`, Accept: 'text/csv' },
    cache: 'no-store',
    signal: request.signal,
  });
  return new NextResponse(response.body, {
    status: response.status,
    headers: {
      'Content-Type': response.headers.get('content-type') ?? 'text/csv',
      'Content-Disposition': response.headers.get('content-disposition') ?? 'attachment; filename="audit.csv"',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      // The upstream content type is passed through: never let it run as a page.
      'Content-Security-Policy': "default-src 'none'; sandbox",
    },
  });
}

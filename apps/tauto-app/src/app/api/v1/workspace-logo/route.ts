/**
 * Next.js Route Handler: GET /api/v1/workspace-logo?namespace=<slug>
 *
 * Members-only logo proxy: forwards the session JWT to the Root API so the
 * browser never sees the API host or the token.
 */

import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { config } from '@/config/app.config';
import { ROOT_API_ENDPOINTS } from '@/config/api-endpoints';
import { decryptToken } from '@/lib/auth/token-crypto';
import { NAMESPACE_SLUG } from '@/lib/branding';
import { relayLogo } from '@/lib/branding-proxy';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const namespace = request.nextUrl.searchParams.get('namespace');
  if (!namespace || !NAMESPACE_SLUG.test(namespace)) {
    return NextResponse.json({ error: 'a valid namespace query parameter is required' }, { status: 400 });
  }
  const token = await decryptToken((await cookies()).get(config.auth.cookieNames.token)?.value);
  if (!token) return new NextResponse(null, { status: 401 });

  return relayLogo(
    `${config.api.rootURL}${ROOT_API_ENDPOINTS.NAMESPACE_LOGO(encodeURIComponent(namespace))}`,
    { Authorization: `Bearer ${token}` },
    request.headers.get('if-none-match'),
  );
}

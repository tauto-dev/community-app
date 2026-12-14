import { NextResponse } from 'next/server';

/**
 * Relays a logo from the Root API without exposing its host or the JWT.
 * The API sets the content type and security headers; they are passed through
 * (sandbox CSP + nosniff keep the image from ever running as a page), and
 * ETag / If-None-Match give browsers their 304s.
 */
export async function relayLogo(upstream: string, headers: Record<string, string>, ifNoneMatch: string | null) {
  const res = await fetch(upstream, {
    headers: { ...headers, ...(ifNoneMatch ? { 'If-None-Match': ifNoneMatch } : {}) },
    cache: 'no-store',
  }).catch(() => null);
  if (!res || (!res.ok && res.status !== 304)) {
    return new NextResponse(null, { status: res && res.status < 500 ? res.status : 502 });
  }
  const out = new Headers({
    'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': "default-src 'none'; sandbox",
  });
  for (const h of ['content-type', 'etag', 'cache-control']) {
    const v = res.headers.get(h);
    if (v) out.set(h, v);
  }
  return new NextResponse(res.status === 304 ? null : res.body, { status: res.status, headers: out });
}

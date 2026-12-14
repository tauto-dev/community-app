/**
 * Last hop of a popup sign-in (see lib/auth/popup.ts).
 *
 * In the popup (marker cookie set): renders the page that hands `to` to the
 * opener tab and closes. Anywhere else: a plain redirect to `to`, so a link
 * wrapped in this route still works when the popup was blocked.
 */

import { NextRequest, NextResponse } from 'next/server';
import { AUTH_POPUP_COOKIE, authPopupDoneHtml, isSafeRelativePath } from '@tauto/ui/auth-popup';
import { config } from '@/config/app.config';
import { ROUTES } from '@/config/constants';

export async function GET(request: NextRequest) {
  const requested = request.nextUrl.searchParams.get('to');
  const to = isSafeRelativePath(requested) ? requested : ROUTES.CORE;

  if (!request.cookies.has(AUTH_POPUP_COOKIE)) {
    return NextResponse.redirect(new URL(to, config.app.url));
  }

  // The strict CSP (lib/csp.ts) runs only scripts carrying the nonce proxy.ts set.
  const nonce = request.headers.get('x-nonce') ?? '';
  const response = new NextResponse(authPopupDoneHtml(to, nonce), {
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
  });
  response.cookies.delete(AUTH_POPUP_COOKIE);
  return response;
}

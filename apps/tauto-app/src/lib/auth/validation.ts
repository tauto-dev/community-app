/**
 * Auth validation utilities
 */

import { redirect } from 'next/navigation';
import { ROUTES, AUTH_REDIRECT_REASON_PARAM, AUTH_REDIRECT_REASON } from '@/config/constants';
import { getSession } from './session';

/**
 * Require authentication
 * Redirects to login if not authenticated
 */
export async function requireAuth(): Promise<void> {
  const session = await getSession();

  if (!session.isAuthenticated) {
    // A token/expiration was present but invalid → session expired, as
    // opposed to never having logged in. Tag the redirect so the login
    // page can show an explanatory notice instead of a bare form.
    if (session.token || session.expiration) {
      redirect(`${ROUTES.LOGIN}?${AUTH_REDIRECT_REASON_PARAM}=${AUTH_REDIRECT_REASON.SESSION_EXPIRED}`);
    }
    redirect(ROUTES.LOGIN);
  }
}

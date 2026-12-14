/**
 * Server side of the popup sign-in (`@tauto/ui/auth-popup`).
 *
 * When the flow runs in a popup (marker cookie set by `openAuthPopup`), its
 * last hop goes to the done route instead of the final page; that route hands
 * the final path to the opener tab and closes the popup.
 */
import { cookies } from 'next/headers';
import { AUTH_POPUP_COOKIE } from '@tauto/ui/auth-popup';

export const AUTH_POPUP_DONE_PATH = '/authentication/popup/done';

/** The done route for `to`. Harmless outside a popup: it then just redirects to `to`. */
export function popupDonePath(to: string): string {
  return `${AUTH_POPUP_DONE_PATH}?to=${encodeURIComponent(to)}`;
}

export async function inAuthPopup(): Promise<boolean> {
  return (await cookies()).has(AUTH_POPUP_COOKIE);
}

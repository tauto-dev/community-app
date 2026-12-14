import { type OAuthProvider } from '@tauto/ui';
import { openAuthPopup } from '@tauto/ui/auth-popup';
import { sanitizePostLoginRedirect } from '@/lib/auth/redirect';

/** The community instance's own IdP: its button reads "Sign in with {display name}". */
export function labelProviders(providers: OAuthProvider[]): OAuthProvider[] {
  return providers.map((p) => (p.id === 'oidc' ? { ...p, label: `Sign in with ${p.name || 'SSO'}` } : p));
}

export function handleOAuthLogin(providerId: string) {
  // callbackUrl is attacker-controllable (a crafted login link) — never forward
  // it to the OAuth redirect chain unvalidated. Same allowlist used by loginAction.
  const current = new URL(window.location.href);
  const safeNext = sanitizePostLoginRedirect(current.searchParams.get('callbackUrl') ?? undefined);
  const startUrl = `/authentication/oauth/${providerId}/start?next=${encodeURIComponent(safeNext)}`;
  // Same-origin route that 302s to the provider, opened in a popup (full
  // redirect when the popup is blocked); the flow's end navigates this tab.
  openAuthPopup(startUrl);
}

/**
 * Social Login Buttons  (Tier 1 – root OAuth)
 *
 * Google / GitHub / Microsoft buttons on the login page (shared with the admin console
 * through the design system, packages/ui). Provider list is fetched
 * server-side from the root API.
 */

'use client';

import Link from 'next/link';
import { OAuthButtons, type OAuthProvider } from '@tauto/ui';
import { handleOAuthLogin } from "./socialLogin";

/**
 * A social sign-in can create the account without the register form's
 * checkbox — this line is the acceptance the API records for it
 * (root/services/oauth_users.py sets terms_accepted_at).
 */
export function OAuthTermsNote() {
  const link = 'underline hover:text-content-primary';
  return (
    <p className="text-center text-xs text-content-muted">
      By continuing with Google, GitHub or Microsoft, you agree to the{' '}
      <Link href="/legal/terms" target="_blank" rel="noopener" className={link}>Terms of Service</Link>
      {' '}and acknowledge the{' '}
      <Link href="/legal/privacy" target="_blank" rel="noopener" className={link}>Privacy Policy</Link>.
    </p>
  );
}

export default function SocialLoginButtons({
  providers,
  heading,
  isCommunity,
}: {
  providers: OAuthProvider[];
  heading?: string;
  isCommunity?: boolean;
}) {
  if (providers.length === 0) return null;
  return (
    <>
      <OAuthButtons providers={providers} onSelect={handleOAuthLogin} heading={heading} />
      {!isCommunity && <OAuthTermsNote />}
    </>
  );
}

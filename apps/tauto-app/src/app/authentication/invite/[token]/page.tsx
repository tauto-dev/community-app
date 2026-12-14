import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import CenteredContainer from '@/components/ui/layout/CenteredContainer';
import { InviteSetPasswordForm } from '@/components/features/auth/InviteSetPasswordForm';
import { LinkNoLongerValid } from '@/components/features/auth/LinkNoLongerValid';
import { getApiConfig } from '@/lib/api/root-config';
import { instanceBrandLogo } from '@/lib/branding';
import { isCommunity } from '@/lib/edition';
import { isAuthenticated } from '@/lib/auth/session';
import { ROUTES } from '@/config/constants';
import { previewInvitationAction } from '@/server/actions/invitation-link.actions';

export const metadata: Metadata = {
  title: 'Accept your invitation',
  robots: { index: false, follow: false },
  // The token is in the path: never leak it through the Referer header.
  referrer: 'no-referrer',
};

/** Community only: an administrator's invitation link, opened signed out. */
export default async function InvitePage({ params }: { params: Promise<{ token: string }> }) {
  const cfg = await getApiConfig();
  if (!isCommunity(cfg)) notFound();
  // Already signed in: the existing accept flow handles the invitation.
  if (await isAuthenticated()) redirect(ROUTES.CORE);

  const { token } = await params;
  const preview = await previewInvitationAction(token);

  return (
    <CenteredContainer logoRedirectionPath="/" {...instanceBrandLogo(cfg)}>
      {preview.status === 'valid' ? (
        <InviteSetPasswordForm token={token} invitedName={preview.invited_name} expiresAt={preview.expires_at} />
      ) : (
        <LinkNoLongerValid message={preview.status === 'error' ? preview.error : undefined} />
      )}
    </CenteredContainer>
  );
}

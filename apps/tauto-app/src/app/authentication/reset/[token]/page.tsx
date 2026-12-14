import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import CenteredContainer from '@/components/ui/layout/CenteredContainer';
import { ResetPasswordForm } from '@/components/features/auth/ResetPasswordForm';
import { getApiConfig } from '@/lib/api/root-config';
import { instanceBrandLogo } from '@/lib/branding';
import { isCommunity } from '@/lib/edition';

export const metadata: Metadata = {
  title: 'Reset your password',
  robots: { index: false, follow: false },
  // The token is in the path: never leak it through the Referer header.
  referrer: 'no-referrer',
};

/** Community only: an administrator's reset link, opened signed out. */
export default async function ResetPage({ params }: { params: Promise<{ token: string }> }) {
  const cfg = await getApiConfig();
  if (!isCommunity(cfg)) notFound();
  const { token } = await params;
  return (
    <CenteredContainer logoRedirectionPath="/" {...instanceBrandLogo(cfg)}>
      <ResetPasswordForm token={token} />
    </CenteredContainer>
  );
}

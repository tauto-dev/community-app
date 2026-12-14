import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getApiConfig } from '@/lib/api/root-config';
import { isCommunity } from '@/lib/edition';
import { isAuthenticated } from '@/lib/auth/session';
import { ROUTES } from '@/config/constants';
import { MarketingHome } from '@/edition/server';

export const metadata: Metadata = {
  alternates: { canonical: '/' },
};

/** Marketing homepage in the SaaS (`MarketingHome` slot); a redirect in community. */
export default async function HomePage() {
  // Community has no marketing landing: straight to the app or the login.
  if (isCommunity(await getApiConfig())) {
    redirect((await isAuthenticated()) ? ROUTES.CORE : ROUTES.LOGIN);
  }
  return <MarketingHome />;
}

/**
 * Namespace Layout
 * Handles namespace-specific context and redirects
 */

import { redirect } from 'next/navigation';
import { ReactNode } from 'react';
import { requireAuth } from '@/lib/auth/validation';
import { getVisibleBillingNotice } from '@/edition/server';
import { getNamespaces } from '@/server/services/api.service';
import { ROUTES } from '@/config/constants';
import { getNamespacePermissionMap } from '@/lib/auth/namespace-permissions';
import { NamespacePermissionProvider } from '@/contexts/NamespacePermissionContext';
import { getSSOStatus } from '@/edition';
import { getApiConfig } from '@/lib/api/root-config';
import { isCommunity } from '@/lib/edition';
import { getWorkspaceBranding } from '@/server/services/branding.service';
import Frame from '@/components/ui/layout/Frame';

interface NamespaceLayoutProps {
  children: ReactNode;
  params: Promise<{ namespace: string }>;
}

export default async function NamespaceLayout({
  children,
  params,
}: NamespaceLayoutProps) {
  const { namespace } = await params;
  
  // Validate namespace exists
  if (!namespace) {
    redirect(ROUTES.NAMESPACES);
  }
  
  // Require authentication
  await requireAuth();
  
  // Verify the user still has access to this namespace.
  const namespaces = await getNamespaces();
  if (!namespaces.includes(namespace)) {
    redirect(ROUTES.NAMESPACES);
  }

  // ── SSO enforcement gate ──────────────────────────────────────
  // Check SSO enforcement + verification status via the API (cached 30 s).
  // If the Redis key has expired the user will be sent to the SSO gate,
  // which immediately attempts a silent OIDC re-auth (prompt=none).
  // If the Keycloak session is still active the user is transparently
  // redirected back without any interaction.
  const apiConfig = await getApiConfig();
  const community = isCommunity(apiConfig);
  // Community has no SSO, so nothing to enforce.
  if (!community) {
    const ssoStatus = await getSSOStatus(namespace);
    if (ssoStatus.sso_enforced && !ssoStatus.sso_verified) {
      redirect(ROUTES.ssoGate(namespace));
    }
  }

  const permissions = await getNamespacePermissionMap(namespace);

  // Billing banner: runs on namespace entry and on session refresh, but not
  // on soft navigation within the namespace — which is exactly when we want to
  // surface a trial countdown or a blocked-execution warning.
  const notice = apiConfig.billing_enabled ? await getVisibleBillingNotice(namespace) : null;

  const branding = await getWorkspaceBranding(namespace);

  return (
    <NamespacePermissionProvider permissions={permissions}>
      <Frame
        namespace={namespace}
        billingEnabled={apiConfig.billing_enabled}
        billingNotice={notice}
        isCommunity={community}
        branding={branding}
      >
        {children}
      </Frame>
    </NamespacePermissionProvider>
  );
}

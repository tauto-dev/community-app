import { HiOutlineFingerPrint } from "react-icons/hi";
import { ROUTES } from "@/config/constants";
import type { SSOConnection, WorkspaceCapabilities } from "@/types";
import type { NamespaceSettings } from "@/types/two-factor.types";
import { CollapsibleSection } from "@/components/features/namespace/workspace/components/CollapsibleSection";
import SsoProviderCard from "@/components/features/namespace/workspace/components/SsoProviderCard";
import type { SsoActions } from "@/edition";
import { IdentitySection } from "./InfraQuickStats";

/** Identity: how members sign in (SSO, cloud only) and the 2FA requirement. */
export function WorkspaceIdentityCollapsible({
  namespace,
  capabilities,
  namespaceSettings,
  primarySsoConnection,
  ssoDisplayEnabled,
  sso,
  ssoTokenLifetime,
}: {
  namespace: string;
  capabilities: WorkspaceCapabilities;
  namespaceSettings: NamespaceSettings;
  primarySsoConnection?: SSOConnection;
  ssoDisplayEnabled: boolean;
  sso: SsoActions;
  ssoTokenLifetime?: number | null;
}) {
  return (
    <CollapsibleSection
      id="section-identity"
      title="Identity"
      description={capabilities.sso.read.unavailable ? "Two-factor enforcement." : "SSO sign-in and two-factor enforcement."}
      icon={HiOutlineFingerPrint}
    >
      <IdentitySection
        namespace={namespace}
        capabilities={capabilities}
        namespaceSettings={namespaceSettings}
        ssoCard={
          <SsoProviderCard
            namespace={namespace}
            connection={primarySsoConnection}
            displayEnabled={ssoDisplayEnabled}
            ssoEndpoint={ROUTES.sso(namespace)}
            configureHref={
              primarySsoConnection
                ? ROUTES.ssoEdit(namespace, primarySsoConnection.id)
                : ROUTES.ssoCreate(namespace)
            }
            canWriteSSO={capabilities.sso.write.allowed}
            writeDisabledReason={capabilities.sso.write.reason}
            activeAction={sso.actionLoading}
            onTest={sso.handleTest}
            onSync={sso.handleSync}
            onToggle={sso.handleToggle}
            onDelete={primarySsoConnection ? sso.handleDelete : undefined}
            tokenLifetimeSeconds={ssoTokenLifetime}
          />
        }
      />
    </CollapsibleSection>
  );
}

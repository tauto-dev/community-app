"use client";

import { useMemo, useState } from "react";
import {
  HiOutlineLightningBolt,
  HiOutlineShieldCheck,
  HiOutlineUsers,
  HiOutlineUserGroup,
  HiOutlineMail,
  HiOutlineOfficeBuilding,
} from "react-icons/hi";
import ForbiddenResource from "@/components/ui/feedback/ForbiddenResource";
import { ForbiddenPanelScope } from "@/contexts/ForbiddenVariantContext";
import { SectionNavPage } from "@/components/ui/layout";
import DefaultCell from "@/components/ui/cells/Default";
import ExpiresAtCell from "@/components/ui/cells/ExpiresAt";
import { ShortCreatedAtCell } from "@/components/ui/cells/Created";
import { ROUTES } from "@/config/constants";
import ConfirmRemove from "@/components/ui/modals/Delete";
import type {
  DepartureCheck,
  RunnersList,
  SSOConnection,
  WorkspaceCapabilities,
} from "@/types";
import type { NamespaceSettings } from "@/types/two-factor.types";
import WorkspaceBrandingCard from "@/components/features/branding/WorkspaceBrandingCard";
import type { Branding } from "@/lib/branding";
import InvitationStatusCell from "@/components/ui/cells/InvitationStatusCell";
import { CollapsibleSection } from "@/components/features/namespace/workspace/components/CollapsibleSection";
import TeamSnapshotSection from "@/components/features/namespace/workspace/components/TeamSnapshotSection";
import RoleCoverageSection from "@/components/features/namespace/workspace/components/RoleCoverageSection";
import InvitationsSection from "@/components/features/namespace/workspace/components/InvitationsSection";
import type { InvitationItem, IAMRoleItem, User } from "@/components/features/namespace/workspace/types";
import { ScrollReveal } from "@/components/ui/motion";
import {
  DangerZoneSection,
  KubernetesTestResultModal,
  SSOEnableRedirectOverlay,
  SsoSyncResultModal,
  SsoTestResultModal,
  useSsoActions,
} from "@/edition";
import { useK8sActions } from "@/components/features/namespace/workspace/hooks/useK8sActions";
import { WorkspaceGlobalStyles } from "@/components/features/namespace/workspace/components/WorkspaceGlobalStyles";
import { WorkspaceIdentityCollapsible } from "@/components/features/namespace/workspace/sections/WorkspaceIdentityCollapsible";
import { WorkspaceInfraCollapsible } from "@/components/features/namespace/workspace/sections/WorkspaceInfraCollapsible";
import {
  HeroSection,
  AccessRiskSection,
  QuickStatsSection,
} from "@/components/features/namespace/workspace/sections";

interface NamespaceManagementProps {
  namespace: string;
  users: User[];
  roles: IAMRoleItem[];
  ssoConnections?: SSOConnection[];
  invitations?: InvitationItem[];
  runners?: RunnersList;
  capabilities: WorkspaceCapabilities;
  namespaceSettings?: NamespaceSettings;
  /** Token lifetime in seconds as reported by the SSO provider (Keycloak access_token expires_in). */
  ssoTokenLifetime?: number | null;
  /** Role names the signed-in user holds here, shown in the banner. */
  myRoles?: string[];
  /** Whether leaving is possible, answered by the Root API. Null when unknown. */
  departureCheck?: DepartureCheck | null;
  /** Display name + logo; null when it could not be read. */
  branding?: Branding | null;
}

const EMPTY_SSO_CONNECTIONS: SSOConnection[] = [];
const EMPTY_INVITATIONS: InvitationItem[] = [];
const EMPTY_ROLE_NAMES: string[] = [];

export default function NamespaceManagement({
  namespace,
  users,
  roles,
  ssoConnections = EMPTY_SSO_CONNECTIONS,
  invitations = EMPTY_INVITATIONS,
  runners,
  capabilities,
  namespaceSettings = { require_2fa: false, display_name: null, has_logo: false, logo_version: null },
  ssoTokenLifetime,
  myRoles = EMPTY_ROLE_NAMES,
  departureCheck,
  branding,
}: NamespaceManagementProps) {
  const [ssoRedirectPending, setSsoRedirectPending] = useState(false);
  const primarySsoConnection = ssoConnections[0];

  // SSO actions
  const sso = useSsoActions({
    namespace,
    connection: primarySsoConnection,
    onRedirectPending: () => setSsoRedirectPending(true),
  });

  // K8s actions
  const k8s = useK8sActions({ namespace, runners });

  // Optimistic state is cleared inside useSsoActions/useK8sActions themselves
  // once their own server-confirmed value catches up — no parent-side effect needed.
  const { optimistic: ssoOptimistic } = sso;
  const ssoDisplayEnabled = ssoOptimistic !== null ? ssoOptimistic : (primarySsoConnection?.enabled ?? false);


  const roleMembers = useMemo(() => {
    return roles.reduce<Record<string, number>>((acc, role) => {
      acc[role.name] = users.filter((user) => user.roles?.some((userRole) => userRole.name === role.name)).length;
      return acc;
    }, {});
  }, [roles, users]);

  const invitationTableKeys = useMemo(() => ["invited_name", "expires_at", "used", "createdAt"], []);
  const invitationCellsComponents = useMemo(
    () => ({
      default: DefaultCell,
      expires_at: ExpiresAtCell,
      used: InvitationStatusCell,
      createdAt: ShortCreatedAtCell,
    }),
    []
  );

  const canReadUsers = capabilities.users.read.allowed;
  const canWriteUsers = capabilities.users.write.allowed;
  const canReadRoles = capabilities.roles.read.allowed;
  const canWriteRoles = capabilities.roles.write.allowed;
  const canReadInvitations = capabilities.invitations.read.allowed;
  const canWriteInvitations = capabilities.invitations.write.allowed;

  return (
    <>
      {ssoRedirectPending && primarySsoConnection && (
        <SSOEnableRedirectOverlay
          namespace={namespace}
          connectionName={primarySsoConnection.name}
          redirectTo={`/authentication/sso?namespace=${encodeURIComponent(namespace)}&next=${encodeURIComponent(`/core/${namespace}/workspace`)}`}
          onNavigate={(url) => { window.location.assign(url); }}
        />
      )}
      <SectionNavPage>
        <ForbiddenPanelScope>

            <ScrollReveal index={0}>
              <HeroSection
                displayName={branding?.displayName || namespace}
                capabilities={capabilities}
                myRoles={myRoles}
                ssoEnabled={ssoDisplayEnabled}
                twoFactorRequired={namespaceSettings.require_2fa}
                isCustomCluster={k8s.anyEnabled}
              />
            </ScrollReveal>

            <ScrollReveal index={1}>
              <CollapsibleSection
                id="section-quickstats"
                title="Quick Stats"
                description="Top-level controls in 1 click. Detailed admin tasks in 2 clicks."
                icon={HiOutlineLightningBolt}
              >
                <QuickStatsSection
                  namespace={namespace}
                  users={users}
                  roles={roles}
                  invitations={invitations}
                  runners={runners}
                  capabilities={capabilities}
                />
              </CollapsibleSection>
            </ScrollReveal>

            <ScrollReveal index={2}>
              <CollapsibleSection
                id="section-access"
                title="Access & Risk"
                description="Member growth, invitation funnel, privilege posture."
                icon={HiOutlineShieldCheck}
              >
                <AccessRiskSection namespace={namespace} users={users} invitations={invitations} capabilities={capabilities} />
              </CollapsibleSection>
            </ScrollReveal>

              {branding && (
                <ScrollReveal index={3}>
                  <CollapsibleSection
                    id="section-branding"
                    title="Branding"
                    description="Workspace name and company logo."
                    icon={HiOutlineOfficeBuilding}
                  >
                    <WorkspaceBrandingCard
                      namespace={namespace}
                      branding={branding}
                      canWrite={capabilities.security.write.allowed}
                      writeDisabledReason={capabilities.security.write.reason}
                    />
                  </CollapsibleSection>
                </ScrollReveal>
              )}

              <ScrollReveal index={3}>
                <WorkspaceIdentityCollapsible
                  namespace={namespace}
                  capabilities={capabilities}
                  namespaceSettings={namespaceSettings}
                  primarySsoConnection={primarySsoConnection}
                  ssoDisplayEnabled={ssoDisplayEnabled}
                  sso={sso}
                  ssoTokenLifetime={ssoTokenLifetime}
                />
              </ScrollReveal>

              <ScrollReveal index={4}>
                <WorkspaceInfraCollapsible
                  namespace={namespace}
                  runners={runners}
                  capabilities={capabilities}
                  k8s={k8s}
                />
              </ScrollReveal>

            {canReadUsers && (
              <ScrollReveal index={5}>
                <CollapsibleSection
                  id="section-members"
                  title="Members"
                  description="Active operators and member management."
                  icon={HiOutlineUsers}
                >
                  <TeamSnapshotSection
                    namespace={namespace}
                    users={users}
                    canWriteUsers={canWriteUsers}
                    inviteDisabledReason={capabilities.users.write.reason}
                    invitationsCreateEndpoint={ROUTES.entityCreate(namespace, "invitations")}
                    usersEndpoint={ROUTES.namespaceUsers(namespace)}
                    onDeleteUser={(userName) => ConfirmRemove(userName, namespace, 'users')}
                  />
                </CollapsibleSection>
              </ScrollReveal>
            )}

              <ScrollReveal index={6}>
                <CollapsibleSection
                  id="section-roles"
                  title="IAM"
                  description="IAM role blueprints, endpoint permissions, and member assignment."
                  icon={HiOutlineUserGroup}
                >
                  {canReadRoles ? (
                    <RoleCoverageSection
                      namespace={namespace}
                      roles={roles}
                      roleMembers={roleMembers}
                      canWriteRoles={canWriteRoles}
                      createDisabledReason={capabilities.roles.write.reason}
                      rolesCreateEndpoint={ROUTES.entityCreate(namespace, "roles")}
                      rolesEndpoint={ROUTES.entityList(namespace, "roles")}
                      onDeleteRole={(roleName) => ConfirmRemove(roleName, namespace, 'roles')}
                    />
                  ) : (
                    <ForbiddenResource resource="roles" namespace={namespace} requiredPermission="roles:r" />
                  )}
                </CollapsibleSection>
              </ScrollReveal>

              <ScrollReveal index={7}>
                <CollapsibleSection
                  id="section-invitations"
                  title="Invitations"
                  description="Pending and accepted workspace invitations."
                  icon={HiOutlineMail}
                >
                  {canReadInvitations ? (
                    <InvitationsSection
                      invitations={invitations}
                      invitationTableKeys={invitationTableKeys}
                      invitationCellsComponents={invitationCellsComponents}
                      canWriteInvitations={canWriteInvitations}
                      inviteDisabledReason={capabilities.invitations.write.reason}
                      invitationsCreateEndpoint={ROUTES.entityCreate(namespace, "invitations")}
                      invitationsEndpoint={ROUTES.entityList(namespace, "invitations")}
                      namespace={namespace}
                    />
                  ) : (
                    <ForbiddenResource resource="invitations" namespace={namespace} requiredPermission="invitations:r" />
                  )}
                </CollapsibleSection>
              </ScrollReveal>

              {capabilities.namespace.leave.allowed && (
                <ScrollReveal index={8}>
                  <DangerZoneSection namespace={namespace} capabilities={capabilities} departureCheck={departureCheck} />
                </ScrollReveal>
              )}

        </ForbiddenPanelScope>
      </SectionNavPage>

        <SsoTestResultModal
          opened={sso.testModalOpen}
          onClose={() => sso.setTestModalOpen(false)}
          loading={sso.actionLoading === "test"}
          result={sso.testResult}
        />
        <SsoSyncResultModal
          opened={sso.syncModalOpen}
          onClose={() => sso.setSyncModalOpen(false)}
          loading={sso.actionLoading === "sync"}
          result={sso.syncResult}
          connectionName={primarySsoConnection?.name}
        />
        <KubernetesTestResultModal
          opened={k8s.testModalOpen}
          onClose={() => k8s.setTestModalOpen(false)}
          loading={k8s.pending?.action === "test"}
          result={k8s.testResult}
        />

        <WorkspaceGlobalStyles />
    </>
  );
}

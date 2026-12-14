'use client';

import { SimpleGrid } from '@mantine/core';
import {
  HiOutlineMail,
  HiOutlineServer,
  HiOutlineUserGroup,
  HiOutlineUsers,
} from 'react-icons/hi';
import { StatCard } from '@/components/ui/data-display/StatCard';
import ForbiddenResource from '@/components/ui/feedback/ForbiddenResource';
import TwoFactorCard from '@/components/features/namespace/workspace/components/TwoFactorCard';
import { ROUTES } from '@/config/constants';
import type { RunnersList, WorkspaceCapabilities } from '@/types';
import type { NamespaceSettings } from '@/types/two-factor.types';
import type { InvitationItem, IAMRoleItem, User } from '../types';

interface IdentitySectionProps {
  namespace: string;
  capabilities: WorkspaceCapabilities;
  namespaceSettings: NamespaceSettings;
  ssoCard: React.ReactNode;
}

/** SSO and 2FA cards; a card the user cannot read shows what permission it needs. */
export function IdentitySection({ namespace, capabilities, namespaceSettings, ssoCard }: IdentitySectionProps) {
  return (
    <SimpleGrid cols={{ base: 1, md: capabilities.sso.read.unavailable ? 1 : 2 }} spacing="md">
      {capabilities.sso.read.unavailable ? null : capabilities.sso.read.allowed ? (
        ssoCard
      ) : (
        <ForbiddenResource resource="sso" namespace={namespace} requiredPermission="sso:r" />
      )}

      {capabilities.security.read.allowed ? (
        <TwoFactorCard namespace={namespace} settings={namespaceSettings} capabilities={capabilities} />
      ) : (
        <ForbiddenResource resource="security" namespace={namespace} requiredPermission="security:r" />
      )}
    </SimpleGrid>
  );
}

interface QuickStatsSectionProps {
  namespace: string;
  users: User[];
  roles: IAMRoleItem[];
  invitations: InvitationItem[];
  runners?: RunnersList;
  capabilities: WorkspaceCapabilities;
}

export function QuickStatsSection({
  namespace,
  users,
  roles,
  invitations,
  runners,
  capabilities,
}: QuickStatsSectionProps) {
  const canReadUsers = capabilities.users.read.allowed;
  const canReadRoles = capabilities.roles.read.allowed;
  const canReadInvitations = capabilities.invitations.read.allowed;
  const canReadK8s = capabilities.kubernetes.read.allowed;
  // Community has no runners/cluster: leave that card out rather than lock it.
  const showRunners = !capabilities.kubernetes.read.unavailable;

  // If NONE of the quick-stats resources are readable, show the forbidden panel
  // instead of a grid of grayed-out zero-value cards.
  if (!canReadUsers && !canReadRoles && !canReadInvitations && !(showRunners && canReadK8s)) {
    return <ForbiddenResource resource="workspace stats" namespace={namespace} requiredPermission={["namespace_users:r", "roles:r"]} />;
  }

  const adminCount = users.filter((u) => u.roles?.some((r) => r.name === 'admin')).length;
  const standardUsers = Math.max(users.length - adminCount, 0);
  const pendingInvitations = invitations.filter((inv) => !inv.used);
  const acceptedInvitations = invitations.filter((inv) => inv.used);
  const runnerCount = runners?.runners.length ?? 0;
  const enabledRunners = runners?.runners.filter((r) => r.enabled).length ?? 0;

  return (
    <SimpleGrid cols={{ base: 1, sm: 2, lg: showRunners ? 4 : 3 }} spacing="md">
      <StatCard
        label="Operators"
        value={users.length}
        hint={`${adminCount} admin / ${standardUsers} standard`}
        color="blue"
        href={ROUTES.namespaceUsers(namespace)}
        icon={<HiOutlineUsers size={18} />}
        disabled={!capabilities.users.read.allowed}
        disabledReason={capabilities.users.read.reason}
      />
      <StatCard
        label="IAM Roles"
        value={roles.length}
        hint="access control blueprints"
        color="indigo"
        href={ROUTES.entityList(namespace, 'roles')}
        icon={<HiOutlineUserGroup size={18} />}
        disabled={!capabilities.roles.read.allowed}
        disabledReason={capabilities.roles.read.reason}
      />
      <StatCard
        label="Invitations"
        value={pendingInvitations.length}
        hint={`${acceptedInvitations.length} accepted`}
        color="teal"
        href={ROUTES.entityList(namespace, 'invitations')}
        icon={<HiOutlineMail size={18} />}
        disabled={!capabilities.invitations.read.allowed}
        disabledReason={capabilities.invitations.read.reason}
      />
      {showRunners && (
        <StatCard
          label="Runners"
          value={runnerCount || 'default'}
          hint={runnerCount ? `${enabledRunners} enabled` : 'managed cluster only'}
          color="violet"
          href={`${ROUTES.workspace(namespace)}#section-infra`}
          icon={<HiOutlineServer size={18} />}
          disabled={!capabilities.kubernetes.read.allowed}
          disabledReason={capabilities.kubernetes.read.reason}
        />
      )}
    </SimpleGrid>
  );
}

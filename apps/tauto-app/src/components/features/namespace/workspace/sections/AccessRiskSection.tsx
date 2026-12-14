'use client';

import { SimpleGrid, Text } from '@mantine/core';
import { RingStatCard } from '@/components/ui/data-display/RingStatCard';
import ForbiddenResource from '@/components/ui/feedback/ForbiddenResource';
import type { WorkspaceCapabilities } from '@/types';
import type { InvitationItem, User } from '../types';

interface AccessRiskSectionProps {
  namespace: string;
  users: User[];
  invitations: InvitationItem[];
  capabilities: WorkspaceCapabilities;
}

export function AccessRiskSection({ namespace, users, invitations, capabilities }: AccessRiskSectionProps) {
  if (!capabilities.users.read.allowed) {
    return (
      <ForbiddenResource
        resource="access & risk"
        namespace={namespace}
        requiredPermission="namespace_users:r"
      />
    );
  }

  const adminCount = users.filter((user) => user.roles?.some((role) => role.name === 'admin')).length;
  const acceptedInvitations = invitations.filter((inv) => inv.used);
  const adminRiskPct = users.length > 0 ? Math.round((adminCount / users.length) * 100) : 0;
  const invitationConversionPct = invitations.length > 0
    ? Math.round((acceptedInvitations.length / invitations.length) * 100)
    : 0;

  return (
    <SimpleGrid cols={{ base: 1, lg: 2 }} spacing="md">
      <RingStatCard
        label="Privilege risk"
        value={`${adminRiskPct}%`}
        subtitle="Admins among active operators"
        sections={[
          { value: adminRiskPct, color: 'red' },
          { value: Math.max(100 - adminRiskPct, 0), color: 'blue' },
        ]}
        ringLabel={<Text ta="center" fw={700}>{users.length}</Text>}
      />
      <RingStatCard
        label="Invitation conversion"
        value={`${invitationConversionPct}%`}
        subtitle="Accepted invitations over total sent"
        sections={[
          { value: invitationConversionPct, color: 'teal' },
          { value: Math.max(100 - invitationConversionPct, 0), color: 'yellow' },
        ]}
        ringLabel={<Text ta="center" fw={700}>{invitations.length}</Text>}
      />
    </SimpleGrid>
  );
}

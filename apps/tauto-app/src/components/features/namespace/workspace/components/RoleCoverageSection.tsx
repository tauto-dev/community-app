import { Box, Button, Card, Group, Text, ThemeIcon, Tooltip } from '@mantine/core';
import Link from 'next/link';
import { HiOutlineChevronRight, HiOutlineLockClosed, HiOutlinePlus, HiOutlineShieldCheck, HiOutlineUserGroup } from 'react-icons/hi';
import { ROUTES } from '@/config/constants';
import type { IAMRoleItem } from '@/components/features/namespace/workspace/types';
import { EntityCardGrid, EntityCardActions } from '@/components/ui';
import SectionTitle from './SectionTitle';

interface RoleCoverageSectionProps {
  namespace: string;
  roles: IAMRoleItem[];
  roleMembers: Record<string, number>;
  canWriteRoles: boolean;
  createDisabledReason?: string;
  rolesCreateEndpoint: string;
  rolesEndpoint: string;
  onDeleteRole?: (roleName: string) => void;
}

export default function RoleCoverageSection({
  namespace,
  roles,
  roleMembers,
  canWriteRoles,
  createDisabledReason,
  rolesCreateEndpoint,
  rolesEndpoint,
  onDeleteRole,
}: RoleCoverageSectionProps) {
  return (
    <EntityCardGrid
      header={<SectionTitle title="IAM Roles" count={roles.length} />}
      cols={{ base: 1, sm: 2 }}
      headerActions={
        <>
          <Tooltip label={createDisabledReason} disabled={canWriteRoles || !createDisabledReason}>
            <span>
              <Button component={Link} href={rolesCreateEndpoint} variant="light" color="teal" leftSection={<HiOutlinePlus size={14} />} size="xs" disabled={!canWriteRoles}>
                Add IAM Role
              </Button>
            </span>
          </Tooltip>
          <Button component={Link} href={rolesEndpoint} variant="subtle" size="xs" rightSection={<HiOutlineChevronRight size={14} />}>
            View all
          </Button>
        </>
      }
    >
      {roles.map((role) => {
        const isAdmin = role.name === 'admin';
        return (
          <Card key={role.id ?? role.name} withBorder radius="md" p="md" className="ws-card">
            <Group justify="space-between" align="center">
              <Group gap="sm" wrap="nowrap">
                <ThemeIcon size={32} radius="md" variant="light" color={isAdmin ? 'red' : 'indigo'}>
                  {isAdmin ? <HiOutlineShieldCheck size={16} /> : <HiOutlineUserGroup size={16} />}
                </ThemeIcon>
                <Box>
                  <Group gap={6}><Text fw={600}>{role.name}</Text>{isAdmin && <HiOutlineLockClosed size={14} />}</Group>
                  <Text size="xs" c="dimmed">{roleMembers[role.name] ?? 0} members</Text>
                </Box>
              </Group>
              <EntityCardActions
                entityLabel={role.name}
                viewHref={ROUTES.entityGet(namespace, 'roles', role.name)}
                editHref={ROUTES.entityUpdate(namespace, 'roles', role.name)}
                canWrite={canWriteRoles}
                readOnlyReason={createDisabledReason ?? 'Read-only'}
                onDelete={!isAdmin && onDeleteRole ? () => onDeleteRole(role.name) : undefined}
              />
            </Group>
          </Card>
        );
      })}
    </EntityCardGrid>
  );
}

import { Avatar, Badge, Box, Button, Card, Group, Text, Tooltip } from '@mantine/core';
import Link from 'next/link';
import { HiOutlineChevronRight, HiOutlineUserAdd } from 'react-icons/hi';
import { ROUTES } from '@/config/constants';
import type { User } from '@/components/features/namespace/workspace/types';
import { EntityCardGrid, EntityCardActions } from '@/components/ui';
import SectionTitle from './SectionTitle';

interface TeamSnapshotSectionProps {
  namespace: string;
  users: User[];
  canWriteUsers: boolean;
  inviteDisabledReason?: string;
  invitationsCreateEndpoint: string;
  usersEndpoint: string;
  onDeleteUser?: (userName: string) => void;
}

function getUserEmail(name: string, namespace: string) {
  return `${name.toLowerCase().replace(/\s+/g, '.')}@${namespace}.local`;
}

function getAvatarColor(name: string) {
  const initials = name.substring(0, 2).toUpperCase();
  if (initials === 'PI') return 'pink';
  if (initials === 'BA' || initials === 'AD') return 'orange';
  return 'grape';
}

export default function TeamSnapshotSection({
  namespace,
  users,
  canWriteUsers,
  inviteDisabledReason,
  invitationsCreateEndpoint,
  usersEndpoint,
  onDeleteUser,
}: TeamSnapshotSectionProps) {
  return (
    <EntityCardGrid
      header={<SectionTitle title="Team Snapshot" count={Math.min(users.length, 5)} />}
      headerActions={
        <>
          <Tooltip label={inviteDisabledReason} disabled={canWriteUsers || !inviteDisabledReason}>
            <span>
              <Button component={Link} href={invitationsCreateEndpoint} variant="light" color="teal" leftSection={<HiOutlineUserAdd size={16} />} disabled={!canWriteUsers}>
              Invite user
              </Button>
            </span>
          </Tooltip>
          <Button component={Link} href={usersEndpoint} variant="subtle" rightSection={<HiOutlineChevronRight size={16} />}>
            Open users
          </Button>
        </>
      }
    >
      {users.slice(0, 5).map((user) => {
        const isAdmin = user.roles?.some((role) => role.name === 'admin');
        return (
          <Card key={user.id} withBorder radius="md" p="md" className="ws-card">
            <Group justify="space-between" align="flex-start" wrap="nowrap">
              <Group gap="sm" wrap="nowrap" style={{ minWidth: 0 }}>
                <Avatar size={40} radius="md" variant="light" color={getAvatarColor(user.name)}>
                  {user.name.substring(0, 2).toUpperCase()}
                </Avatar>
                <Box style={{ minWidth: 0 }}>
                  <Text fw={600} truncate>{user.name}</Text>
                  <Text size="xs" c="dimmed" truncate>{getUserEmail(user.name, namespace)}</Text>
                </Box>
              </Group>
              <EntityCardActions
                entityLabel={user.name}
                viewHref={`${ROUTES.workspace(namespace)}/users/get/${encodeURIComponent(user.name)}`}
                editHref={`${ROUTES.workspace(namespace)}/users/update/${encodeURIComponent(user.name)}`}
                canWrite={canWriteUsers}
                onDelete={onDeleteUser ? () => onDeleteUser(user.name) : undefined}
              />
            </Group>
            <Group gap="xs" mt="sm">
              <Badge variant="light" color={isAdmin ? 'red' : 'blue'}>{isAdmin ? 'ADMIN' : 'USER'}</Badge>
            </Group>
          </Card>
        );
      })}
    </EntityCardGrid>
  );
}

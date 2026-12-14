'use client';

import { useMemo } from 'react';
import { ActionIcon, Group, Tooltip } from '@mantine/core';
import Link from 'next/link';
import { HiOutlineChevronRight, HiOutlineUserAdd } from 'react-icons/hi';
import type { ActionConfig } from '@/types';
import TableLayout from '@/components/ui/layout/Table';
import TableHeader from '@/components/ui/tables/Header';
import { MultipleEntitiesTableRows } from '@/components/ui/tables/Entity';
import type { InvitationItem } from '@/components/features/namespace/workspace/types';
import { copyLinkAction } from '@/components/ui/tables/rowLinkActions';
import SectionTitle from './SectionTitle';

interface InvitationsSectionProps {
  invitations: InvitationItem[];
  invitationTableKeys: string[];
  invitationCellsComponents: { default: any; [key: string]: any };
  canWriteInvitations: boolean;
  inviteDisabledReason?: string;
  invitationsCreateEndpoint: string;
  invitationsEndpoint: string;
  namespace: string;
}

const INVITATION_COLUMN_ALT_NAMES = ['User name or email', 'Expiration', 'Status', 'Created'];

export default function InvitationsSection({
  invitations,
  invitationTableKeys,
  invitationCellsComponents,
  canWriteInvitations,
  inviteDisabledReason,
  invitationsCreateEndpoint,
  invitationsEndpoint,
  namespace,
}: InvitationsSectionProps) {
  const columns = useMemo(() => [...invitationTableKeys, ''], [invitationTableKeys]);

  const rows = useMemo(
    () =>
      invitations.map((inv) => {
        const actions: ActionConfig[] = [];
        const copy = copyLinkAction(inv);
        if (copy) actions.push(copy);
        if (canWriteInvitations) actions.push({
          type: 'remove',
          entityName: String(inv.id),
          namespace,
          entityGroup: 'invitations',
          invitationAccepted: inv.used,
        });
        return { invitation: inv, actions };
      }),
    [invitations, canWriteInvitations, namespace]
  );

  return (
    <>
      <Group justify="space-between" align="baseline" mb="md" wrap="wrap">
        <SectionTitle title="Invitations" count={invitations.length} />
        <Group gap={4}>
          <Tooltip label={canWriteInvitations ? "Invite member" : (inviteDisabledReason ?? "Read-only")}>
            <ActionIcon
              component={Link}
              href={invitationsCreateEndpoint}
              variant="subtle"
              color="teal"
              className="ws-action-icon"
              disabled={!canWriteInvitations}
              aria-label="Invite member"
            >
              <HiOutlineUserAdd size={16} />
            </ActionIcon>
          </Tooltip>
          <Tooltip label="Open invitations">
            <ActionIcon
              component={Link}
              href={invitationsEndpoint}
              variant="subtle"
              color="gray"
              className="ws-action-icon"
              aria-label="Open invitations"
            >
              <HiOutlineChevronRight size={16} />
            </ActionIcon>
          </Tooltip>
        </Group>
      </Group>
      <TableLayout>
        <TableHeader columns={columns} columnsAltNames={INVITATION_COLUMN_ALT_NAMES}>
          {rows.map(({ invitation: inv, actions }, index) => (
            <MultipleEntitiesTableRows
              key={inv.id}
              entity={inv as unknown as Record<string, unknown>}
              keys={invitationTableKeys}
              cellsComponents={invitationCellsComponents}
              actions={actions}
              rowIndex={index}
            />
          ))}
        </TableHeader>
      </TableLayout>
    </>
  );
}

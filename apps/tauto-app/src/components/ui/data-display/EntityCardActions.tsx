'use client';

import { ActionIcon, Group, Tooltip } from '@mantine/core';
import Link from 'next/link';
import { HiOutlineEye, HiOutlinePencil, HiOutlineTrash } from 'react-icons/hi';

export interface EntityCardActionsProps {
  /** Label used for aria-label (e.g. "user" → "View user") */
  entityLabel: string;
  /** Link href for the view action */
  viewHref: string;
  /** Link href for the edit action; omit to hide the edit button */
  editHref?: string;
  /** Whether edit/delete actions are enabled */
  canWrite: boolean;
  /** Tooltip shown when canWrite is false */
  readOnlyReason?: string;
  /** Called when delete is clicked; omit to hide the delete button */
  onDelete?: () => void;
}

/**
 * Reusable View / Edit / Delete action icons for workspace entity cards.
 */
export function EntityCardActions({
  entityLabel,
  viewHref,
  editHref,
  canWrite,
  readOnlyReason = 'Read-only access',
  onDelete,
}: EntityCardActionsProps) {
  return (
    <Group gap={4} className="ws-card-actions">
      <Tooltip label={`View ${entityLabel}`}>
        <ActionIcon
          component={Link}
          href={viewHref}
          variant="subtle"
          color="gray"
          className="ws-action-icon"
          aria-label={`View ${entityLabel}`}
        >
          <HiOutlineEye size={16} />
        </ActionIcon>
      </Tooltip>
      {editHref && (
        <Tooltip label={canWrite ? `Edit ${entityLabel}` : readOnlyReason}>
          <ActionIcon
            component={Link}
            href={editHref}
            variant="subtle"
            color="gray"
            className="ws-action-icon"
            disabled={!canWrite}
            aria-label={`Edit ${entityLabel}`}
          >
            <HiOutlinePencil size={16} />
          </ActionIcon>
        </Tooltip>
      )}
      {onDelete && (
        <Tooltip label={canWrite ? `Delete ${entityLabel}` : readOnlyReason}>
          <ActionIcon
            variant="subtle"
            color="red"
            className="ws-action-icon"
            onClick={onDelete}
            disabled={!canWrite}
            aria-label={`Delete ${entityLabel}`}
          >
            <HiOutlineTrash size={16} />
          </ActionIcon>
        </Tooltip>
      )}
    </Group>
  );
}

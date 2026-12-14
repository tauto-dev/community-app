'use client';

import UpdateButton from '@/components/ui/buttons/Update';
import { useModalClose } from '@/components/ui/layout/Modal';
import { ROUTES, UPDATABLE_ENTITY_GROUPS } from '@/config/constants';

/**
 * Links to the update form, which opens as a modal in both cases.
 *
 * Inside an intercepted-route modal, `update/[name]` is intercepted and opens
 * as a nested modal. A standalone `get/[name]` page sits below the level
 * interception matches from, so the same link would render the full update
 * page; there the detail route opts into its own server-rendered modal with
 * `?edit=1` instead (see EntityUpdateModal).
 */
export default function UpdateAction({
  namespace,
  entityGroup,
  name,
}: {
  namespace: string;
  entityGroup: string;
  name: string;
}) {
  const insideModal = useModalClose() !== null;

  // Invitations and runs are created and deleted, never edited.
  if (!UPDATABLE_ENTITY_GROUPS.has(entityGroup)) return null;

  const href = insideModal
    ? ROUTES.entityUpdate(namespace, entityGroup, name)
    : `${ROUTES.entityGet(namespace, entityGroup, name)}/edit`;

  return <UpdateButton href={href}>Update</UpdateButton>;
}

import { Text } from "@mantine/core";
import { modals } from "@mantine/modals";
import { deleteEntityAction } from '@/server/actions/run.actions';
import { notifyActionResult } from '@/lib/notifications';


export default function ConfirmRemove(
  entity_name: string,
  namespace: string,
  entity_group: string,
  token?: string,
  onSuccess?: () => void,
  onClose?: () => void,
  invitationAccepted?: boolean,
) {
  const isInvitation = entity_group === "invitations";
  const isAcceptedInvitation = isInvitation && Boolean(invitationAccepted);

  const modalTitle = isAcceptedInvitation
    ? 'Remove invitation'
    : isInvitation
      ? 'Cancel invitation'
      : `Delete ${entity_name ?? "ressource"}`;
  const modalMessage = isAcceptedInvitation
    ? "This invitation was already accepted. Removing it only deletes the invitation record \u2014 it will not revoke the member's access to this workspace."
    : isInvitation
      ? 'Are you sure you want to cancel this invitation?'
      : `Are you sure you want to delete ${entity_name ?? "it"} ?`;

  modals.openConfirmModal({
    title: modalTitle,
    centered: true,
    children: (
      <Text size="sm">
        {isInvitation ? modalMessage : <><span>Are you sure you want to delete </span><b>{entity_name ?? "it"}</b><span> ?</span></>}
      </Text>
    ),
    labels: {
      confirm: isAcceptedInvitation ? 'Remove invitation' : isInvitation ? 'Cancel invitation' : `Delete ${entity_name ?? 'resource'}`,
      cancel: (
        <div className="text-content-muted hover:text-content-primary outline-none transition-colors">
          {isInvitation ? 'Keep invitation' : "Don\u2019t delete"}
        </div>
      ),
    },
    confirmProps: { color: 'red' },
    onConfirm: async () => {
      const result = await deleteEntityAction(entity_group as any, entity_name ?? token ?? '', namespace);
      if (notifyActionResult(result, {
        successTitle: isAcceptedInvitation ? 'Invitation removed' : isInvitation ? 'Invitation canceled' : 'Deleted',
        successMessage: isAcceptedInvitation
          ? "The invitation record was removed. The member's access was not affected."
          : isInvitation
            ? 'The invitation has been canceled successfully.'
            : `${entity_name ?? 'Resource'} has been deleted successfully.`,
        errorTitle: isInvitation ? (isAcceptedInvitation ? 'Remove failed' : 'Cancel failed') : 'Delete failed',
        errorMessage: isInvitation
          ? 'Could not remove the invitation. Please try again.'
          : `Could not delete ${entity_name ?? 'resource'}. It may be in use or you may lack permission.`,
      })) {
        onSuccess?.();
      }
    },
    onClose: () => onClose?.(),
  });
}

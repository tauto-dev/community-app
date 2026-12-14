import EntityPage from "@/components/ui/layout/EntityPage";
import ModalLayout from "@/components/ui/layout/Modal";
import { ErrorBoundary } from "@/components/ui/feedback/ErrorBoundary";
import { Invitation } from "@/types";
import { getInvitations } from "@/server/services/api.service";


export default async function InvitationsPage() {
  const invitations = await getInvitations();

  invitations.forEach((entity: Invitation) => {
    if (new Date(entity.expires_at) < new Date()) {
      entity.disableActions = true;
    }
  });

  return (
    <ModalLayout size="xl">
      <ErrorBoundary>
        <EntityPage<Invitation>
          namespace=""
          entityGroup="invitations"
          entities={invitations}
          columnsName={["namespace_name", "expires_at"]}
          columnsAltNames={["namespace", "expiration"]}
          disableCreateButton={true}
          actionData={{
            join: {},
            remove: {},
          }}
          onEmptyMessage="You have not been invited to join any workspace yet."
        />
      </ErrorBoundary>
    </ModalLayout>
  );
}

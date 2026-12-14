import InviteForm from "@/components/features/entity/forms/Invite";
import ModalLayout from "@/components/ui/layout/Modal";
import { getApiConfig } from "@/lib/api/root-config";
import { isCommunity } from "@/lib/edition";
import { getRoles } from "@/server/services/api.service";
import { getNamespacePermissionMap } from "@/lib/auth/namespace-permissions";

export default async function InvitationCreateModal({
  params,
}: {
  params: Promise<{ namespace: string }>;
}) {
  const { namespace } = await params;
  const [{ items: roles }, grantable, apiConfig] = await Promise.all([
    getRoles(namespace),
    getNamespacePermissionMap(namespace),
    getApiConfig(),
  ]);

  return (
    <ModalLayout title="Invite someone to join your namespace" size="lg" fallbackHref={`/core/${namespace}/workspace/invitations`}>
      <InviteForm
        namespace={namespace}
        availableRoles={roles}
        grantable={grantable}
      isCommunity={isCommunity(apiConfig)}
      />
    </ModalLayout>
  );
}

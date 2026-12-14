import GetAny from "@/components/features/entity/detail/Any";
import ModalLayout from "@/components/ui/layout/Modal";

export default async function InvitationModal({
  params,
}: {
  params: Promise<{ namespace: string; token: string }>;
}) {
  const { namespace, token } = await params;
  return (
    <ModalLayout size="lg" fallbackHref={`/core/${namespace}/workspace/invitations`}>
      <GetAny namespace={namespace} name={token} entityGroup="invitations" />
    </ModalLayout>
  );
}

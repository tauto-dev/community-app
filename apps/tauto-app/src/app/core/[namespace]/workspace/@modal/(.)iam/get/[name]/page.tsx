import GetAny from "@/components/features/entity/detail/Any";
import ModalLayout from "@/components/ui/layout/Modal";

export default async function RoleDetailModal({
  params,
}: {
  params: Promise<{ namespace: string; name: string }>;
}) {
  const { namespace, name } = await params;
  const isActionable = name !== "admin";
  return (
    <ModalLayout size="xl">
      <GetAny namespace={namespace} name={name} entityGroup="roles" isActionable={isActionable} />
    </ModalLayout>
  );
}

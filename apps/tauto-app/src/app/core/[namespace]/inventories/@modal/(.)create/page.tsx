import InventoryForm from "@/components/features/entity/forms/Inventory";
import ModalLayout from "@/components/ui/layout/Modal";
import { getHosts } from "@/server/services/api.service";


export default async function Create({
  params,
}: {
  params: Promise<{ namespace: string }>;
}) {
  const { namespace } = await params;
  const { items: hosts } = await getHosts(namespace);

  return (
    <ModalLayout title="Create an inventory" size="xl">
      <InventoryForm
        hosts={hosts}
        namespace={namespace}
      />
    </ModalLayout>
  );
}

import InventoryForm from "@/components/features/entity/forms/Inventory";
import { getHosts } from "@/server/services/api.service";


export default async function Create({
  params,
}: {
  params: Promise<{ namespace: string }>;
}) {
  const { namespace } = await params;
  const { items: hosts } = await getHosts(namespace);

  return (
    <InventoryForm
      hosts={hosts}
      namespace={namespace}
    />
  );
}

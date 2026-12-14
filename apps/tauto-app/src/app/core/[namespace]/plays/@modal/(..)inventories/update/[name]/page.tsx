import InventoryUpdateModal from "@/components/features/entity/modals/InventoryUpdateModal";

export default async function UpdateInventoryModalPage({
  params,
}: {
  params: Promise<{ namespace: string; name: string }>;
}) {
  const { namespace, name } = await params;
  return <InventoryUpdateModal namespace={namespace} name={name} />;
}

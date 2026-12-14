import InventoryForm from "@/components/features/entity/forms/Inventory";
import { getHosts, getInventory, getResourceVersion } from "@/server/services/api.service";


export default async function Update({
  params,
  searchParams,
}: {
  params: Promise<{ namespace: string; name: string }>;
  searchParams?: Promise<{ revision?: string }>;
}) {
  const { namespace, name } = await params;
  const [resolvedSearchParams, inventory, { items: hosts }] = await Promise.all([
    searchParams ? searchParams : Promise.resolve(undefined),
    getInventory(namespace, name),
    getHosts(namespace),
  ]);
  const revision = Number(resolvedSearchParams?.revision);

  let revisionSnapshot: Record<string, any> | undefined;
  if (Number.isInteger(revision) && revision > 0) {
    const version = await getResourceVersion("inventories", namespace, name, revision);
    revisionSnapshot = version?.snapshot ?? undefined;
  }

  const initialData = revisionSnapshot
    ? ({
      ...revisionSnapshot,
      name: revisionSnapshot?.name ?? inventory.name,
    } as typeof inventory)
    : inventory;

  return (
    <InventoryForm
      initialData={initialData}
      hosts={hosts}
      entityName={name}
      namespace={namespace}
    />
  );
}

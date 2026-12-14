import InventoryForm from "@/components/features/entity/forms/Inventory";
import ModalLayout from "@/components/ui/layout/Modal";
import { getHosts, getInventory } from "@/server/services/api.service";

export default async function InventoryUpdateModal({
  namespace,
  name,
  fallbackHref,
  preferFallback,
}: {
  namespace: string;
  name: string;
  /** Where closing goes when there is no history entry to return to. */
  fallbackHref?: string;
  /** Close via `fallbackHref` rather than `back()` (deep-linked modal). */
  preferFallback?: boolean;
}) {
  const [inventory, { items: hosts }] = await Promise.all([
    getInventory(namespace, name),
    getHosts(namespace),
  ]);

  return (
    <ModalLayout title={`Edit ${name}`} size="xl" fallbackHref={fallbackHref} preferFallback={preferFallback}>
      <InventoryForm
        initialData={inventory}
        hosts={hosts}
        entityName={name}
        namespace={namespace}
      />
    </ModalLayout>
  );
}

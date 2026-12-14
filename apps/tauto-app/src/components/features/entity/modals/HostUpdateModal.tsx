import HostForm from "@/components/features/entity/forms/Host";
import ModalLayout from "@/components/ui/layout/Modal";
import { getCredentials, getHost } from "@/server/services/api.service";

export default async function HostUpdateModal({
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
  const [host, { items: credentials }] = await Promise.all([
    getHost(namespace, name),
    getCredentials(namespace),
  ]);

  return (
    <ModalLayout title={`Edit ${name}`} size="xl" fallbackHref={fallbackHref} preferFallback={preferFallback}>
      <HostForm
        initialData={host}
        credentials={credentials}
        entityName={name}
        namespace={namespace}
      />
    </ModalLayout>
  );
}

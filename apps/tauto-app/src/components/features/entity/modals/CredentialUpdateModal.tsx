import CredentialForm from "@/components/features/entity/forms/Credential";
import ModalLayout from "@/components/ui/layout/Modal";
import { getCredential, getCredentialNamesByType } from "@/server/services/api.service";

export default async function CredentialUpdateModal({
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
  const credential = await getCredential(namespace, name);
  const stores = (await getCredentialNamesByType(namespace, ["hashicorp_vault", "aws_secrets_manager"])).map(
    (c) => c.name
  );

  return (
    <ModalLayout title={`Edit ${name}`} size="lg" fallbackHref={fallbackHref} preferFallback={preferFallback}>
      <CredentialForm
        initialData={credential}
        entityName={name}
        namespace={namespace}
        secretStores={stores}
      />
    </ModalLayout>
  );
}

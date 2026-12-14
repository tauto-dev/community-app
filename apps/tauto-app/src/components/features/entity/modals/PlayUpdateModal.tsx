import PlayForm from "@/components/features/entity/forms/Play";
import { getConnectedNetworkItems } from "@/edition/server";
import ModalLayout from "@/components/ui/layout/Modal";
import {
  getAnsibleVersions,
  getRunnerNames,
  getInventories,
  getPlay,
  getProjects,
  getVaultCredentialNames,
} from "@/server/services/api.service";

export default async function PlayUpdateModal({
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
  const [
    play,
    { items: inventories },
    { items: projects },
    connectedNetworks,
    ansibleVersions,
    runners,
    vaultCredentials,
  ] = await Promise.all([
    getPlay(namespace, name),
    getInventories(namespace),
    getProjects(namespace),
    getConnectedNetworkItems(namespace),
    getAnsibleVersions(namespace),
    getRunnerNames(namespace),
    getVaultCredentialNames(namespace),
  ]);

  return (
    <ModalLayout title={`Edit ${name}`} size="xl" fallbackHref={fallbackHref} preferFallback={preferFallback}>
      <PlayForm
        initialData={play}
        inventories={inventories}
        projects={projects}
        connectedNetworks={connectedNetworks}
        runners={runners}
        vaultCredentials={vaultCredentials}
        ansibleVersions={ansibleVersions}
        entityName={name}
        namespace={namespace}
      />
    </ModalLayout>
  );
}

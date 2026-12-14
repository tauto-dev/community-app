import PlayForm from "@/components/features/entity/forms/Play";
import { getConnectedNetworkItems } from "@/edition/server";
import ModalLayout from "@/components/ui/layout/Modal";
import { getAnsibleVersions, getProjects, getInventories, getRunnerNames, getVaultCredentialNames } from "@/server/services/api.service";


export default async function Create({
  params,
}: {
  params: Promise<{ namespace: string }>;
}) {
  const { namespace } = await params;
  const [{ items: inventories }, { items: projects }, connectedNetworks, ansibleVersions, runners, vaultCredentials] =
    await Promise.all([
      getInventories(namespace),
      getProjects(namespace),
      getConnectedNetworkItems(namespace),
      getAnsibleVersions(namespace),
      getRunnerNames(namespace),
      getVaultCredentialNames(namespace),
    ]);

  return (
    <ModalLayout size="xl" title="Create a play">
      <PlayForm
        inventories={inventories}
        projects={projects}
        connectedNetworks={connectedNetworks}
        runners={runners}
        vaultCredentials={vaultCredentials}
        ansibleVersions={ansibleVersions}
        namespace={namespace}
      />
    </ModalLayout>
  );
}

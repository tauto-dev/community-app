import PlayForm from "@/components/features/entity/forms/Play";
import { getConnectedNetworkItems } from "@/edition/server";
import { getAnsibleVersions, getRunnerNames, getInventories, getProjects, getVaultCredentialNames } from "@/server/services/api.service";


export default async function Create({
  params,
}: {
  params: Promise<{ namespace: string }>;
}) {
  const { namespace } = await params;
  const [{ items: inventories }, { items: projects }, connectedNetworks, ansibleVersions, runners, vaultCredentials] =
    await Promise.all([getInventories(namespace), getProjects(namespace), getConnectedNetworkItems(namespace), getAnsibleVersions(namespace), getRunnerNames(namespace), getVaultCredentialNames(namespace)]);

  return (
    <PlayForm
      inventories={inventories}
      projects={projects}
      connectedNetworks={connectedNetworks}
        runners={runners}
        vaultCredentials={vaultCredentials}
      ansibleVersions={ansibleVersions}
      namespace={namespace}
    />
  );
}

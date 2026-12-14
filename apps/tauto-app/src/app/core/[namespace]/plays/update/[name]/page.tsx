import PlayForm from "@/components/features/entity/forms/Play";
import { getConnectedNetworkItems } from "@/edition/server";
import { getAnsibleVersions, getRunnerNames, getInventories, getProjects, getPlay, getResourceVersion, getVaultCredentialNames } from "@/server/services/api.service";


export default async function Update({
  params,
  searchParams,
}: {
  params: Promise<{ namespace: string; name: string }>;
  searchParams?: Promise<{ revision?: string }>;
}) {
  const { namespace, name } = await params;
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const [play, { items: inventories }, { items: projects }, connectedNetworks, ansibleVersions, runners, vaultCredentials] =
    await Promise.all([getPlay(namespace, name), getInventories(namespace), getProjects(namespace), getConnectedNetworkItems(namespace), getAnsibleVersions(namespace), getRunnerNames(namespace), getVaultCredentialNames(namespace)]);
  const revision = Number(resolvedSearchParams?.revision);

  let revisionSnapshot: Record<string, any> | undefined;
  if (Number.isInteger(revision) && revision > 0) {
    const version = await getResourceVersion("plays", namespace, name, revision);
    revisionSnapshot = version?.snapshot ?? undefined;
  }

  const initialData = revisionSnapshot
    ? ({
      ...revisionSnapshot,
      name: revisionSnapshot?.name ?? play.name,
    } as typeof play)
    : play;

  return (
    <PlayForm
      initialData={initialData}
      inventories={inventories}
      projects={projects}
      connectedNetworks={connectedNetworks}
        runners={runners}
        vaultCredentials={vaultCredentials}
      ansibleVersions={ansibleVersions}
      entityName={name}
      namespace={namespace}
    />
  );
}

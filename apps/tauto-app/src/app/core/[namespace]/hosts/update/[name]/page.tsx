"use server";

import HostForm from "@/components/features/entity/forms/Host";
import { getCredentials, getHost, getResourceVersion } from "@/server/services/api.service";


export default async function Update({
  params,
  searchParams,
}: {
  params: Promise<{ namespace: string; name: string }>;
  searchParams?: Promise<{ revision?: string }>;
}) {
  const { namespace, name } = await params;
  const [resolvedSearchParams, host, { items: credentials }] = await Promise.all([
    searchParams ? searchParams : Promise.resolve(undefined),
    getHost(namespace, name),
    getCredentials(namespace),
  ]);
  const revision = Number(resolvedSearchParams?.revision);

  let revisionSnapshot: Record<string, any> | undefined;
  if (Number.isInteger(revision) && revision > 0) {
    const version = await getResourceVersion("hosts", namespace, name, revision);
    revisionSnapshot = version?.snapshot ?? undefined;
  }

  const initialData = revisionSnapshot
    ? ({
      ...revisionSnapshot,
      name: revisionSnapshot?.name ?? host.name,
    } as typeof host)
    : host;

  return (
    <HostForm
      initialData={initialData}
      credentials={credentials}
      entityName={name}
      namespace={namespace}
    />
  );
}

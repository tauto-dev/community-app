"use server";

import CredentialForm from "@/components/features/entity/forms/Credential";
import {
  getCredential,
  getCredentialNamesByType,
  getResourceVersion,
} from "@/server/services/api.service";


interface PageProps {
  params: Promise<{
    namespace: string;
    name: string;
  }>;
  searchParams?: Promise<{
    revision?: string;
  }>;
}

export default async function Update({ params, searchParams }: PageProps) {
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const revision = Number(resolvedSearchParams?.revision);
  const { namespace, name } = await params;
  const credential = await getCredential(namespace, name);
  const stores = (await getCredentialNamesByType(namespace, ["hashicorp_vault", "aws_secrets_manager"])).map(
    (c) => c.name
  );
  let revisionSnapshot: Record<string, any> | undefined;

  if (Number.isInteger(revision) && revision > 0) {
    const version = await getResourceVersion("credentials", namespace, name, revision);
    revisionSnapshot = version?.snapshot ?? undefined;
  }

  const initialData = revisionSnapshot
    ? ({
      ...revisionSnapshot,
      name: revisionSnapshot?.name ?? credential.name,
    } as typeof credential)
    : credential;

  return (
    <CredentialForm
      initialData={initialData}
      entityName={name}
      namespace={namespace}
      secretStores={stores}
    />
  );
}

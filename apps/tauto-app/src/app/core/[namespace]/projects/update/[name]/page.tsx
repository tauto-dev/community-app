"use server";

import ProjectForm from "@/components/features/entity/forms/Project";
import { getCredentials, getProject, getResourceVersion } from "@/server/services/api.service";


export default async function Update({
  params,
  searchParams,
}: {
  params: Promise<{ namespace: string; name: string }>;
  searchParams?: Promise<{ revision?: string }>;
}) {
  const { namespace, name } = await params;
  const [resolvedSearchParams, project, { items: credentials }] = await Promise.all([
    searchParams ? searchParams : Promise.resolve(undefined),
    getProject(namespace, name),
    getCredentials(namespace),
  ]);
  const revision = Number(resolvedSearchParams?.revision);

  let revisionSnapshot: Record<string, any> | undefined;
  if (Number.isInteger(revision) && revision > 0) {
    const version = await getResourceVersion("projects", namespace, name, revision);
    revisionSnapshot = version?.snapshot ?? undefined;
  }

  const initialData = revisionSnapshot
    ? ({
      ...revisionSnapshot,
      name: revisionSnapshot?.name ?? project.name,
    } as typeof project)
    : project;

  return (
    <ProjectForm
      initialData={initialData}
      credentials={credentials}
      projectName={name}
      namespace={namespace}
    />
  );
}

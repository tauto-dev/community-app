"use server";

import ProjectForm from "@/components/features/entity/forms/Project";
import { getCredentials } from "@/server/services/api.service";


export default async function Create({
  params,
}: {
  params: Promise<{ namespace: string }>;
}) {
  const { namespace } = await params;
  const { items: credentials } = await getCredentials(namespace);

  return (
    <ProjectForm
      credentials={credentials}
      namespace={namespace}
    />
  );
}

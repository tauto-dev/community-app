"use server";

import HostForm from "@/components/features/entity/forms/Host";
import { getCredentials } from "@/server/services/api.service";


export default async function Create({
  params,
}: {
  params: Promise<{ namespace: string }>;
}) {
  const { namespace } = await params;
  const { items: credentials } = await getCredentials(namespace);

  return (
    <HostForm
      credentials={credentials}
      namespace={namespace}
    />
  );
}

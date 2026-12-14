import CredentialForm from "@/components/features/entity/forms/Credential";
import { getCredentialNamesByType } from "@/server/services/api.service";

export default async function Create({
  params,
}: {
  params: Promise<{ namespace: string }>;
}) {
  const { namespace } = await params;
  const stores = (await getCredentialNamesByType(namespace, ["hashicorp_vault", "aws_secrets_manager"])).map(
    (c) => c.name
  );
  return (
    <CredentialForm namespace={namespace} secretStores={stores} />
  );
}

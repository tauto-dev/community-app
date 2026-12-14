import CredentialUpdateModal from "@/components/features/entity/modals/CredentialUpdateModal";

export default async function UpdateCredentialModalPage({
  params,
}: {
  params: Promise<{ namespace: string; name: string }>;
}) {
  const { namespace, name } = await params;
  return <CredentialUpdateModal namespace={namespace} name={name} />;
}

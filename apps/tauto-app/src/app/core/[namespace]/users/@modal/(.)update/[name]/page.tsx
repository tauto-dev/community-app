import NamespaceUserUpdateModal from "@/components/features/entity/modals/NamespaceUserUpdateModal";

export default async function UpdateNamespaceUserModalPage({
  params,
}: {
  params: Promise<{ namespace: string; name: string }>;
}) {
  const { namespace, name } = await params;
  return <NamespaceUserUpdateModal namespace={namespace} name={name} />;
}

import IAMRoleUpdateModal from "@/components/features/entity/modals/IAMRoleUpdateModal";

export default async function UpdateIAMRoleModalPage({
  params,
}: {
  params: Promise<{ namespace: string; name: string }>;
}) {
  const { namespace, name } = await params;
  return <IAMRoleUpdateModal namespace={namespace} name={name} />;
}

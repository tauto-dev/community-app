import GetAny from "@/components/features/entity/detail/Any";

export default async function UserPage({
  params,
}: {
  params: Promise<{ namespace: string; name: string }>;
}) {
  const { namespace, name } = await params;
  return <GetAny namespace={namespace} name={name} entityGroup="users" />;
}

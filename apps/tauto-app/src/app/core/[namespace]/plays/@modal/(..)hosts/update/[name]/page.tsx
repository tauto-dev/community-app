import HostUpdateModal from "@/components/features/entity/modals/HostUpdateModal";

export default async function UpdateHostModalPage({
  params,
}: {
  params: Promise<{ namespace: string; name: string }>;
}) {
  const { namespace, name } = await params;
  return <HostUpdateModal namespace={namespace} name={name} />;
}

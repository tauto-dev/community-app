import PlayUpdateModal from "@/components/features/entity/modals/PlayUpdateModal";

export default async function UpdatePlayModalPage({
  params,
}: {
  params: Promise<{ namespace: string; name: string }>;
}) {
  const { namespace, name } = await params;
  return <PlayUpdateModal namespace={namespace} name={name} />;
}

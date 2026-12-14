import ProjectUpdateModal from "@/components/features/entity/modals/ProjectUpdateModal";

export default async function UpdateProjectModalPage({
  params,
}: {
  params: Promise<{ namespace: string; name: string }>;
}) {
  const { namespace, name } = await params;
  return <ProjectUpdateModal namespace={namespace} name={name} />;
}

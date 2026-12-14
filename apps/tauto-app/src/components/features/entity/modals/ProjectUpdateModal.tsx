import ProjectForm from "@/components/features/entity/forms/Project";
import ModalLayout from "@/components/ui/layout/Modal";
import { getCredentials, getProject } from "@/server/services/api.service";

export default async function ProjectUpdateModal({
  namespace,
  name,
  fallbackHref,
  preferFallback,
}: {
  namespace: string;
  name: string;
  /** Where closing goes when there is no history entry to return to. */
  fallbackHref?: string;
  /** Close via `fallbackHref` rather than `back()` (deep-linked modal). */
  preferFallback?: boolean;
}) {
  const [project, { items: credentials }] = await Promise.all([
    getProject(namespace, name),
    getCredentials(namespace),
  ]);

  return (
    <ModalLayout title={`Edit ${name}`} size="xl" fallbackHref={fallbackHref} preferFallback={preferFallback}>
      <ProjectForm
        initialData={project}
        credentials={credentials}
        projectName={name}
        namespace={namespace}
      />
    </ModalLayout>
  );
}

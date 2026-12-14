import IAMRoleForm from "@/components/features/entity/forms/IAMRole";
import ModalLayout from "@/components/ui/layout/Modal";
import { getBlueprints, getRole } from "@/server/services/api.service";
import { getNamespacePermissionMap } from "@/lib/auth/namespace-permissions";

export default async function IAMRoleUpdateModal({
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
  const [role, blueprints, grantable] = await Promise.all([
    getRole(namespace, name),
    getBlueprints(namespace),
    getNamespacePermissionMap(namespace),
  ]);

  const endpoints = Array.isArray(blueprints) ? blueprints.filter(Boolean) : [];

  return (
    <ModalLayout title={`Edit IAM Role: ${name}`} size="xl" fallbackHref={fallbackHref} preferFallback={preferFallback}>
      <IAMRoleForm
        initialData={role}
        entityName={name}
        namespace={namespace}
        availableEndpoints={endpoints.filter((e) => e !== "static" && e !== "not_found")}
        endpointDisplayNames={{ namespace_users: "users", namespace: "namespace" }}
        grantable={grantable}
      />
    </ModalLayout>
  );
}

import IAMRoleForm from "@/components/features/entity/forms/IAMRole";
import ModalLayout from "@/components/ui/layout/Modal";
import { getBlueprints } from "@/server/services/api.service";
import { getNamespacePermissionMap } from "@/lib/auth/namespace-permissions";

export default async function CreateIAMRoleModal({
  params,
}: {
  params: Promise<{ namespace: string }>;
}) {
  const { namespace } = await params;
  const [blueprints, grantable] = await Promise.all([
    getBlueprints(namespace),
    getNamespacePermissionMap(namespace),
  ]);
  const endpoints = Array.isArray(blueprints) ? blueprints.filter(Boolean) : [];

  return (
    <ModalLayout size="xl" title="Create IAM Role">
      <IAMRoleForm
        namespace={namespace}
        availableEndpoints={endpoints.filter(
          (e) => e !== "static" && e !== "not_found"
        )}
        endpointDisplayNames={{ namespace_users: "users", namespace: "namespace" }}
        grantable={grantable}
      />
    </ModalLayout>
  );
}


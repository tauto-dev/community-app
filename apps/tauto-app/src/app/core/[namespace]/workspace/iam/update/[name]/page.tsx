import { nameTitle } from "@/lib/metadata";
import IAMRoleForm from "@/components/features/entity/forms/IAMRole";
import { getRole, getBlueprints } from "@/server/services/api.service";
import { getNamespacePermissionMap } from "@/lib/auth/namespace-permissions";

export const generateMetadata = nameTitle((n) => `Edit ${n}`);

export default async function Update({
  params,
}: {
  params: Promise<{ namespace: string; name: string }>;
}) {
  const { namespace, name } = await params;

  const role = await getRole(namespace, name);
  const [blueprints, grantable] = await Promise.all([
    getBlueprints(namespace),
    getNamespacePermissionMap(namespace),
  ]);
  const endpoints = Array.isArray(blueprints) ? blueprints.filter(Boolean) : [];

  return (
    <IAMRoleForm
      initialData={role}
      entityName={`${role.name}`}
      namespace={namespace}
      availableEndpoints={endpoints.filter(
        (e) => e !== "static" && e !== "not_found"
      )}
      endpointDisplayNames={{ namespace_users: "users", namespace: "namespace" }}
      grantable={grantable}
    />
  );
}


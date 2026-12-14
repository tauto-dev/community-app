import type { Metadata } from "next";
import IAMRoleForm from "@/components/features/entity/forms/IAMRole";
import { getBlueprints } from "@/server/services/api.service";
import { getNamespacePermissionMap } from "@/lib/auth/namespace-permissions";

export const metadata: Metadata = { title: "New role" };

export default async function Create({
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
    <IAMRoleForm
      namespace={namespace}
      availableEndpoints={endpoints.filter(
        (e) => e !== "static" && e !== "not_found"
      )}
      endpointDisplayNames={{ namespace_users: "users", namespace: "namespace" }}
      grantable={grantable}
    />
  );
}


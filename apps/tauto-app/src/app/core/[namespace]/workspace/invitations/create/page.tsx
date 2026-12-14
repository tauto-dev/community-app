import type { Metadata } from "next";
import InviteForm from "@/components/features/entity/forms/Invite";
import { getApiConfig } from "@/lib/api/root-config";
import { isCommunity } from "@/lib/edition";
import { getRoles } from "@/server/services/api.service";
import { getNamespacePermissionMap } from "@/lib/auth/namespace-permissions";

export const metadata: Metadata = { title: "New invitation" };

export default async function InvitationCreatePage({
  params,
}: {
  params: Promise<{ namespace: string }>;
}) {
  const { namespace } = await params;
  const [{ items: roles }, grantable, apiConfig] = await Promise.all([
    getRoles(namespace),
    getNamespacePermissionMap(namespace),
    getApiConfig(),
  ]);

  return (
    <InviteForm
      namespace={namespace}
      availableRoles={roles}
      grantable={grantable}
      isCommunity={isCommunity(apiConfig)}
    />
  );
}

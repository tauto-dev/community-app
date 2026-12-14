"use server";

import NamespaceUserForm from "@/components/features/entity/forms/NamespaceUser";
import { getNamespaceUser, getRoles, getSSOConnections } from "@/server/services/api.service";
import { getNamespacePermissionMap } from "@/lib/auth/namespace-permissions";
import type { SSOConnection } from "@/types";


export default async function Update({
  params,
}: {
  params: Promise<{ namespace: string; name: string }>;
}) {
  const { namespace, name } = await params;

  const [user, { items: roles }, ssoConns, grantable] = await Promise.all([
    getNamespaceUser(namespace, name),
    getRoles(namespace),
    getSSOConnections(namespace),
    getNamespacePermissionMap(namespace),
  ]);

  const activeConn = (ssoConns as SSOConnection[] | undefined)?.find(
    (c) => c.enabled && c.role_sync_mode !== 'none'
  );
  const ssoManagesRoles = !!activeConn;
  const ssoProviderName = activeConn?.name;

  return (
    <NamespaceUserForm
      initialData={user}
      roles={roles}
      grantable={grantable}
      entityName={name}
      namespace={namespace}
      ssoManagesRoles={ssoManagesRoles}
      ssoProviderName={ssoProviderName}
    />
  );
}

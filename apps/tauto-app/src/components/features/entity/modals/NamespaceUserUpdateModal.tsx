import NamespaceUserForm from "@/components/features/entity/forms/NamespaceUser";
import ModalLayout from "@/components/ui/layout/Modal";
import { getNamespaceUser, getRoles, getSSOConnections } from "@/server/services/api.service";
import { getNamespacePermissionMap } from "@/lib/auth/namespace-permissions";
import type { SSOConnection } from "@/types";

export default async function NamespaceUserUpdateModal({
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
  const [user, { items: roles }, ssoConns, grantable] = await Promise.all([
    getNamespaceUser(namespace, name),
    getRoles(namespace),
    getSSOConnections(namespace),
    getNamespacePermissionMap(namespace),
  ]);

  const activeConn = (ssoConns as SSOConnection[] | undefined)?.find(
    (c) => c.enabled && c.role_sync_mode !== 'none'
  );

  return (
    <ModalLayout title={`Edit ${name}`} fallbackHref={fallbackHref} preferFallback={preferFallback}>
      <NamespaceUserForm
        initialData={user}
        roles={roles}
        grantable={grantable}
        entityName={name}
        namespace={namespace}
        ssoManagesRoles={!!activeConn}
        ssoProviderName={activeConn?.name}
      />
    </ModalLayout>
  );
}

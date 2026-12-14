import { getApiConfig } from "@/lib/api/root-config";
import { listQuery } from "@/lib/utils/helpers";
import { isCommunity } from "@/lib/edition";
import { getCurrentUsername } from "@/lib/auth/session";
import { getNamespaceUsers, getSSOConnections } from "@/server/services/api.service";
import EntityPage from "@/components/ui/layout/EntityPage";
import { HiOutlineUserGroup } from "react-icons/hi";
import { ErrorBoundary } from "@/components/ui/feedback/ErrorBoundary";
import ForbiddenResource from "@/components/ui/feedback/ForbiddenResource";
import { ForbiddenError } from "@/lib/api/errors";
import { NamespaceUser, SSOConnection } from "@/types";
import { SsoRoleLockBanner, SsoManualSyncBanner } from "@/edition";


export default async function UsersPage({
  params,
  searchParams,
}: {
  params: Promise<{ namespace: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { namespace } = await params;
  const query = listQuery(await searchParams, 'id');

  const isFiltered = !!query.search;

  let items: NamespaceUser[];
  let meta;
  try {
    ({ items, meta } = await getNamespaceUsers(namespace, query));
  } catch (err) {
    if (err instanceof ForbiddenError) {
      return <ForbiddenResource resource="users" namespace={namespace} requiredPermission="namespace_users:r" />;
    }
    throw err;
  }

  const ssoConns = await getSSOConnections(namespace).catch(() => [] as SSOConnection[]);

  const activeConn = (ssoConns as SSOConnection[] | undefined)?.find(
    (c) => c.enabled && c.role_sync_mode !== 'none'
  );
  const ssoManagesRoles = !!activeConn;
  const community = isCommunity(await getApiConfig());
  const currentUsername = community ? await getCurrentUsername() : undefined;

  return (
    <ErrorBoundary>
      {ssoManagesRoles && (
        <div className="mb-4 flex flex-col gap-2">
          <SsoRoleLockBanner
            providerName={activeConn?.name}
            syncHref={`/core/${namespace}/workspace#section-security`}
            compact
          />
          <SsoManualSyncBanner
            syncHref={`/core/${namespace}/workspace#section-security`}
            compact
          />
        </div>
      )}
      <EntityPage<NamespaceUser>
          namespace={namespace}
          entityGroup="users"
          entities={items ?? []}
          meta={meta}
          columnsName={["name", "roles", "updated At", "updated By"]}
          disableCreateButton={true}
          iconComponent={
            <HiOutlineUserGroup size={28} className="text-brand-600" />
          }
          actionData={{
            edit: {},
            // Community: an admin hands over a password-reset link.
            ...(community && { resetLink: { currentUsername } }),
          }}
          sortOptions={[
            { label: 'ID', value: 'id' },
            { label: 'Name', value: 'name' },
            { label: 'Updated At', value: 'updatedAt' }
          ]}
          defaultSortBy="id"
          isFiltered={isFiltered}
        />
    </ErrorBoundary>
  );
}

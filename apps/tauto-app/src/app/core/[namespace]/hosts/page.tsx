import { getHosts } from "@/server/services/api.service";
import { listQuery } from "@/lib/utils/helpers";
import EntityPage from "@/components/ui/layout/EntityPage";
import { HiOutlineUserGroup } from "react-icons/hi";
import { ErrorBoundary } from "@/components/ui/feedback/ErrorBoundary";
import ForbiddenResource from "@/components/ui/feedback/ForbiddenResource";
import { ForbiddenError } from "@/lib/api/errors";
import { Host } from "@/types";


export default async function HostsPage({
  params,
  searchParams,
}: {
  params: Promise<{ namespace: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { namespace } = await params;
  const query = listQuery(await searchParams);

  const isFiltered = !!query.search;

  let items: Host[];
  let meta;
  try {
    ({ items, meta } = await getHosts(namespace, query));
  } catch (err) {
    if (err instanceof ForbiddenError) {
      return <ForbiddenResource resource="hosts" namespace={namespace} requiredPermission="hosts:r" />;
    }
    throw err;
  }

  return (
    <ErrorBoundary>
      <EntityPage<Host>
          namespace={namespace}
          entityGroup="hosts"
          entities={items ?? []}
          meta={meta}
          columnsName={[
            "name",
            "hostname",
            "ip",
            "OS",
            "credential",
            "created At",
            "created By",
            "updated At",
            "updated By",
          ]}
          iconComponent={
            <HiOutlineUserGroup size={28} className="text-brand-600" />
          }
          actionData={{
            remove: {},
            edit: {},
          }}
          sortOptions={[
            { label: 'Created At', value: 'createdAt' },
            { label: 'Name', value: 'name' },
            { label: 'Hostname', value: 'hostname' },
            { label: 'IP', value: 'ip' },
            { label: 'Updated At', value: 'updatedAt' }
          ]}
          isFiltered={isFiltered}
        />
    </ErrorBoundary>
  );
}

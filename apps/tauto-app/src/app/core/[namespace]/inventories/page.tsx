import { getInventories } from "@/server/services/api.service";
import { listQuery } from "@/lib/utils/helpers";
import EntityPage from "@/components/ui/layout/EntityPage";
import { ErrorBoundary } from "@/components/ui/feedback/ErrorBoundary";
import ForbiddenResource from "@/components/ui/feedback/ForbiddenResource";
import { ForbiddenError } from "@/lib/api/errors";
import { HiOutlineCollection } from "react-icons/hi";
import { Inventory } from "@/types";


export default async function InventoriesPage({
  params,
  searchParams,
}: {
  params: Promise<{ namespace: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { namespace } = await params;
  const query = listQuery(await searchParams);

  const isFiltered = !!query.search;

  let items: Inventory[];
  let meta;
  try {
    ({ items, meta } = await getInventories(namespace, query));
  } catch (err) {
    if (err instanceof ForbiddenError) {
      return <ForbiddenResource resource="inventories" namespace={namespace} requiredPermission="inventories:r" />;
    }
    throw err;
  }

  return (
    <ErrorBoundary>
      <EntityPage<Inventory>
          namespace={namespace}
          entityGroupDisplayName="Inventory"
          entityGroup="inventories"
          entities={items}
          meta={meta}
          columnsName={["name", "hosts", "created At", "created By", "updated At", "updated By"]}
          iconComponent={
            <HiOutlineCollection size={28} className="text-brand-600" />
          }
          actionData={{
            remove: {},
            edit: {},
          }}
          sortOptions={[
            { label: 'Created At', value: 'createdAt' },
            { label: 'Name', value: 'name' },
            { label: 'Updated At', value: 'updatedAt' }
          ]}
          isFiltered={isFiltered}
        />
    </ErrorBoundary>
  );
}

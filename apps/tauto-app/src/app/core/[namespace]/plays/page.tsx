import { getPlays } from "@/server/services/api.service";
import { listQuery } from "@/lib/utils/helpers";
import EntityPage from "@/components/ui/layout/EntityPage";
import { HiOutlineFastForward } from "react-icons/hi";
import { ErrorBoundary } from "@/components/ui/feedback/ErrorBoundary";
import ForbiddenResource from "@/components/ui/feedback/ForbiddenResource";
import { ForbiddenError } from "@/lib/api/errors";
import { Play } from "@/types";


export default async function PlaysPage({
  params,
  searchParams,
}: {
  params: Promise<{ namespace: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { namespace } = await params;
  const query = listQuery(await searchParams);

  const isFiltered = !!query.search;

  let items: Play[];
  let meta;
  try {
    ({ items, meta } = await getPlays(namespace, query));
  } catch (err) {
    if (err instanceof ForbiddenError) {
      return <ForbiddenResource resource="plays" namespace={namespace} requiredPermission="plays:r" />;
    }
    throw err;
  }

  return (
    <ErrorBoundary>
      <EntityPage<Play>
          namespace={namespace}
          entityGroup="plays"
          entities={items ?? []}
          meta={meta}
          columnsName={[
            "name",
            "inventory",
            "project",
            "created At",
            "created By",
            "updated At",
            "updated By",
          ]}
          iconComponent={
            <HiOutlineFastForward size={28} className="text-brand-600" />
          }
          actionData={{
            remove: {},
            edit: {},
            run: {},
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

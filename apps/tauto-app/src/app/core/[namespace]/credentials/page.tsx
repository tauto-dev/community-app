import { getCredentials } from "@/server/services/api.service";
import { listQuery } from "@/lib/utils/helpers";
import EntityPage from "@/components/ui/layout/EntityPage";
import { HiOutlineLockClosed } from "react-icons/hi";
import { ErrorBoundary } from "@/components/ui/feedback/ErrorBoundary";
import ForbiddenResource from "@/components/ui/feedback/ForbiddenResource";
import { ForbiddenError } from "@/lib/api/errors";
import { Credential } from "@/types";


export default async function CredentialsPage({
  params,
  searchParams,
}: {
  params: Promise<{ namespace: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { namespace } = await params;
  const query = listQuery(await searchParams);

  const isFiltered = !!query.search;

  let items: Credential[];
  let meta;
  try {
    ({ items, meta } = await getCredentials(namespace, query));
  } catch (err) {
    if (err instanceof ForbiddenError) {
      return <ForbiddenResource resource="credentials" namespace={namespace} requiredPermission="credentials:r" />;
    }
    throw err;
  }

  return (
    <ErrorBoundary>
      <EntityPage<Credential>
          namespace={namespace}
          entityGroup="credentials"
          entities={items}
          meta={meta}
          columnsName={[
            "name",
            "type",
            "username",
            "created At",
            "created By",
            "updated At",
            "updated By",
          ]}
          iconComponent={
            <HiOutlineLockClosed size={28} className="text-brand-600" />
          }
          actionData={{
            remove: {},
            edit: {},
          }}
          sortOptions={[
            { label: 'Created At', value: 'createdAt' },
            { label: 'Name', value: 'name' },
            { label: 'Type', value: 'type' },
            { label: 'Username', value: 'username' },
            { label: 'Updated At', value: 'updatedAt' }
          ]}
          isFiltered={isFiltered}
        />
    </ErrorBoundary>
  );
}

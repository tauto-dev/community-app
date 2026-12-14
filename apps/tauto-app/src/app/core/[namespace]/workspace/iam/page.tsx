import type { Metadata } from "next";
import { listQuery } from "@/lib/utils/helpers";
import { getRoles } from "@/server/services/api.service";
import EntityPage from "@/components/ui/layout/EntityPage";
import { ErrorBoundary } from "@/components/ui/feedback/ErrorBoundary";
import { HiOutlineShieldCheck } from "react-icons/hi";
import { IAMRole } from "@/types";

export const metadata: Metadata = { title: "IAM" };

export default async function IAMPage({
  params,
  searchParams,
}: {
  params: Promise<{ namespace: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { namespace } = await params;
  const query = listQuery(await searchParams);

  const isFiltered = !!query.search;

  const { items, meta } = await getRoles(namespace, query);
  const entities = items ?? [];
  entities.forEach((entity) => {
    if (entity.name === "admin") {
      entity.disableDelete = true;
    }
  });

  return (
    <ErrorBoundary>
      <EntityPage<IAMRole>
          namespace={namespace}
          entityGroup="roles"
          entities={entities}
          meta={meta}
          columnsName={["name", "created At", "created By", "updated At", "updated By"]}
          iconComponent={<HiOutlineShieldCheck size={28} className="text-brand-600" />}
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


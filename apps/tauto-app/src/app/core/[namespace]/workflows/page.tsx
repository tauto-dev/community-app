import { HiOutlineShare } from "react-icons/hi";
import EntityPage from "@/components/ui/layout/EntityPage";
import { ErrorBoundary } from "@/components/ui/feedback/ErrorBoundary";
import ForbiddenResource from "@/components/ui/feedback/ForbiddenResource";
import { ForbiddenError } from "@/lib/api/errors";
import { getWorkflows } from "@/server/services/api.service";
import type { Workflow } from "@/types";

type WorkflowRow = Workflow & { id: number; steps: number };

const first = (value: string | string[] | undefined, fallback: string) =>
  (Array.isArray(value) ? value[0] : value) ?? fallback;

export default async function WorkflowsPage({
  params,
  searchParams,
}: {
  params: Promise<{ namespace: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { namespace } = await params;
  const sp = await searchParams;
  const search = first(sp.search, "");

  let rows: WorkflowRow[];
  let meta;
  try {
    const result = await getWorkflows(namespace, {
      page: parseInt(first(sp.page, "1")),
      page_size: parseInt(first(sp.page_size, "10")),
      search,
      sort_by: first(sp.sort_by, "name"),
      order: first(sp.order, "asc") as "asc" | "desc",
    });
    meta = result.meta;
    rows = result.items.map((w) => ({
      ...w,
      id: w.id ?? 0,
      steps: (w.graph?.nodes as unknown[] | undefined)?.length ?? 0,
    }));
  } catch (err) {
    if (err instanceof ForbiddenError) {
      return <ForbiddenResource resource="workflows" namespace={namespace} requiredPermission="workflows:r" />;
    }
    throw err;
  }

  return (
    <ErrorBoundary>
      <EntityPage<WorkflowRow>
        namespace={namespace}
        entityGroup="workflows"
        entities={rows}
        meta={meta}
        columnsName={["name", "steps", "total_runs", "description", "created At", "created By", "updated At", "updated By"]}
        columnsAltNames={["Name", "Steps", "Workflow runs", "Description", "Created At", "Created By", "Updated At", "Updated By"]}
        iconComponent={<HiOutlineShare size={28} className="text-brand-600" />}
        actionData={{ remove: {}, run: {} }}
        sortOptions={[
          { label: "Name", value: "name" },
          { label: "Created At", value: "createdAt" },
          { label: "Updated At", value: "updatedAt" },
        ]}
        defaultSortBy="name"
        defaultSortOrder="asc"
        isFiltered={Boolean(search)}
        onEmptyMessage="No workflows yet: chain plays by their outcome, with approval steps where a person decides."
      />
    </ErrorBoundary>
  );
}

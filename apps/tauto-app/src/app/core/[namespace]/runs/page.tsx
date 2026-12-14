import { getRunRunnerNames, getRuns } from "@/server/services/api.service";
import EntityPage from "@/components/ui/layout/EntityPage";
import { HiOutlineTerminal } from "react-icons/hi";
import { ErrorBoundary } from "@/components/ui/feedback/ErrorBoundary";
import ForbiddenResource from "@/components/ui/feedback/ForbiddenResource";
import EntityLoadError from "@/components/ui/feedback/EntityLoadError";
import { ForbiddenError } from "@/lib/api/errors";
import { firstParam } from "@/lib/utils/helpers";
import { Run } from "@/types";
import { refreshRunsTable } from "@/server/actions/table-refresh.actions";


export default async function RunsPage({
  params,
  searchParams,
}: {
  params: Promise<{ namespace: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { namespace } = await params;
  const sp = await searchParams;
  const page = firstParam(sp.page, '1');
  const pageSize = firstParam(sp.page_size, '10');
  const search = firstParam(sp.search, '');
  const status = firstParam(sp.status, '');
  const runner = firstParam(sp.runner, '');
  const sortBy = firstParam(sp.sort_by, 'runnedAt');
  const order = firstParam(sp.order, 'desc');

  const isFiltered = !!search || !!status || !!runner;
  const query = {
    page: parseInt(page),
    page_size: parseInt(pageSize),
    search,
    status,
    runner,
    sort_by: sortBy,
    order: order as 'asc' | 'desc',
  };

  let items: Run[];
  let meta;
  let runnerOptions: { label: string; value: string }[];
  try {
    let runnerNames: string[];
    [{ items, meta }, runnerNames] = await Promise.all([
      getRuns(namespace, query),
      getRunRunnerNames(namespace),
    ]);
    runnerOptions = [
      // "tauto" is a reserved runner name, so it can safely mean the managed cluster.
      { label: "Managed cluster", value: "tauto" },
      ...runnerNames.map((name) => ({ label: name, value: name })),
    ];
  } catch (err) {
    if (err instanceof ForbiddenError) {
      return <ForbiddenResource resource="runs" namespace={namespace} requiredPermission="runs:r" />;
    }
    return <EntityLoadError resource="runs" error={err instanceof Error ? err : undefined} />;
  }

  return (
    <ErrorBoundary>
      <EntityPage<Run>
          namespace={namespace}
          entityGroup="runs"
          entities={items ?? []}
          meta={meta}
          columnsName={["name", "play", "status", "duration_seconds", "execution_target", "runned At", "runned By"]}
          columnsAltNames={["Name", "Play", "Status", "Duration", "Runner", "Runned At", "Runned By"]}
          iconComponent={
            <HiOutlineTerminal size={28} className="text-brand-600" />
          }
          disableCreateButton={true}
          actionData={{
            remove: {},
            run: {},
            cancel: {},
            stop: {},
          }}
          filters={[
            {
              key: "status",
              label: "Status",
              options: [
                { label: "Running", value: "running" },
                { label: "Pending", value: "pending" },
                { label: "Succeeded", value: "succeeded" },
                { label: "Failed", value: "failed" },
                { label: "Cancelled", value: "cancelled" },
                { label: "Connection Error", value: "connection_error" },
              ],
            },
            {
              key: "runner",
              label: "Runner",
              options: runnerOptions,
            },
          ]}
          sortOptions={[
            { label: 'Runned At', value: 'runnedAt' },
            { label: 'Duration', value: 'duration_seconds' },
            { label: 'Name', value: 'name' },
            { label: 'Status', value: 'status' }
          ]}
          defaultSortBy="runnedAt"
          isFiltered={isFiltered}
          autoRefresh
          refreshData={refreshRunsTable.bind(null, namespace, query)}
        />
    </ErrorBoundary>
  );
}

/**
 * Projects List Page
 * Displays all projects in the namespace with filtering and sorting
 */

import { getProjects } from '@/server/services/api.service';
import { listQuery } from '@/lib/utils/helpers';
import EntityPage from '@/components/ui/layout/EntityPage';
import { HiOutlineDocumentDownload } from 'react-icons/hi';
import { ErrorBoundary } from '@/components/ui/feedback/ErrorBoundary';
import ForbiddenResource from '@/components/ui/feedback/ForbiddenResource';
import { ForbiddenError } from '@/lib/api/errors';
import { Project } from '@/types';


export default async function ProjectsPage({
  params,
  searchParams,
}: {
  params: Promise<{ namespace: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { namespace } = await params;
  const query = listQuery(await searchParams);

  const isFiltered = !!query.search;

  let items: Project[];
  let meta;
  try {
    ({ items, meta } = await getProjects(namespace, query));
  } catch (err) {
    if (err instanceof ForbiddenError) {
      return <ForbiddenResource resource="projects" namespace={namespace} requiredPermission="projects:r" />;
    }
    throw err;
  }

  return (
    <ErrorBoundary>
      <EntityPage<Project>
          namespace={namespace}
          entityGroup="projects"
          entities={items ?? []}
          meta={meta}
          columnsName={[
            'name',
            'url',
            'branch',
            'created At',
            'created By',
            'updated At',
            'updated By',
          ]}
          iconComponent={
            <HiOutlineDocumentDownload size={28} className="text-brand-600" />
          }
          actionData={{
            remove: {},
            edit: {},
          }}
          sortOptions={[
            { label: 'Created At', value: 'createdAt' },
            { label: 'Name', value: 'name' },
            { label: 'Updated At', value: 'updatedAt' },
          ]}
          isFiltered={isFiltered}
        />
    </ErrorBoundary>
  );
}

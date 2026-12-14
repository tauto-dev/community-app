import type { Metadata } from "next";
import { listQuery } from "@/lib/utils/helpers";
import { getPendingInvitations } from "@/server/services/api.service";
import EntityPage from "@/components/ui/layout/EntityPage";
import { HiMail } from "react-icons/hi";
import { ErrorBoundary } from "@/components/ui/feedback/ErrorBoundary";
import type { Invitation } from "@/types";

export const metadata: Metadata = { title: "Invitations" };

export default async function InvitationsPage({
  params,
  searchParams,
}: {
  params: Promise<{ namespace: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { namespace } = await params;
  const query = listQuery(await searchParams);
  const isFiltered = !!query.search;

  const { items, meta } = await getPendingInvitations<Invitation>(namespace, query);

  return (
    <ErrorBoundary>
      <EntityPage<Invitation>
          namespace={namespace}
          entityGroup="invitations"
          entities={items}
          meta={meta}
          columnsName={["invited_name", "expires_at", "used", "createdAt"]}
          columnsAltNames={["user", "expiration", "status", "created"]}
          iconComponent={<HiMail size={28} className="text-brand-600" />}
          disableCreateButton={false}
          actionData={{
            remove: {},
          }}
          sortOptions={[
            { label: 'Created At', value: 'createdAt' },
            { label: 'Invited Name', value: 'invited_name' },
            { label: 'Expires At', value: 'expires_at' }
          ]}
          isFiltered={isFiltered}
        />
    </ErrorBoundary>
  );
}

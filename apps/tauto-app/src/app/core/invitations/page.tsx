import type { Metadata } from "next";
import EntityPage from "@/components/ui/layout/EntityPage";
import MinimalFrame from "@/components/ui/layout/MinimalFrame";
import { HiMail } from "react-icons/hi";
import { ErrorBoundary } from "@/components/ui/feedback/ErrorBoundary";
import { Invitation } from "@/types";
import { getInvitations } from "@/server/services/api.service";
import { getApiConfig } from "@/lib/api/root-config";
import { instanceBrandLogo } from "@/lib/branding";

export const metadata: Metadata = { title: "Invitations" };


export default async function InvitationsPage() {
  const [invitations, apiConfig] = await Promise.all([getInvitations(), getApiConfig()]);

  invitations.forEach((entity: Invitation) => {
    if (new Date(entity.expires_at) < new Date()) {
      entity.disableActions = true;
    }
  });

  return (
    <MinimalFrame brandLogo={instanceBrandLogo(apiConfig)}>
      <ErrorBoundary>
        <EntityPage<Invitation>
          namespace=""
          entityGroup="invitations"
          entities={invitations}
          columnsName={["namespace_name", "expires_at"]}
          columnsAltNames={["namespace", "expiration"]}
          iconComponent={<HiMail size={28} className="text-brand-600" />}
          disableCreateButton={true}
          actionData={{
            join: {},
            remove: {},
          }}
          onEmptyMessage="You have not been invited to join any workspace yet."
        />
      </ErrorBoundary>
    </MinimalFrame>
  );
}

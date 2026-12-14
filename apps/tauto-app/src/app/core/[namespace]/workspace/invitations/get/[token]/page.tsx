import type { Metadata } from "next";
import GetAny from "@/components/features/entity/detail/Any";

export const metadata: Metadata = { title: "Invitation" };

export default async function InvitationPage({
  params,
}: {
  params: Promise<{ namespace: string; token: string }>;
}) {
  const { namespace, token } = await params;
  return <GetAny namespace={namespace} name={token} entityGroup="invitations" />;
}

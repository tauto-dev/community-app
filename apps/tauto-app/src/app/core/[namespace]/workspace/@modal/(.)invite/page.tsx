import { redirect } from "next/navigation";
import { ROUTES } from "@/config/constants";

export default async function InvitePage({
  params,
}: {
  params: Promise<{ namespace: string; name: string }>;
}) {
  const { namespace } = await params;

  redirect(ROUTES.entityCreate(namespace, "invitations"));
}

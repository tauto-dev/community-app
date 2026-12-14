import { getNamespaces } from "@/server/services/api.service";
import { requireAuth } from "@/lib/auth/validation";
import { redirect, notFound } from "next/navigation";
import { getApiConfig } from "@/lib/api/root-config";
import { isCommunity } from "@/lib/edition";
import { ROUTES } from "@/config/constants";
import { NamespacesIndex } from "@/edition/server";

export const revalidate = 30;

export default async function NamespacesIndexPage() {
  await requireAuth();
  const [namespaces, apiConfig] = await Promise.all([getNamespaces(), getApiConfig()]);

  // Community has a single workspace: skip the picker.
  if (isCommunity(apiConfig)) {
    if (!namespaces[0]) notFound();
    redirect(ROUTES.namespace(namespaces[0]));
  }

  return <NamespacesIndex namespaces={namespaces} />;
}

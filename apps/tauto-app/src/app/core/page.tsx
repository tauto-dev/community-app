import type { Metadata } from "next";
import { redirect } from "next/navigation";
import CorePageClient from "@/components/features/namespace/CorePageClient";
import { getApiConfig } from "@/lib/api/root-config";
import { isCommunity } from "@/lib/edition";
import { ROUTES } from "@/config/constants";

export const metadata: Metadata = { title: "Select namespace" };

/**
 * Core page — reached when middleware (src/proxy.ts) found no last-namespace
 * cookie to redirect from. Renders the namespace selector; community has a
 * single workspace, so it goes through the namespaces page's redirect instead.
 */
export default async function CorePage() {
  if (isCommunity(await getApiConfig())) redirect(ROUTES.NAMESPACES);
  return <CorePageClient />;
}

/**
 * Workspace Overview Page
 * Visual topology canvas showing all hosts with connected resources.
 * Data is fetched client-side and refreshed from topology invalidations.
 */

import { Suspense } from "react";
import { ErrorBoundary } from "@/components/ui/feedback/ErrorBoundary";
import OverviewClient from "./OverviewClient";

interface PageProps {
  params: Promise<{ namespace: string }>;
}

export default async function OverviewPage({ params }: PageProps) {
  const { namespace } = await params;

  return (
    <ErrorBoundary>
      <Suspense>
        <OverviewClient namespace={namespace} />
      </Suspense>
    </ErrorBoundary>
  );
}

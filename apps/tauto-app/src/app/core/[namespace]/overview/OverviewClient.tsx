"use client";

import dynamic from "next/dynamic";
import { useRouter, useSearchParams } from "next/navigation";
import { Group, SegmentedControl, Text, ThemeIcon, Title, Skeleton } from "@mantine/core";
import { HiOutlineGlobeAlt } from "react-icons/hi";
import { useNamespacePermissions } from "@/contexts/NamespacePermissionContext";

// Dynamic import for heavy @xyflow/react library
const WorkspaceOverviewCanvas = dynamic(
  () => import("@/components/features/canvas/overview").then((mod) => ({ default: mod.WorkspaceOverviewCanvas })),
  {
    ssr: false,
    loading: () => <Skeleton height={300} radius="md" />,
  }
);

// Its lanes draw each run's steps with the canvas library too.
const WorkflowRunsBoard = dynamic(() => import("@/components/features/workflows/WorkflowRunsBoard"), {
  ssr: false,
  loading: () => <Skeleton height={300} radius="md" />,
});

type View = "infrastructure" | "workflows";

interface Props {
  namespace: string;
}

export default function OverviewClient({ namespace }: Props) {
  const router = useRouter();
  const params = useSearchParams();
  const canSeeWorkflows = useNamespacePermissions().has("workflows", "read");
  // In the URL: a link can open the Workflows view, and closing a modal keeps it.
  const view: View = canSeeWorkflows && params.get("view") === "workflows" ? "workflows" : "infrastructure";
  const setView = (next: string) => {
    const query = new URLSearchParams(params.toString());
    if (next === "workflows") query.set("view", "workflows");
    else query.delete("view");
    const qs = query.toString();
    const { pathname } = window.location;
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  return (
    // The window scrolls (AppFrame), so #main has no fixed height for `h-full`
    // to fill: size the canvas page to the visible area instead — viewport
    // minus header + namespace bar (--app-frame-top), the footer, and the
    // frame's 1rem bottom padding + 0.5rem gap under the namespace bar.
    <div
      className="flex flex-col min-h-[420px] px-4 pt-3 pb-2 overflow-hidden"
      style={{ height: "calc(100dvh - var(--app-frame-top, 0px) - var(--app-shell-footer-offset, 0px) - 1.5rem)" }}
    >
      <Group mb="sm" align="center" justify="space-between" gap="sm" className="shrink-0">
        <Group align="center" gap="sm">
        <ThemeIcon size="lg" variant="light" color="violet" radius="md">
          <HiOutlineGlobeAlt size={22} />
        </ThemeIcon>
        <div>
          <Title order={3} className="text-content-primary">
            Overview
          </Title>
          <Text size="sm" c="dimmed">
            {view === "workflows"
              ? "Workflow runs — each one's steps, live"
              : "Workspace topology — hosts, inventories, plays & runs"}
          </Text>
        </div>
        </Group>
        {canSeeWorkflows && (
          <SegmentedControl
            size="sm"
            radius="md"
            value={view}
            onChange={setView}
            aria-label="Overview view"
            data={[
              { label: "Infrastructure", value: "infrastructure" },
              { label: "Workflows", value: "workflows" },
            ]}
            classNames={{ root: "bg-surface border border-line" }}
          />
        )}
      </Group>

      <div className="flex-1 min-h-0 relative">
        <div className="absolute inset-0">
          {view === "workflows" ? (
            <WorkflowRunsBoard namespace={namespace} />
          ) : (
            <WorkspaceOverviewCanvas namespace={namespace} />
          )}
        </div>
      </div>
    </div>
  );
}

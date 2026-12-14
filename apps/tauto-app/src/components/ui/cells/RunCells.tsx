"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Text, Tooltip } from "@mantine/core";
import { HiOutlineShare } from "react-icons/hi";
import { ROUTES } from "@/config/constants";
import DefaultCell from "./Default";

const WORKFLOW_PREFIX = "workflow:";

/** "Runned by": a play run a workflow started shows a "via <run>" chip linking to that workflow run. */
export function RunnedByCell({ value }: { value?: string | null; entity?: unknown }) {
  const pathname = usePathname();
  if (!value?.startsWith(WORKFLOW_PREFIX)) return <DefaultCell value={value} />;
  const run = value.slice(WORKFLOW_PREFIX.length);
  const namespace = pathname.split("/")[2] ?? "";
  return (
    <Tooltip label={`Started by workflow run ${run}`} withArrow>
      <Link
        href={ROUTES.workflowRun(namespace, run)}
        className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-brand-100 dark:bg-brand-500/20 border border-brand-200 dark:border-brand-500/30 hover:bg-brand-200 dark:hover:bg-brand-500/35 no-underline max-w-[220px]"
      >
        <HiOutlineShare size={13} className="text-brand-600 dark:text-brand-300 flex-shrink-0" />
        <Text size="sm" className="truncate text-brand-800 dark:text-brand-200">
          via {run}
        </Text>
      </Link>
    </Tooltip>
  );
}

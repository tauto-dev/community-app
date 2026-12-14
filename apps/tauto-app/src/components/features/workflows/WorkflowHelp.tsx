"use client";

import Link from "next/link";
import { Alert, Anchor, List, Text, UnstyledButton } from "@mantine/core";
import { HiOutlineExclamation } from "react-icons/hi";
import type { Problem } from "./workflowChecks";

/** What the API would refuse on save, as the steps are edited; a click selects what it names. */
export function WorkflowProblems({ problems, onPick }: { problems: Problem[]; onPick: (p: Problem) => void }) {
  if (problems.length === 0) return null;
  return (
    <Alert
      color="red"
      variant="light"
      icon={<HiOutlineExclamation size={18} />}
      title={problems.length === 1 ? "1 thing to fix before saving" : `${problems.length} things to fix before saving`}
    >
      <List size="sm" spacing={4}>
        {problems.map((p) => (
          <List.Item key={`${p.node ?? p.edge ?? ""}:${p.message}`}>
            {p.node || p.edge ? (
              <UnstyledButton onClick={() => onPick(p)} className="text-left underline-offset-2 hover:underline">
                <Text size="sm" span>{p.message}</Text>
              </UnstyledButton>
            ) : (
              p.message
            )}
          </List.Item>
        ))}
      </List>
    </Alert>
  );
}

/** Shown for a selected approval step: what it does and who decides. */
export function ApprovalHint({ notificationsHref }: { notificationsHref: string }) {
  return (
    <Text size="xs" c="dimmed" maw={640}>
      The run stops here until someone with the Approvals permission approves or denies this step on the run
      page. Approve continues on &quot;on success&quot; links; deny or the timeout continues on &quot;on
      failure&quot; links. To be told when a decision is needed, subscribe a notification target to
      &quot;waits for an approval&quot; in{" "}
      <Anchor component={Link} href={notificationsHref} size="xs">
        Notifications
      </Anchor>
      .
    </Text>
  );
}

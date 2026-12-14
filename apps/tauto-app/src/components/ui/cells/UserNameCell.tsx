"use client";

import { Tooltip } from "@mantine/core";
import { MdOutlineFingerprint } from "react-icons/md";
import NameCell from "@/components/ui/cells/Name";

/**
 * Name cell for the namespace Members table — adds a small SSO badge next
 * to the name when the user's identity is IdP-provisioned. An admin
 * scanning this list has no other cue for which accounts are SSO-managed
 * (and therefore only revoked when someone remembers to run Sync Users).
 */
export default function UserNameCell({ value, entity }: { value: string; entity?: { ssoManaged?: boolean } }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <NameCell value={value} />
      {entity?.ssoManaged && (
        <Tooltip label="Managed by SSO — access follows the identity provider" withArrow>
          <span
            className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-brand-100 dark:bg-brand-500/20 border border-brand-200 dark:border-brand-500/30 flex-shrink-0"
            aria-label="SSO-managed user"
          >
            <MdOutlineFingerprint size={11} className="text-brand-500" aria-hidden="true" />
          </span>
        </Tooltip>
      )}
    </span>
  );
}

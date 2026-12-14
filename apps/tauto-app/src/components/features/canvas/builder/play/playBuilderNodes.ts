import type { PlayFormValues } from "@/types";

export const SOURCE_NODE_IDS = [
  "project",
  "inventory",
  "environment",
  "ansible-options",
  "infrastructure",
  "launch-locks",
  "survey",
] as const;

export type SourceNodeId = (typeof SOURCE_NODE_IDS)[number];

/** The play's target handle each source node links to (see PlayNode form mode). */
export const TARGET_HANDLE: Record<SourceNodeId, string> = {
  project: "project-in",
  inventory: "inventory-in",
  environment: "env-in",
  "ansible-options": "options-in",
  infrastructure: "infra-in",
  "launch-locks": "locks-in",
  survey: "survey-in",
};

export const POSITION: Record<SourceNodeId, { x: number; y: number }> = {
  project: { x: 60, y: 80 },
  inventory: { x: 60, y: 280 },
  environment: { x: 60, y: 480 },
  "ansible-options": { x: 60, y: 640 },
  infrastructure: { x: -320, y: 80 },
  "launch-locks": { x: -320, y: 320 },
  survey: { x: -320, y: 520 },
};

/** Settings nodes rendered by PlaySettingsNode, keyed by their `kind`. */
export const SETTINGS_NODE_IDS = ["infrastructure", "launch-locks", "survey"] as const;

export function isSourceNodeId(value: string | null | undefined): value is SourceNodeId {
  return SOURCE_NODE_IDS.includes(value as SourceNodeId);
}

/** What detaching a node resets: the form fields it owned, back to a new play's values. */
export const FIELD_DEFAULTS: Record<SourceNodeId, Partial<PlayFormValues>> = {
  project: { project: "" },
  inventory: { inventory: "" },
  environment: { environment: "" },
  "ansible-options": {
    verbosity: 0,
    check_mode: false,
    diff_mode: false,
    tags: "",
    skip_tags: "",
    limit: "",
    forks: 5,
    become: false,
    connection_timeout: 30,
    ansible_version: "",
  },
  infrastructure: { run_on: "auto", runner: "", connected_network: "", vault_credentials: [] },
  "launch-locks": { locked_launch_options: [] },
  survey: { survey: [] },
};

import type { WorkflowEdgeInput } from "@/types";

export type Condition = NonNullable<WorkflowEdgeInput["condition"]>;

export const CONDITIONS: { value: Condition; label: string; hint: string }[] = [
  { value: "success", label: "On success", hint: "Runs when the step before succeeded (or was approved)." },
  { value: "failure", label: "On failure", hint: "Runs when the step before failed, was denied or timed out: a rollback, an alert." },
  { value: "always", label: "Always", hint: "Runs once the step before ended, whatever its outcome: a cleanup, a report." },
];

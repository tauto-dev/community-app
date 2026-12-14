import type { SurveyQuestion } from "@/types";
import { LAUNCH_OPTION_LABELS, type LaunchOption } from "@/config/launch-options";
import { VERBOSITY_LEVELS } from "@/config/verbosity";

/** Play settings shown as their own canvas node, beside project/inventory/environment. */
export type PlaySettingsKind = "ansible-options" | "infrastructure" | "launch-locks" | "survey";

/**
 * The play fields the summaries read. Form values and the API's PlayOut share
 * these names; every field is optional so either can be passed as is.
 */
export type PlaySettingsValues = {
  run_on?: string | null;
  runner?: string | null;
  connected_network?: string | null;
  vault_credentials?: string[] | null;
  locked_launch_options?: string[] | null;
  survey?: unknown[] | null;
  verbosity?: number | null;
  check_mode?: boolean | null;
  diff_mode?: boolean | null;
  become?: boolean | null;
  tags?: string | null;
  skip_tags?: string | null;
  limit?: string | null;
  forks?: number | null;
  connection_timeout?: number | null;
  ansible_version?: string | null;
};

const RUN_ON_LABELS: Record<string, string> = {
  auto: "Auto (least busy runner)",
  customer: "External runner",
  tauto: "Managed cluster",
};

const SURVEY_PREVIEW = 3;

function infrastructureLines(v: PlaySettingsValues): string[] {
  const runOn = v.run_on || "auto";
  const runner = runOn === "customer" && v.runner ? ` · ${v.runner}` : "";
  const vault = v.vault_credentials ?? [];
  return [
    `${RUN_ON_LABELS[runOn] ?? runOn}${runner}`,
    v.connected_network ? `VPN: ${v.connected_network}` : "No VPN",
    vault.length ? `Vault: ${vault.join(", ")}` : "No vault credentials",
  ];
}

function launchLocksLines(v: PlaySettingsValues): string[] {
  const locked = v.locked_launch_options ?? [];
  if (!locked.length) return ["Nothing locked"];
  return locked.map((o) => LAUNCH_OPTION_LABELS[o as LaunchOption] ?? o);
}

function surveyLines(v: PlaySettingsValues): string[] {
  const questions = (v.survey ?? []) as Partial<SurveyQuestion>[];
  if (!questions.length) return ["No questions"];
  const required = questions.filter((q) => q.required).length;
  const count = `${questions.length} question${questions.length === 1 ? "" : "s"}`;
  const lines = [required ? `${count} (${required} required)` : count];
  for (const q of questions.slice(0, SURVEY_PREVIEW)) {
    lines.push(q.label?.trim() || q.variable || "Untitled question");
  }
  if (questions.length > SURVEY_PREVIEW) lines.push(`+${questions.length - SURVEY_PREVIEW} more`);
  return lines;
}

function ansibleOptionsLines(v: PlaySettingsValues): string[] {
  const level = VERBOSITY_LEVELS.find((l) => l.value === (v.verbosity ?? 0));
  const modes = [v.check_mode && "Check", v.diff_mode && "Diff", v.become && "Become"].filter(Boolean);
  const lines = [`Verbosity: ${level?.label ?? v.verbosity}`];
  if (modes.length) lines.push(`Mode: ${modes.join(", ")}`);
  if (v.tags) lines.push(`Tags: ${v.tags}`);
  if (v.skip_tags) lines.push(`Skip tags: ${v.skip_tags}`);
  if (v.limit) lines.push(`Limit: ${v.limit}`);
  lines.push(`Forks: ${v.forks ?? 5} · Timeout: ${v.connection_timeout ?? 30}s`);
  if (v.ansible_version) lines.push(`Ansible: ${v.ansible_version}`);
  return lines;
}

const LINES: Record<PlaySettingsKind, (v: PlaySettingsValues) => string[]> = {
  "ansible-options": ansibleOptionsLines,
  infrastructure: infrastructureLines,
  "launch-locks": launchLocksLines,
  survey: surveyLines,
};

/** Human-readable lines summing up one kind of play settings. */
export function playSettingsLines(kind: PlaySettingsKind, v: PlaySettingsValues): string[] {
  return LINES[kind](v);
}

/** True when nothing in *kind* differs from a new play's defaults (no node needed). */
export function isDefaultPlaySettings(kind: PlaySettingsKind, v: PlaySettingsValues): boolean {
  switch (kind) {
    case "infrastructure":
      return (
        (v.run_on || "auto") === "auto" &&
        !v.runner &&
        !v.connected_network &&
        !(v.vault_credentials ?? []).length
      );
    case "launch-locks":
      return !(v.locked_launch_options ?? []).length;
    case "survey":
      return !(v.survey ?? []).length;
    case "ansible-options":
      return (
        (v.verbosity ?? 0) === 0 &&
        !v.check_mode &&
        !v.diff_mode &&
        !v.become &&
        (v.forks ?? 5) === 5 &&
        (v.connection_timeout ?? 30) === 30 &&
        !v.tags?.trim() &&
        !v.skip_tags?.trim() &&
        !v.limit?.trim() &&
        !v.ansible_version
      );
  }
}

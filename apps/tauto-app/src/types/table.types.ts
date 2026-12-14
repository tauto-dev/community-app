/**
 * Table-related types
 * Types for table row actions and table components
 */

import type { SurveyQuestion } from "./entities/run.types";

// ============================================================================
// Base Action Props
// ============================================================================

interface BaseActionProps {
  namespace: string;
  entityGroup: string;
}

// ============================================================================
// Action Config Types
// ============================================================================

export interface RemoveActionConfig extends BaseActionProps {
  type: "remove";
  entityName: string;
  token?: string;
  /** entityGroup === "invitations" only: already accepted, so removal is bookkeeping cleanup, not a cancellation. */
  invitationAccepted?: boolean;
}

export interface EditActionConfig extends BaseActionProps {
  type: "edit";
  entityName: string;
}

export interface RunActionConfig extends BaseActionProps {
  type: "run";
  entityName: string;
  /**
   * Set only on runs-list rows, where it names the play the run came from.
   * Used for display; `entityGroup === "runs"` is what decides whether the
   * button re-runs (replaying that run's recorded resources) or launches the
   * play fresh.
   */
  play_name?: string;
  /** Plays-list rows: with questions, Run opens the launch modal to ask them */
  survey?: SurveyQuestion[];
  /** Plays-list rows: options the launch modal shows disabled */
  lockedLaunchOptions?: string[];
}

export interface JoinActionConfig {
  type: "join";
  namespace: string;
  entityGroup: string;
  token: string;
}

export interface CancelActionConfig {
  type: "cancel";
  namespace: string;
  entityGroup: string;
  run_name: string;
  play_name: string;
}

export interface StopActionConfig {
  type: "stop";
  namespace: string;
  entityGroup: string;
  run_name: string;
}

/** Invitation rows (community): copies the still-valid invite link. */
export interface CopyLinkActionConfig {
  type: "copy-link";
  url: string;
}

/** Members rows (community): admin generates a password-reset link. */
export interface ResetLinkActionConfig {
  type: "reset-link";
  userId: number;
  userName: string;
}

/**
 * Discriminated union type for all possible row actions
 */
export type ActionConfig =
  | RemoveActionConfig
  | EditActionConfig
  | RunActionConfig
  | JoinActionConfig
  | CancelActionConfig
  | StopActionConfig
  | CopyLinkActionConfig
  | ResetLinkActionConfig;

// ============================================================================
// Component Props Types
// ============================================================================

export interface TableRowActionsProps {
  actions: ActionConfig[];
  isVisible: boolean;
}

export interface ActionButtonProps {
  label: string;
  color: string;
  icon: React.ReactNode;
  onClick?: () => void;
  href?: string;
}

/**
 * Minimum shape of a row rendered by the entity table components.
 */
export interface TableEntity {
  id: number | string;
  name?: string;
  token?: string;
  namespace_name?: string;
  status?: string;
  play?: string | null;
  disableActions?: boolean;
  disableDelete?: boolean;
  [key: string]: any;
}

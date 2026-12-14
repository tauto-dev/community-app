/**
 * Run, run provenance and resource version-history types.
 */

import type { BaseEntity } from '../common.types';
import type { components } from '../generated/tenant';

type Tenant = components['schemas'];

/**
 * Run Entity
 */
/**
 * Why a run ended, when it ended abnormally.
 *
 * Mirrors `TerminationReason` in `api/tenant/services/run_termination.py` —
 * the two must stay in step, so add codes to both or neither. null/undefined
 * means the run ended normally, is still going, or predates the column.
 */
export type TerminationReason = Tenant['TerminationReason'];

/** Launch-time overrides for one run; omitted fields keep the play's saved values. */
export type RunOverrides = Partial<Tenant['RunOverrides']>;

/** A saved launch (workflow step, schedule) that a play's draft survey breaks. */
export type SurveyImpact = Tenant['SurveyImpact'];

/** One survey question of a play (`api/tenant/services/survey.py`). */
export interface SurveyQuestion {
  variable: string;
  label: string;
  description?: string;
  type: 'text' | 'number' | 'choice' | 'secret';
  required?: boolean;
  default?: string | number | null;
  choices?: string[];
  min?: number | null;
  max?: number | null;
}

/** Survey answers by variable; a secret comes back masked from the API. */
export type SurveyAnswers = Record<string, string | number>;

/** An inbound webhook: a GitHub/GitLab push runs a play or a workflow. */
export type Webhook = Tenant['WebhookOut'];
export type WebhookInput = Tenant['WebhookIn'];

/** A workflow: a graph of plays and approval steps (`api/tenant/schemas/workflows.py`). */
export type Workflow = Tenant['WorkflowOut'];
export type WorkflowInput = Tenant['WorkflowIn'];
export type WorkflowRun = Tenant['WorkflowRunOut'];
export type WorkflowNodeRun = Tenant['WorkflowNodeRunOut'];
export type WorkflowNodeInput = Tenant['WorkflowNodeIn'];
export type WorkflowEdgeInput = Tenant['WorkflowEdgeIn'];
/** A node as the API returns it (play by name, secret answers masked). */
export interface WorkflowNode {
  key: string;
  kind: 'play' | 'approval';
  label?: string;
  play?: string | null;
  overrides?: RunOverrides | null;
  approval_timeout_minutes?: number | null;
  x?: number;
  y?: number;
}

/** A play's cron schedule (`api/tenant/schemas/schedules.py`). */
export type Schedule = Tenant['ScheduleOut'];
export type ScheduleInput = Tenant['ScheduleIn'];
export type InventorySource = Tenant['InventorySourceOut'];
export type InventorySourceInput = Tenant['InventorySourceIn'];
export type InventoryPlugin = Tenant['InventoryPlugin'];
export type SyncedHost = Tenant['SyncedHostOut'];

/** Where run outcomes are sent (`api/tenant/schemas/notifications.py`). */
export type NotificationTarget = Tenant['NotificationOut'];
export type NotificationInput = Tenant['NotificationIn'];

/** One audit log row (`api/tenant/routes/v1/audit.py`). */
export type AuditEvent = Tenant['AuditEventOut'];

export type RunStatus =
  | 'pending' | 'running' | 'success' | 'succeeded' | 'failed' | 'stopped' | 'cancelled' | 'connection_error';

/** List rows carry the summary; the rest only comes from the detail endpoint. */
export type Run = Omit<BaseEntity, 'updatedAt' | 'updatedBy'> &
  Omit<Tenant['RunSummary'], 'status' | 'execution_target'> &
  Partial<Omit<Tenant['RunOut'], keyof Tenant['RunSummary']>> & {
    status: RunStatus;
    execution_target?: 'tauto' | 'customer' | null;
    log_parts?: import('./run-log.types').RunLogParts;
  };

/**
 * Run Related Resource (provenance snapshot)
 */
export type RunRelatedResource = Tenant['RelatedResource'];

/**
 * Lifecycle flow step — one card in the ExecutionLifecycleFlow component.
 * `icon` is excluded here because React nodes cannot be serialised; pass it
 * at the call-site when constructing items for rendering.
 */
export interface LifecycleFlowItem {
  key: string;
  color: string;
  label: string;
  timestamp: string;
  body: string;
  stateLabel: string;
}

/**
 * Resource Version (history entry)
 */
export type ResourceVersion = Omit<Tenant['VersionOut'], 'action'> & {
  action: 'create' | 'update' | 'restore';
};

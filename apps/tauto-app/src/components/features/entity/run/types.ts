/**
 * Types specific to the Run detail view.
 */

import type { TerminationReason } from '@/types/entities';
import type { RunLogParts } from '@/types/entities/run-log.types';

/** Tabs available in the log viewer. */
export type LogTab = 'container' | 'cluster' | 'sidecar';

/** Shape returned by the live-log polling endpoint. */
export interface LiveLogResponse {
  logs: string;
  truncated?: boolean;
  log_parts?: RunLogParts;
  status: string;
  source: 'live' | 'db';
  log_source?: 'db' | 'cluster' | 'container';
  /** Set once the run reaches a terminal status, so the reason banner can
   *  appear on the final poll rather than waiting for a page refresh. */
  termination_reason?: TerminationReason | null;
}

/** A single parsed log line ready for rendering. */
export interface ParsedLine {
  number: number;
  raw: string;
  kind:
    | 'play'
    | 'task'
    | 'notified'
    | 'recap'
    | 'ok'
    | 'changed'
    | 'failed'
    | 'retrying'
    | 'warning'
    | 'deprecation'
    | 'skipping'
    | 'included'
    | 'unreachable'
    | 'fatal'
    | 'debug'
    | 'diff-add'
    | 'diff-remove'
    | 'cluster'
    | 'notice'
    | 'normal';
  /** Set when the line is an Ansible loop iteration (`(item=...)`) — rendered dimmed. */
  loopItem?: boolean;
}

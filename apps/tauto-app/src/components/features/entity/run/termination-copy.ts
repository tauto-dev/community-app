/**
 * Human copy for each termination reason.
 *
 * The backend records *why* a run ended as a code (see
 * `api/tenant/services/run_termination.py`). This turns that code into
 * something a person can act on: what happened, and what to do next.
 *
 * `tone` drives the visual weight. A user stopping their own run is not a
 * failure and must not be dressed as one, so it reads neutral while genuine
 * infrastructure faults read as warnings or errors.
 */

import type { TerminationReason } from '@/types/entities';

export type TerminationTone = 'neutral' | 'warning' | 'error';

export interface TerminationCopy {
  /** Short headline — what happened. */
  title: string;
  /** One sentence of plain-language explanation. */
  description: string;
  /** What the reader can do about it. Omitted when there is nothing to do. */
  nextStep?: string;
  tone: TerminationTone;
}

export const TERMINATION_COPY: Record<TerminationReason, TerminationCopy> = {
  user_cancelled: {
    title: 'Stopped by you',
    description: 'This run was cancelled from the dashboard, so it never reached the end of its playbook.',
    nextStep: 'Run it again when you are ready.',
    tone: 'neutral',
  },
  execution_timeout: {
    title: 'Hit the execution time limit',
    description:
      'The playbook was still running when it reached JOB_MAX_EXECUTION_TIME, so Tauto stopped it.',
    nextStep: 'Split the playbook into smaller runs, or raise JOB_MAX_EXECUTION_TIME.',
    tone: 'warning',
  },
  queue_timeout: {
    title: 'Never started running',
    description:
      'The job waited for a node and never began executing, so it was stopped rather than left holding a slot.',
    nextStep: 'Check cluster capacity and any node selectors, or raise RUN_MAX_QUEUE_TIME.',
    tone: 'warning',
  },
  job_vanished: {
    title: 'The job disappeared',
    description:
      'The Kubernetes job backing this run no longer exists, so its outcome could not be recorded.',
    nextStep: 'It was most likely deleted on the cluster. Run it again to get a result.',
    tone: 'warning',
  },
  cluster_lost: {
    title: 'Lost contact with the cluster',
    description:
      'Tauto could not reach Kubernetes while watching this run, so the outcome is unknown.',
    nextStep: 'The playbook may have finished regardless — check the target hosts before re-running.',
    tone: 'warning',
  },
  monitor_error: {
    title: 'Monitoring failed',
    description:
      'Something went wrong while Tauto was watching this run, so its real outcome was never recorded.',
    nextStep: 'The playbook may have finished regardless — check the target hosts before re-running.',
    tone: 'warning',
  },
  preflight_failed: {
    title: 'Stopped before it started',
    description:
      'Preflight checks rejected this run, so nothing was ever executed against your hosts.',
    nextStep: 'The log says which check failed — usually an inventory, credential, or network problem.',
    tone: 'error',
  },
  cluster_unreachable: {
    title: 'Could not reach the cluster',
    description: 'Tauto could not connect to the Kubernetes cluster, so no job was ever submitted.',
    nextStep: 'Check the cluster configuration for this namespace, then run again.',
    tone: 'error',
  },
  submission_failed: {
    title: 'Could not be submitted',
    description: 'The job failed while being set up, so the playbook never started.',
    nextStep: 'The log has the underlying error.',
    tone: 'error',
  },
  image_pull_failed: {
    title: 'Runner image could not be pulled',
    description: 'Kubernetes could not fetch the Ansible runner image, so the container never started.',
    nextStep: 'Check the image tag and registry credentials for this cluster.',
    tone: 'error',
  },
  scheduling_failed: {
    title: 'No node could take this run',
    description:
      'Kubernetes found no node matching this job’s requirements, so it was never placed.',
    nextStep: 'Check cluster capacity, taints, and any node selectors.',
    tone: 'warning',
  },
  oom_killed: {
    title: 'Ran out of memory',
    description: 'The container exceeded its memory limit and was killed mid-run.',
    nextStep: 'Raise the memory limit, or reduce forks so fewer hosts run in parallel.',
    tone: 'error',
  },
  evicted: {
    title: 'Evicted from its node',
    description: 'The node reclaimed resources and removed this pod before the playbook finished.',
    nextStep: 'Usually node pressure — run again, ideally when the cluster is less loaded.',
    tone: 'warning',
  },
  container_error: {
    title: 'The container failed to run',
    description: 'The runner container could not start or exited abnormally.',
    nextStep: 'The Cluster Events tab has the underlying Kubernetes reason.',
    tone: 'error',
  },
};

/** Copy for a reason code, or null when there is none (normal ending, legacy run). */
export function terminationCopy(reason: TerminationReason | null | undefined): TerminationCopy | null {
  if (!reason) return null;
  // A code this build does not know about (backend ahead of frontend) must not
  // blank the banner — fall through to the caller's legacy handling instead.
  return TERMINATION_COPY[reason] ?? null;
}

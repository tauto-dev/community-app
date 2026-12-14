import type { SSOConnection, SSOSyncResult, SSOTestResult } from '@/types';

/** What core reads from the SSO actions hook (the SaaS implements it; community stubs it). */
export interface SsoActions {
  actionLoading: 'test' | 'sync' | 'delete' | 'toggle' | null;
  testModalOpen: boolean;
  setTestModalOpen: (open: boolean) => void;
  syncModalOpen: boolean;
  setSyncModalOpen: (open: boolean) => void;
  testResult: SSOTestResult | null;
  syncResult: SSOSyncResult | null;
  optimistic: boolean | null;
  setOptimistic: (value: boolean | null) => void;
  handleTest: () => void;
  handleSync: () => void;
  handleDelete: () => void;
  handleToggle: () => void;
}

export interface UseSsoActionsOptions {
  namespace: string;
  connection?: SSOConnection;
  onRedirectPending?: () => void;
}

/** Namespace-entry billing banner content, derived from the billing account. */
export interface BillingNotice {
  /** `blocked` means runs are actually refused (402) — the banner is not dismissible. */
  severity: 'warning' | 'blocked';
  /**
   * Status the notice was derived from; keys the per-session dismissal.
   * `card_expired` is a synthetic key for the expired-default-card warning,
   * which is raised while the account status itself is still `active`.
   * `spend_limit_reached` / `spend_limit_warning` are synthetic for the same
   * reason: the cap is enforced independently of the status, so both fire on
   * accounts that are otherwise perfectly healthy.
   */
  status:
    | 'unconfigured'
    | 'trialing'
    | 'active'
    | 'no_payment_method'
    | 'past_due'
    | 'blocked'
    | 'canceling'
    | 'canceled'
    | 'card_expired' | 'spend_limit_reached' | 'spend_limit_warning';
  message: string;
  ctaLabel: string;
  /**
   * Section anchor to append to the billing route, e.g.
   * `#section-billing-spend-limit`. Without it the CTA lands at the top of the
   * page and the user has to hunt for the control that fixes the thing the
   * banner just told them about.
   */
  ctaHash?: string;
}

/** Headline billing figures for the namespace dashboard strip. */
export interface BillingQuickSummary {
  estimated_cost_cents: number;
  external_job_runs: number;
  namespace: string;
  period_start: string;
  status: 'unconfigured' | 'trialing' | 'active' | 'no_payment_method' | 'past_due' | 'blocked' | 'canceling' | 'canceled';
  tauto_compute_seconds: number;
  tauto_run_count: number;
  trial_days_left: number | null;
  trial_minutes_left: number | null;
}

/** Cost breakdown for a single run. */
export interface RunCost {
  cost_cents: number;
  meter: 'tauto_job_minutes' | 'tauto_job_seconds' | 'external_job_runs';
  quantity: number;
  status: 'billed' | 'pending' | 'unbilled' | 'not_billable' | 'trial_free';
  unit_price_cents: number;
}

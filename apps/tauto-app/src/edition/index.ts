/**
 * Community edition of `./index`: no-op stand-ins, same export names. Copied
 * over `index.ts` in the community export. Imports core and types only, never
 * `@/cloud`. `community.test-d.ts` fails typecheck if this drifts from `./index`.
 */
import type {
  DepartureCheck,
  KubernetesTestResult,
  SSOSyncResult,
  SSOTestResult,
  WorkspaceCapabilities,
} from '@/types';
import type { ReactNode } from 'react';
import type { SSOStatus } from '@/types/entities/sso.types';
import type { BillingNotice, BillingQuickSummary, RunCost, SsoActions, UseSsoActionsOptions } from './types';

export type { BillingNotice, BillingQuickSummary, RunCost, SsoActions, UseSsoActionsOptions };


export const BillingQuickStats = (_: { namespace: string; summary: BillingQuickSummary }): ReactNode => null;

export const DangerZoneSection = (_: {
  namespace: string;
  capabilities: WorkspaceCapabilities;
  departureCheck?: DepartureCheck | null;
}): ReactNode => null;
export const useSsoActions = (_options: UseSsoActionsOptions): SsoActions => ({
  actionLoading: null,
  testModalOpen: false,
  setTestModalOpen: () => {},
  syncModalOpen: false,
  setSyncModalOpen: () => {},
  testResult: null,
  syncResult: null,
  optimistic: null,
  setOptimistic: () => {},
  handleTest: () => {},
  handleSync: () => {},
  handleDelete: () => {},
  handleToggle: () => {},
});
export const SSOEnableRedirectOverlay = (_: {
  namespace: string;
  connectionName: string;
  redirectTo: string;
  onNavigate: (url: string) => void;
}): ReactNode => null;
export const SsoTestResultModal = (_: {
  opened: boolean;
  onClose: () => void;
  loading: boolean;
  result: SSOTestResult | null;
}): ReactNode => null;
export const SsoSyncResultModal = (_: {
  opened: boolean;
  onClose: () => void;
  loading: boolean;
  result: SSOSyncResult | null;
  connectionName?: string;
}): ReactNode => null;
export const KubernetesTestResultModal = (_: {
  opened: boolean;
  onClose: () => void;
  loading: boolean;
  result: KubernetesTestResult | null;
}): ReactNode => null;

export const SsoRoleLockBanner = (_: { providerName?: string; syncHref?: string; compact?: boolean }): ReactNode => null;
export const SsoManualSyncBanner = (_: { syncHref?: string; compact?: boolean }): ReactNode => null;
export const getSSOStatus = async (_namespace: string): Promise<SSOStatus> => ({
  sso_enforced: false,
  sso_verified: true,
  providers: [],
  expires_at: null,
  token_lifetime_seconds: null,
});

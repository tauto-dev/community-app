/**
 * Kubernetes Cluster Configuration Types
 *
 * Corresponds to the TenantKubernetesCluster model's presenter responses
 * from the tenant API at `/api/cluster`.
 */

import type { components } from '@/types/generated/tenant';

type Tenant = components['schemas'];

/**
 * A named external runner (Kubernetes cluster) as returned by the tenant API.
 * The token is never exposed; a boolean flag indicates its presence.
 */
export type KubernetesCluster = Tenant['KubernetesClusterAdminView'];

/**
 * Default (env-var-based) cluster info returned when no custom config exists.
 * `source` is always `'default'`.
 */
export type KubernetesClusterDefault = Tenant['KubernetesClusterDefaultView'];

/**
 * GET /api/v1/cluster: every external runner, plus the app cluster runs fall back to.
 */
export type RunnersList = Tenant['RunnersView'];

/**
 * Form data for creating / updating a Kubernetes cluster configuration.
 */
export interface KubernetesClusterFormData {
  name: string;
  host: string;
  ca_cert?: string;
  service_account_token?: string;
  verify_ssl: boolean;
  /** null = unlimited */
  max_concurrent_runs: number | null;
}

/**
 * Result of POST /api/cluster/test.
 */
export interface KubernetesTestResult {
  success: boolean;
  /** Present on failure – human-readable error description. */
  message?: string;
  source?: 'custom' | 'default' | 'ad-hoc';
  host_tested?: string;
  server_version?: string;
}

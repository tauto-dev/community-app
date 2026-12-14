/**
 * Root API endpoints (auth, users, namespaces, invitations)
 */
export const ROOT_API_ENDPOINTS = {
  CSRF_TOKEN: '/api/csrf-token',
  CONFIG: '/api/v1/config',
  INVITATIONS_PREVIEW: '/api/v1/invitations/preview',
  SSO_GATE_TICKET: '/api/v1/sso/gate-ticket',
  AUTH: {
    LOGIN: '/api/v1/auth/login',
    REGISTER: '/api/v1/auth/register',
    IDENTIFY: '/api/v1/auth/identify',
    LOGOUT: '/api/v1/auth/logout',
    REFRESH: '/api/v1/auth/refresh',
    OTP_SEND: '/api/v1/auth/otp/send',
    OTP_VERIFY: '/api/v1/auth/otp/verify',
    REGISTER_VERIFY: '/api/v1/auth/register/verify',
    REGISTER_RESEND: '/api/v1/auth/register/resend',
    TWO_FACTOR_VERIFY: '/api/v1/auth/2fa/verify',
    PASSWORD_RESET: '/api/v1/auth/password-reset',
  },
  OAUTH: {
    PROVIDERS: '/api/v1/auth/oauth/providers',
    START: (provider: string) => `/api/v1/auth/oauth/${provider}/start`,
    FINISH: (provider: string) => `/api/v1/auth/oauth/${provider}/finish`,
  },
  USERS_ME: '/api/v1/users/me',
  USERS_ME_ACCENT: '/api/v1/users/me/preferences/accent',
  USERS_ME_RESOURCE_VIEW: '/api/v1/users/me/preferences/resource-view',
  USERS_ME_NOTIFICATIONS: '/api/v1/users/me/preferences/notifications',
  USERS_ME_TABLE_COLUMNS: (entityGroup: string) =>
    `/api/v1/users/me/preferences/table-columns/${entityGroup}`,
  USERS_ME_CHANGE_PASSWORD: '/api/v1/users/me/change-password',
  USERS_ME_CHANGE_PASSWORD_VERIFY: '/api/v1/users/me/change-password/verify',
  USERS_ME_SET_PASSWORD: '/api/v1/users/me/set-password',
  USERS_ME_SET_PASSWORD_VERIFY: '/api/v1/users/me/set-password/verify',
  USERS_ME_CHANGE_EMAIL: '/api/v1/users/me/change-email',
  USERS_ME_CHANGE_EMAIL_VERIFY: '/api/v1/users/me/change-email/verify',
  USERS_ME_2FA_STATUS: '/api/v1/users/me/2fa/status',
  USERS_ME_2FA_SETUP: '/api/v1/users/me/2fa/setup',
  USERS_ME_2FA_ENABLE: '/api/v1/users/me/2fa/enable',
  USERS_ME_2FA_DISABLE: '/api/v1/users/me/2fa/disable',
  USERS_ME_2FA_BACKUP_REGEN: '/api/v1/users/me/2fa/backup-codes/regenerate',
  NAMESPACES: '/api/v1/namespaces',
  NAMESPACE_SETTINGS: (name: string) => `/api/v1/namespaces/${name}/settings`,
  NAMESPACE_LOGO: (name: string) => `/api/v1/namespaces/${name}/logo`,
  INVITATIONS: '/api/v1/invitations',
  INVITATIONS_PENDING: '/api/v1/invitations/pending',
  INVITATIONS_BULK_DELETE: '/api/v1/invitations/bulk',
  TOKENS: {
    LIST: '/api/v1/tokens',
    CREATE: '/api/v1/tokens',
    DETAIL: (tokenId: number) => `/api/v1/tokens/${tokenId}`,
    UPDATE: (tokenId: number) => `/api/v1/tokens/${tokenId}`,
    REVOKE: (tokenId: number) => `/api/v1/tokens/${tokenId}`,
    PERMISSIONS: '/api/v1/tokens/permissions',
    NAMESPACES: '/api/v1/tokens/namespaces',
  },
  MCP_CONSENT_REQUEST: (requestId: string) =>
    `/api/v1/oauth/mcp/requests/${encodeURIComponent(requestId)}`,
} as const;

/**
 * Tenant API endpoints (namespace-scoped resources)
 */
export type ScheduleTarget = { play?: string; workflow?: string };

const scheduleBase = (target: ScheduleTarget) =>
  target.play
    ? `/api/v1/plays/${encodeURIComponent(target.play)}/schedules`
    : `/api/v1/workflows/${encodeURIComponent(target.workflow ?? '')}/schedules`;

export const TENANT_API_ENDPOINTS = {
  // SSO auth flow (Tier 2 — namespace-scoped, lives on tenant API)
  ssoAuthProviders: (namespace: string) => `/api/v1/sso/auth/${namespace}/providers`,
  ssoAuthStatus: (namespace: string) => `/api/v1/sso/auth/${namespace}/status`,
  ssoAuthStart: (namespace: string, connectionId: number) => `/api/v1/sso/auth/${namespace}/${connectionId}/start`,
  // Multiple entity endpoints (parameterized by namespace)
  projects: (namespace: string) => `/api/v1/projects?namespace=${encodeURIComponent(namespace)}`,
  credentials: (namespace: string) => `/api/v1/credentials?namespace=${encodeURIComponent(namespace)}`,
  connectedNetworks: (namespace: string) => `/api/v1/connected-networks?namespace=${encodeURIComponent(namespace)}`,
  hosts: (namespace: string) => `/api/v1/hosts?namespace=${encodeURIComponent(namespace)}`,
  inventories: (namespace: string) => `/api/v1/inventories?namespace=${encodeURIComponent(namespace)}`,
  plays: (namespace: string) => `/api/v1/plays?namespace=${encodeURIComponent(namespace)}`,
  ansibleVersions: (namespace: string) => `/api/v1/plays/ansible-versions?namespace=${encodeURIComponent(namespace)}`,
  runs: (namespace: string) => `/api/v1/runs?namespace=${encodeURIComponent(namespace)}`,
  roles: (namespace: string) => `/api/v1/roles?namespace=${encodeURIComponent(namespace)}`,
  users: (namespace: string) => `/api/v1/users?namespace=${encodeURIComponent(namespace)}`,
  namespaceUsers: (namespace: string) => `/api/v1/users?namespace=${encodeURIComponent(namespace)}`,
  blueprints: (namespace: string) => `/api/v1/blueprints?namespace=${encodeURIComponent(namespace)}`,
  statistics: (namespace: string, filters?: Record<string, string>) => {
    const base = `/api/v1/statistics?namespace=${encodeURIComponent(namespace)}`;
    if (!filters) return base;
    const params = Object.entries(filters).flatMap(([k, v]) =>
      v !== undefined && v !== null && v !== '' ? [`${k}=${encodeURIComponent(v)}`] : []
    );
    return params.length ? `${base}&${params.join('&')}` : base;
  },
  statisticsRuns: (namespace: string, status: string, filters?: Record<string, string>) => {
    const base = `/api/v1/statistics/runs?namespace=${encodeURIComponent(namespace)}&status=${encodeURIComponent(status)}`;
    if (!filters) return base;
    const params = Object.entries(filters).flatMap(([k, v]) =>
      v !== undefined && v !== null && v !== '' ? [`${k}=${encodeURIComponent(v)}`] : []
    );
    return params.length ? `${base}&${params.join('&')}` : base;
  },
  executionMetrics: (namespace: string, filters?: Record<string, string>) => {
    const base = `/api/v1/statistics/execution-metrics?namespace=${encodeURIComponent(namespace)}`;
    if (!filters) return base;
    const params = Object.entries(filters).flatMap(([k, v]) =>
      v !== undefined && v !== null && v !== '' ? [`${k}=${encodeURIComponent(v)}`] : []
    );
    return params.length ? `${base}&${params.join('&')}` : base;
  },
  runFlow: (namespace: string, filters?: Record<string, string>) => {
    const base = `/api/v1/statistics/run-flow?namespace=${encodeURIComponent(namespace)}`;
    if (!filters) return base;
    const params = Object.entries(filters).flatMap(([k, v]) =>
      v !== undefined && v !== null && v !== '' ? [`${k}=${encodeURIComponent(v)}`] : []
    );
    return params.length ? `${base}&${params.join('&')}` : base;
  },
  runDistribution: (namespace: string, groupBy: string, filters?: Record<string, string>) => {
    const base = `/api/v1/statistics/run-distribution?namespace=${encodeURIComponent(namespace)}&group_by=${encodeURIComponent(groupBy)}`;
    if (!filters) return base;
    const params = Object.entries(filters).flatMap(([k, v]) =>
      v !== undefined && v !== null && v !== '' ? [`${k}=${encodeURIComponent(v)}`] : []
    );
    return params.length ? `${base}&${params.join('&')}` : base;
  },
  // Generic entity endpoint
  entities: (entityType: string, namespace: string) => `/api/v1/${entityType}?namespace=${encodeURIComponent(namespace)}`,
  // Single entity endpoints
  project: (namespace: string, name: string) => `/api/v1/projects/${name}?namespace=${encodeURIComponent(namespace)}`,
  credential: (namespace: string, name: string) => `/api/v1/credentials/${name}?namespace=${encodeURIComponent(namespace)}`,
  connectedNetwork: (namespace: string, name: string) => `/api/v1/connected-networks/${name}?namespace=${encodeURIComponent(namespace)}`,
  host: (namespace: string, name: string) => `/api/v1/hosts/${name}?namespace=${encodeURIComponent(namespace)}`,
  hostFacts: (namespace: string, name: string) =>
    `/api/v1/hosts/${name}/facts?namespace=${encodeURIComponent(namespace)}`,
  hostFactHistory: (namespace: string, name: string) =>
    `/api/v1/hosts/${name}/facts/history?namespace=${encodeURIComponent(namespace)}&page_size=20`,
  inventory: (namespace: string, name: string) => `/api/v1/inventories/${name}?namespace=${encodeURIComponent(namespace)}`,
  play: (namespace: string, name: string) => `/api/v1/plays/${name}?namespace=${encodeURIComponent(namespace)}`,
  webhooks: (namespace: string, target?: { play?: string; workflow?: string }) =>
    `/api/v1/webhooks?namespace=${encodeURIComponent(namespace)}${
      target?.play ? `&play=${encodeURIComponent(target.play)}` : ''
    }${target?.workflow ? `&workflow=${encodeURIComponent(target.workflow)}` : ''}`,
  webhook: (namespace: string, name: string) =>
    `/api/v1/webhooks/${encodeURIComponent(name)}?namespace=${encodeURIComponent(namespace)}`,
  webhookRotate: (namespace: string, name: string) =>
    `/api/v1/webhooks/${encodeURIComponent(name)}/rotate?namespace=${encodeURIComponent(namespace)}`,
  playCallback: (namespace: string, play: string) =>
    `/api/v1/plays/${encodeURIComponent(play)}/callback?namespace=${encodeURIComponent(namespace)}`,
  workflows: (namespace: string) => `/api/v1/workflows?namespace=${encodeURIComponent(namespace)}`,
  workflow: (namespace: string, name: string) =>
    `/api/v1/workflows/${encodeURIComponent(name)}?namespace=${encodeURIComponent(namespace)}`,
  workflowLaunch: (namespace: string, name: string) =>
    `/api/v1/workflows/${encodeURIComponent(name)}/launch?namespace=${encodeURIComponent(namespace)}`,
  workflowRuns: (namespace: string, workflow?: string) =>
    `/api/v1/workflow-runs?namespace=${encodeURIComponent(namespace)}${
      workflow ? `&workflow=${encodeURIComponent(workflow)}` : ''
    }`,
  workflowRun: (namespace: string, name: string) =>
    `/api/v1/workflow-runs/${encodeURIComponent(name)}?namespace=${encodeURIComponent(namespace)}`,
  workflowRunEvents: (namespace: string, name: string) =>
    `/api/v1/workflow-runs/${encodeURIComponent(name)}/events?namespace=${encodeURIComponent(namespace)}`,
  workflowRunCancel: (namespace: string, name: string) =>
    `/api/v1/workflow-runs/${encodeURIComponent(name)}/cancel?namespace=${encodeURIComponent(namespace)}`,
  workflowApproval: (namespace: string, name: string, node: string) =>
    `/api/v1/workflow-runs/${encodeURIComponent(name)}/approvals/${encodeURIComponent(node)}?namespace=${encodeURIComponent(namespace)}`,
  notifications: (namespace: string) => `/api/v1/notifications?namespace=${encodeURIComponent(namespace)}`,
  notification: (namespace: string, name: string) =>
    `/api/v1/notifications/${encodeURIComponent(name)}?namespace=${encodeURIComponent(namespace)}`,
  notificationTest: (namespace: string, name: string) =>
    `/api/v1/notifications/${encodeURIComponent(name)}/test?namespace=${encodeURIComponent(namespace)}`,
  inventorySource: (namespace: string, inventory: string) =>
    `/api/v1/inventories/${encodeURIComponent(inventory)}/source?namespace=${encodeURIComponent(namespace)}`,
  inventorySourceSync: (namespace: string, inventory: string) =>
    `/api/v1/inventories/${encodeURIComponent(inventory)}/source/sync?namespace=${encodeURIComponent(namespace)}`,
  inventorySourceHosts: (namespace: string, inventory: string, page = 1, pageSize = 50) =>
    `/api/v1/inventories/${encodeURIComponent(inventory)}/source/hosts?namespace=${encodeURIComponent(namespace)}&page=${page}&page_size=${pageSize}`,
  /** A play's or a workflow's schedules (`target` names exactly one). */
  schedules: (namespace: string, target: ScheduleTarget) =>
    `${scheduleBase(target)}?namespace=${encodeURIComponent(namespace)}`,
  schedule: (namespace: string, target: ScheduleTarget, name: string) =>
    `${scheduleBase(target)}/${encodeURIComponent(name)}?namespace=${encodeURIComponent(namespace)}`,
  run: (namespace: string, id: string) => `/api/v1/runs/${id}?namespace=${encodeURIComponent(namespace)}`,
  runLogs: (namespace: string, name: string) => `/api/v1/runs/${name}/logs?namespace=${encodeURIComponent(namespace)}`,
  runLogEvents: (namespace: string, name: string) =>
    `/api/v1/runs/${encodeURIComponent(name)}/logs/events?namespace=${encodeURIComponent(namespace)}`,
  role: (namespace: string, name: string) => `/api/v1/roles/${name}?namespace=${encodeURIComponent(namespace)}`,
  user: (namespace: string, username: string) => `/api/v1/users/${username}?namespace=${encodeURIComponent(namespace)}`,
  namespaceUser: (namespace: string, username: string) => `/api/v1/users/${username}?namespace=${encodeURIComponent(namespace)}`,
  // Current user's own profile (no permission check — membership only)
  me: (namespace: string) => `/api/v1/users/me?namespace=${encodeURIComponent(namespace)}`,
  // SSO connection endpoints
  ssoConnections: (namespace: string) => `/api/v1/sso?namespace=${encodeURIComponent(namespace)}`,
  ssoConnection: (namespace: string, id: number) => `/api/v1/sso/${id}?namespace=${encodeURIComponent(namespace)}`,
  ssoTest: (namespace: string, id: number) => `/api/v1/sso/${id}/test?namespace=${encodeURIComponent(namespace)}`,
  ssoSyncUsers: (namespace: string, id: number) => `/api/v1/sso/${id}/sync-users?namespace=${encodeURIComponent(namespace)}`,
  ssoScim: (namespace: string, id: number) => `/api/v1/sso/${id}/scim?namespace=${encodeURIComponent(namespace)}`,
  ssoScimToken: (namespace: string, id: number) => `/api/v1/sso/${id}/scim/token?namespace=${encodeURIComponent(namespace)}`,
  ssoIdentities: (namespace: string, id: number) => `/api/v1/sso/${id}/identities?namespace=${encodeURIComponent(namespace)}`,
  ssoIdentity: (namespace: string, id: number, userId: number) =>
    `/api/v1/sso/${id}/identities/${userId}?namespace=${encodeURIComponent(namespace)}`,
  ssoScimSeats: (namespace: string, id: number) => `/api/v1/sso/${id}/scim/seats?namespace=${encodeURIComponent(namespace)}`,
  // External runner (Kubernetes cluster) endpoints
  kubernetesCluster: (namespace: string) => `/api/v1/cluster?namespace=${encodeURIComponent(namespace)}`,
  kubernetesClusterTest: (namespace: string) => `/api/v1/cluster/test?namespace=${encodeURIComponent(namespace)}`,
  runner: (namespace: string, name: string) =>
    `/api/v1/cluster/${encodeURIComponent(name)}?namespace=${encodeURIComponent(namespace)}`,
  runRunners: (namespace: string) => `/api/v1/runs/runners?namespace=${encodeURIComponent(namespace)}`,
  runnerTest: (namespace: string, name: string) =>
    `/api/v1/cluster/${encodeURIComponent(name)}/test?namespace=${encodeURIComponent(namespace)}`,
  // Generic single entity endpoint
  entity: (entityType: string, namespace: string, name: string) => `/api/v1/${entityType}/${name}?namespace=${encodeURIComponent(namespace)}`,
  // Generic bulk delete endpoint
  bulkDelete: (entityType: string, namespace: string) => `/api/v1/${entityType}/bulk?namespace=${encodeURIComponent(namespace)}`,
  // Version history endpoints
  versions: (resourceType: string, name: string, namespace: string) => `/api/v1/versions/${resourceType}/${name}?namespace=${encodeURIComponent(namespace)}`,
  version: (resourceType: string, name: string, revision: number, namespace: string) => `/api/v1/versions/${resourceType}/${name}/${revision}?namespace=${encodeURIComponent(namespace)}`,
  versionRestore: (resourceType: string, name: string, revision: number, namespace: string) => `/api/v1/versions/${resourceType}/${name}/${revision}/restore?namespace=${encodeURIComponent(namespace)}`,
  // Topology endpoint
  topology: (namespace: string) => `/api/v1/topology?namespace=${encodeURIComponent(namespace)}`,
  topologyEvents: (namespace: string) => `/api/v1/topology/events?namespace=${encodeURIComponent(namespace)}`,
  // Security settings (namespace-level 2FA enforcement and other security policies)
  security: (namespace: string) => `/api/v1/security?namespace=${encodeURIComponent(namespace)}`,
} as const;

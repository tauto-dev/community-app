/**
 * Application constants
 */

// Query param used to tell the login page why it was reached, so it can
// show a "session expired" notice instead of a bare form. Only set for
// auto-redirects caused by an expired/invalid session — never for
// user-initiated logout.
export const AUTH_REDIRECT_REASON_PARAM = 'reason';
export const AUTH_REDIRECT_REASON = {
  SESSION_EXPIRED: 'session_expired',
  PASSWORD_RESET: 'password_reset',
} as const;

// Date of the Terms in force (also their "last updated" line). Sent on
// registration so the API records which version each user accepted; bump it
// whenever the Terms change materially.
// Changing the Terms? Also re-export the order-email PDFs: scripts/export-terms-pdf.sh.
// ponytail: one currency per deployment, in step with BILLING_CURRENCY on the API.
// Read it from the API's pricing payload if deployments ever differ.
export const BILLING_CURRENCY = 'EUR';

export const LEGAL_TERMS_VERSION = '2026-11-08';

export const ROUTES = {
  HOME: '/',
  LOGIN: '/authentication/login',
  REGISTER: '/authentication/register',
  ACCESS_DENIED: '/access-denied',
  NETWORK_ERROR: '/network-error',
  NOT_FOUND: '/not-found',

  CORE: '/core',
  ACCOUNT: '/core/account',
  // Account page with the AI assistants (MCP setup) section open and in view.
  ACCOUNT_MCP: '/core/account?section=mcp#section-mcp',
  INVITATIONS: '/core/invitations',
  NAMESPACES: '/core/namespaces',
  // Footer entry to online termination (C. conso L215-1-1); proxy.ts resolves
  // it to the last workspace's billing subscription section.
  CANCEL_SUBSCRIPTION: '/core/cancel-subscription',

  // Dynamic routes (use functions)
  namespace: (namespace: string) => `/core/${namespace}`,
  projects: (namespace: string) => `/core/${namespace}/projects`,
  project: (namespace: string, name: string) => `/core/${namespace}/projects/get/${name}`,
  credentials: (namespace: string) => `/core/${namespace}/credentials`,
  connectedNetworks: (namespace: string) => `/core/${namespace}/connected-networks`,
  hosts: (namespace: string) => `/core/${namespace}/hosts`,
  plays: (namespace: string) => `/core/${namespace}/plays`,
  runs: (namespace: string) => `/core/${namespace}/runs`,
  run: (namespace: string, name: string) => `/core/${namespace}/runs/get/${name}`,
  workflowRun: (namespace: string, name: string) => `/core/${namespace}/workflow-runs/get/${encodeURIComponent(name)}`,
  users: () => `/core/users`,
  namespaceUsers: (namespace: string) => `/core/${namespace}/users`,
  workspace: (namespace: string) => `/core/${namespace}/workspace`,
  analytics: (namespace: string) => `/core/${namespace}/analytics`,
  sso: (namespace: string) => `/core/${namespace}/workspace/sso`,
  ssoCreate: (namespace: string) => `/core/${namespace}/workspace/sso/create`,
  ssoEdit: (namespace: string, id: number) => `/core/${namespace}/workspace/sso/${id}/edit`,
  ssoGate: (namespace: string, error?: string) =>
    `/authentication/sso?namespace=${encodeURIComponent(namespace)}${error ? `&error=${encodeURIComponent(error)}` : ''}`,
  billing: (namespace: string) => `/core/${namespace}/billing`,
  namespaceRestore: (namespace: string) => `/core/namespaces/${namespace}/restore`,
  billingAddPayment: (namespace: string) => `/core/${namespace}/billing/add-payment`,
  billingUpdatePayment: (namespace: string) => `/core/${namespace}/billing/update-payment`,
  kubernetes: (namespace: string) => `/core/${namespace}/workspace/kubernetes`,
  notifications: (namespace: string) => `/core/${namespace}/workspace/notifications`,
  audit: (namespace: string) => `/core/${namespace}/workspace/audit`,
  kubernetesCreate: (namespace: string) => `/core/${namespace}/workspace/kubernetes/create`,
  kubernetesEdit: (namespace: string, runner: string) =>
    `/core/${namespace}/workspace/kubernetes/edit?runner=${encodeURIComponent(runner)}`,

  // Entity action routes
  entityList: (namespace: string, entityGroup: string) => `/core/${namespace}/${resolveRouteGroup(entityGroup)}`,
  entityGet: (namespace: string, entityGroup: string, name: string) => `/core/${namespace}/${resolveRouteGroup(entityGroup)}/get/${name}`,
  entityUpdate: (namespace: string, entityGroup: string, name: string) => `/core/${namespace}/${resolveRouteGroup(entityGroup)}/update/${name}`,
  entityCreate: (namespace: string, entityGroup: string) => `/core/${namespace}/${resolveRouteGroup(entityGroup)}/create`,
} as const;

/**
 * Maps entity groups to their front-end route paths when they differ.
 * API endpoints always use the raw entity group name.
 */
const ENTITY_ROUTE_OVERRIDES: Record<string, string> = {
  roles: 'workspace/iam',
  invitations: 'workspace/invitations',
  sso: 'workspace/sso',
};

function resolveRouteGroup(entityGroup: string): string {
  return ENTITY_ROUTE_OVERRIDES[entityGroup] ?? entityGroup;
}

/**
 * Entity groups that have an update form. Others (invitations, runs) are
 * created and deleted but never edited, so they get no Update action.
 * Keep in sync with EntityUpdateModal.
 */
export const UPDATABLE_ENTITY_GROUPS = new Set([
  'hosts',
  'credentials',
  'projects',
  'plays',
  'inventories',
  'users',
  'roles',
  'connected-networks',
]);

export * from './api-endpoints';


export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500,
} as const;

export const LOCAL_STORAGE_KEYS = {
  LAST_NAMESPACE: 'tauto_last_namespace',
  THEME: 'tauto_theme',
} as const;

/* ─── Run / Job status constants ─────────────────────────────── */

/** Statuses that indicate a run has finished (no more polling needed). */
export const TERMINAL_STATUSES = new Set([
  'succeeded',
  'failed',
  'cancelled',
  'stopped',
  'success',
]);

/** Display metadata for every known run status. */
export const STATUS_META: Record<string, { color: string; label: string }> = {
  pending:          { color: 'yellow', label: 'Pending' },
  running:          { color: 'blue',   label: 'Running' },
  succeeded:        { color: 'teal',   label: 'Succeeded' },
  success:          { color: 'teal',   label: 'Succeeded' },
  failed:           { color: 'red',    label: 'Failed' },
  cancelled:        { color: 'orange', label: 'Cancelled' },
  stopped:          { color: 'orange', label: 'Cancelled' },
  connection_error: { color: 'red',    label: 'Connection Error' },
} as const;

/**
 * Maps a run status string to its CSS variable key suffix.
 * Used with `--color-status-{key}`, `--color-status-{key}-bg`, `--color-status-{key}-border`.
 */
export const STATUS_CSS_KEY: Record<string, string> = {
  pending:          'pending',
  running:          'running',
  succeeded:        'success',
  success:          'success',
  accepted:         'success',
  failed:           'error',
  error:            'error',
  connection_error: 'error',
  cancelled:        'cancelled',
  stopped:          'cancelled',
  timeout:          'timeout',
} as const;

/** Returns CSS var–based styles for a status Badge. */
export function statusBadgeStyle(statusCssKey: string): Record<string, string> {
  const k = STATUS_CSS_KEY[statusCssKey] ?? 'unknown';
  return {
    color:           `var(--color-status-${k})`,
    backgroundColor: `var(--color-status-${k}-bg)`,
    borderColor:     `var(--color-status-${k}-border)`,
  };
}

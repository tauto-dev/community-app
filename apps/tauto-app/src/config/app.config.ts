/**
 * Application configuration
 * Centralized configuration for the entire app
 */

import { env } from './env';

/**
 * `__Host-` in production: the browser then only accepts the cookie when it is
 * Secure, has Path=/ and no Domain, so a sibling subdomain or a plain-http
 * response can never set or overwrite it. Development keeps the bare name
 * (plain http on localhost). Changing a name signs existing sessions out once.
 */
const hostOnly = (name: string) =>
  process.env.NODE_ENV === 'production' ? `__Host-${name}` : name;

export const config = {
  app: {
    name: 'Tauto',
    description: 'Ansible Automation Platform',
    // Server env APP_URL (runtime) first; NEXT_PUBLIC_APP_URL is baked at build time.
    url: env.APP_URL ?? env.NEXT_PUBLIC_APP_URL,
  },
  
  api: {
    // Root API - authentication, users, namespaces, invitations
    rootURL: env.ROOT_API_URL,
    // Root API as the browser reaches it (OAuth sign-in redirects)
    rootPublicURL: env.ROOT_PUBLIC_URL ?? env.ROOT_API_URL,
    // Tenant API - namespace-scoped resources (projects, credentials, etc.)
    tenantURL: env.TENANT_API_URL,
    timeout: 30000, // 30 seconds
    retries: 3,
  },
  
  auth: {
    cookieNames: {
      // `hostOnly` names (see above) are the httpOnly credentials; the others
      // are read by scripts or are not secrets.
      token: hostOnly('jwt'),
      expiration: hostOnly('jwt_exp'),
      username: 'username',
      // The literal email last used to log in — distinct from `username`,
      // which is the backend account's display identifier and is not
      // guaranteed to be an email address (e.g. a bootstrap "admin" account).
      lastLoginEmail: 'login_email',
      lastNamespace: 'last_namespace',
      // Sealed state + return path of a social sign-in in flight (lib/auth/oauth-flow.ts, 10 min).
      oauthFlow: hostOnly('oauth_flow'),
      // Encrypted 2FA challenge between the OAuth callback and the TOTP step (5 min).
      oauth2fa: hostOnly('oauth_2fa'),
      // Set when the user closes the dashboard's MCP hint (McpHint).
      mcpHintDismissed: 'mcp_hint_dismissed',
      // Set when the visitor closes the cookie notice (CookieNotice).
      cookieNoticeDismissed: 'cookie_notice_dismissed',
    },
    // How long the browser-readable last-login-email cookie survives.
    // Deliberately far longer than the JWT so the re-login modal can prefill the
    // email step no matter how long the session has been expired. Low-sensitivity
    // (an email the user just typed, on their own machine); already non-httpOnly.
    lastLoginEmailMaxAgeDays: 90,
    // Fallback token lifetime used when the API response lacks an `exp` field.
    // The real value is fetched from GET /api/v1/config at runtime.
    // This constant is no longer exposed — use getJwtLifetimeMs() from @/lib/api/root-config instead.
    // Middleware reads TOKEN_REFRESH_BUFFER_MINUTES from env to avoid an Edge fetch on every request.
    publicRoutes: [
      '/',
      '/authentication/login',
      '/authentication/register',
      '/authentication/oauth',
      // Community: administrator-issued invite and reset links (opened signed out).
      '/authentication/invite',
      '/authentication/reset',
      // Last hop of a popup sign-in (lib/auth/popup.ts); reached before and after login.
      '/authentication/popup',
      '/access-denied',
      '/network-error',
      '/not-found',
      '/robots.txt',
      '/sitemap.xml',
      '/llms.txt',
      '/legal',
      '/contact',
    ],
  },
  
  pagination: {
    defaultPageSize: 10,
    pageSizeOptions: [10, 20, 50, 100],
  },

  /** Live log polling configuration */
  logs: {
    /**
     * How often (ms) the run detail page polls for new log output while a job
     * is running. Override via NEXT_PUBLIC_LOG_POLL_INTERVAL env variable.
     */
    pollInterval: env.NEXT_PUBLIC_LOG_POLL_INTERVAL,
  },

  /** Workspace overview live-update configuration */
  topology: {
    /**
     * Safety-net refresh interval when an SSE invalidation is missed. Override
     * via NEXT_PUBLIC_TOPOLOGY_FALLBACK_INTERVAL.
     */
    fallbackInterval: env.NEXT_PUBLIC_TOPOLOGY_FALLBACK_INTERVAL,
  },

  ui: {
    debounceDelay: 300, // ms
    toastDuration: 5000, // ms
  },
} as const;

// ─── Design tokens ────────────────────────────────────────────────────────────
// Colours, typography, radius, spacing, shadows, motion and the Mantine config
// live in the shared design system package (../ui, `@tauto/ui/tokens`), so the
// customer app and the admin console cannot drift apart. Re-exported here so
// existing imports keep working.
export {
  colors,
  mantineConfig,
  motion,
  radius,
  shadows,
  spacing,
  typography,
  type Scale,
  type Colors,
} from '@tauto/ui/tokens';


export type Config = typeof config;

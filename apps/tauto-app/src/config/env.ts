import { z } from 'zod';

/**
 * Case-insensitive log level: normalises to lowercase, then validates
 * against the allowed values. Rejects invalid input (Zod is the source of truth).
 */
function logLevel(fallback: 'debug' | 'info' | 'warn' | 'error') {
  return z
    .string()
    .default(fallback)
    .transform((v) => v.trim().toLowerCase())
    .pipe(z.enum(['debug', 'info', 'warn', 'error']));
}

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  NEXT_PUBLIC_APP_URL: z.url().default('http://localhost:3000'),
  // Public URL of this app, read at runtime (server-only). Wins over the build-time
  // NEXT_PUBLIC_APP_URL so one community image serves every self-hoster's URL.
  APP_URL: z.url().optional(),
  ROOT_API_URL: z.url().default('http://localhost:5000'),
  TENANT_API_URL: z.url().default('http://localhost:5001'),
  // Public URL of the Tenant API's MCP endpoint, shown on the account page (defaults to TENANT_API_URL/mcp).
  MCP_SERVER_URL: z.url().optional(),
  // Public origin of the Root API, where the browser is sent to start an OAuth sign-in
  // (defaults to ROOT_API_URL). Set it where ROOT_API_URL is an internal address.
  ROOT_PUBLIC_URL: z.url().optional(),
  TOKEN_REFRESH_BUFFER_MINUTES: z
    .preprocess((value) => value ?? '5', z.coerce.number().int().positive()),
  NEXT_PUBLIC_LOG_POLL_INTERVAL: z
    .preprocess((value) => value ?? '2000', z.coerce.number().int().positive()),
  NEXT_PUBLIC_TOPOLOGY_FALLBACK_INTERVAL: z
    .preprocess((value) => value ?? '60000', z.coerce.number().int().positive()),
  LOG_LEVEL: logLevel('info'),
  NEXT_PUBLIC_LOG_LEVEL: logLevel('warn'),
  /** Whether OTP-based login is enabled (mirrors OTP_AUTH_ENABLED on the API). */
  NEXT_PUBLIC_OTP_AUTH_ENABLED: z
    .preprocess((v) => v ?? 'false', z.string().transform((v) => v.toLowerCase() === 'true'))
    .default(false),
  /**
   * AES-256-GCM key encrypting the `jwt` cookie value (server-only).
   * Optional in the schema — required server-side below — because this module
   * is also bundled for the browser, where server-only vars are absent and a
   * schema failure would reset every NEXT_PUBLIC_* value to its default.
   */
  JWT_COOKIE_ENC_KEY: z
    .string()
    .optional()
    .refine((v) => {
      if (v === undefined) return true;
      try {
        return atob(v).length === 32;
      } catch {
        return false;
      }
    }, 'must be base64 of 32 random bytes (generate: openssl rand -base64 32)'),
  /**
   * Shared secret for service-to-service calls to the Root API (server-only).
   * Must match INTERNAL_SHARED_SECRET on the API. Sent as X-Internal-Secret
   * when fetching GET /api/v1/config, which is not a public route.
   * Optional in the schema (browser bundle has no server-only vars); required
   * server-side below via the same fail-closed gate as JWT_COOKIE_ENC_KEY.
   */
  INTERNAL_SHARED_SECRET: z.string().optional(),
  /**
   * OTLP/HTTP endpoint the browser's OTel Web SDK exports trace spans to
   * (an otel-collector instance — see the API observability compose stack).
   * Unset in production until a real collector is deployed there; the client
   * telemetry module treats an unset value as "telemetry disabled", never as
   * a default host, per the no-hardcoded-hosts workspace rule.
   */
  NEXT_PUBLIC_OTEL_EXPORTER_OTLP_ENDPOINT: z.url().optional(),
  /**
   * Server-side (Node runtime) counterpart: OTLP/HTTP endpoint for Next.js
   * server traces, runtime metrics and pino logs (lib/telemetry/server.ts).
   * Same name and presence = on contract as the API's own setting.
   */
  OTEL_EXPORTER_OTLP_ENDPOINT: z.url().optional(),
  /**
   * GlitchTip (Sentry-protocol compatible) DSN for error tracking. One var
   * for both server and client init (sentry.server.config.ts,
   * instrumentation-client.ts) — NEXT_PUBLIC_ so it reaches the browser bundle,
   * which is safe: a DSN only authorises *sending* events, same design as a
   * Sentry DSN. Unset in production until GlitchTip is deployed there.
   */
  NEXT_PUBLIC_SENTRY_DSN: z.url().optional(),
});

type Env = z.infer<typeof envSchema>;

// The community image bakes unset optional NEXT_PUBLIC_* build args as "";
// "" would fail z.url() and 500 every request, so read it as absent.
const blankToUndefined = (value: string | undefined) => value || undefined;

const parsedEnv = envSchema.safeParse({
  NODE_ENV: process.env.NODE_ENV,
  APP_URL: blankToUndefined(process.env.APP_URL),
  NEXT_PUBLIC_APP_URL: blankToUndefined(process.env.NEXT_PUBLIC_APP_URL),
  ROOT_API_URL: process.env.ROOT_API_URL,
  TENANT_API_URL: process.env.TENANT_API_URL,
  MCP_SERVER_URL: blankToUndefined(process.env.MCP_SERVER_URL),
  ROOT_PUBLIC_URL: blankToUndefined(process.env.ROOT_PUBLIC_URL),
  TOKEN_REFRESH_BUFFER_MINUTES: process.env.TOKEN_REFRESH_BUFFER_MINUTES,
  NEXT_PUBLIC_LOG_POLL_INTERVAL: process.env.NEXT_PUBLIC_LOG_POLL_INTERVAL,
  NEXT_PUBLIC_TOPOLOGY_FALLBACK_INTERVAL:
    process.env.NEXT_PUBLIC_TOPOLOGY_FALLBACK_INTERVAL ??
    process.env.NEXT_PUBLIC_TOPOLOGY_POLL_INTERVAL,
  LOG_LEVEL: process.env.LOG_LEVEL,
  NEXT_PUBLIC_LOG_LEVEL: process.env.NEXT_PUBLIC_LOG_LEVEL,
  NEXT_PUBLIC_OTP_AUTH_ENABLED: process.env.NEXT_PUBLIC_OTP_AUTH_ENABLED,
  JWT_COOKIE_ENC_KEY: process.env.JWT_COOKIE_ENC_KEY,
  INTERNAL_SHARED_SECRET: process.env.INTERNAL_SHARED_SECRET,
  NEXT_PUBLIC_OTEL_EXPORTER_OTLP_ENDPOINT: blankToUndefined(process.env.NEXT_PUBLIC_OTEL_EXPORTER_OTLP_ENDPOINT),
  OTEL_EXPORTER_OTLP_ENDPOINT: blankToUndefined(process.env.OTEL_EXPORTER_OTLP_ENDPOINT),
  NEXT_PUBLIC_SENTRY_DSN: blankToUndefined(process.env.NEXT_PUBLIC_SENTRY_DSN),
});

// ---------------------------------------------------------------------------
// Validation error handling
//
// Edge runtime forbids process.exit and module-level throws cause cascading
// stack traces in Next.js dev server.  Instead we:
//   1. Log the error once (colored, timestamped)
//   2. Export `envError` so middleware can gate every request with a 500
//   3. Fall back to schema defaults so modules can still load without throwing
// ---------------------------------------------------------------------------

export let envError: string | null = null;

if (!parsedEnv.success) {
  const details = Object.entries(z.flattenError(parsedEnv.error).fieldErrors)
    .flatMap(([field, msgs]) => (msgs ?? []).map((m) => `\x1b[33m${field}\x1b[0m: ${m}`))
    .join('\n  ');

  envError =
    `Invalid environment configuration\n  ${details}\n` +
    `  Fix your .env.local or runtime environment variables.`;

  console.error(`${new Date().toISOString()} \x1b[31m[fatal]\x1b[0m ${envError} [tauto-app]`);
}

// When validation fails, fall back to schema defaults so all modules can load.
// Middleware will block every request via envError — the app won't actually serve.
export const env: Env = parsedEnv.success
  ? parsedEnv.data
  : (envSchema.parse({}) as Env);

// JWT_COOKIE_ENC_KEY is required on the server (encrypts the jwt cookie) but
// must not fail validation in the browser bundle, where server-only vars are
// never present. Same fail-closed gate: middleware 500s on envError.
if (typeof window === 'undefined' && !envError && !env.JWT_COOKIE_ENC_KEY) {
  envError =
    'Invalid environment configuration\n  \x1b[33mJWT_COOKIE_ENC_KEY\x1b[0m: required — ' +
    'base64 of 32 random bytes. Generate: openssl rand -base64 32\n' +
    '  Fix your .env.local or runtime environment variables.';

  console.error(`${new Date().toISOString()} \x1b[31m[fatal]\x1b[0m ${envError} [tauto-app]`);
}

// INTERNAL_SHARED_SECRET authenticates the server-to-server call to the Root
// API's /api/v1/config (not a public route). Server-only, same fail-closed gate.
if (typeof window === 'undefined' && !envError && !env.INTERNAL_SHARED_SECRET) {
  envError =
    'Invalid environment configuration\n  \x1b[33mINTERNAL_SHARED_SECRET\x1b[0m: required — ' +
    'must match INTERNAL_SHARED_SECRET on the API.\n' +
    '  Fix your .env.local or runtime environment variables.';

  console.error(`${new Date().toISOString()} \x1b[31m[fatal]\x1b[0m ${envError} [tauto-app]`);
}

export const isProduction = env.NODE_ENV === 'production';

export type { Env };

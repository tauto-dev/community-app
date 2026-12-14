/**
 * Field length limits derived from API SQLAlchemy models.
 * Values correspond to String(N) column definitions in the database.
 * Used by Zod schemas (validation) and form components (character counters).
 */

export const FIELD_LIMITS = {
  // ─── Common entity fields ──────────────────────────────────
  NAME: 64,                       // String(64) — all entity name columns
  DESCRIPTION: 1024,              // String(1024) — all entity description columns

  // ─── User / Auth ───────────────────────────────────────────
  USER_NAME: 64,                  // users.name — String(64)
  EMAIL: 128,                     // users.email — String(128)

  // ─── Namespace ─────────────────────────────────────────────
  NAMESPACE_NAME: 64,             // namespaces.name — String(64)

  // ─── Project ───────────────────────────────────────────────
  PROJECT_URL: 128,               // projects.url — String(128)
  PROJECT_BRANCH: 128,            // projects.branch — String(128)
  PROJECT_PATH: 128,              // projects.path — String(128)

  // ─── Host ──────────────────────────────────────────────────
  HOSTNAME: 64,                   // hosts.hostname — String(64)
  IP: 45,                         // hosts.ip — String(45), fits IPv6 (incl. ::ffff:255.255.255.255)

  // ─── Credential ────────────────────────────────────────────
  CREDENTIAL_USERNAME: 64,        // credentials.username — String(64)
  CREDENTIAL_PASSWORD: 256,       // credentials.password — String(256)
  CREDENTIAL_ROOT_PASSWORD: 256,  // credentials.root_password — String(256)
  CREDENTIAL_KEY: 4096,           // credentials.key — String(4096)
  CREDENTIAL_TOKEN: 512,          // credentials.token — String(512)

  // ─── API Token ─────────────────────────────────────────────
  TOKEN_NAME: 128,                // api_tokens.name — String(128)
  TOKEN_DESCRIPTION: 1024,        // api_tokens.description — String(1024)

  // ─── Invite ────────────────────────────────────────────────
  INVITE_IDENTIFIER: 128,         // max(users.name=64, users.email=128)

  // ─── Play ──────────────────────────────────────────────────
  PLAY_ENVIRONMENT: 4096,         // plays.environment — String(4096)
} as const;

/**
 * Build a "current / max" character-count string for input descriptions.
 */
export function charCount(value: string | undefined, max: number): string {
  const len = value?.length ?? 0;
  return `${len} / ${max}`;
}

/**
 * Input wrapper order that places the description (character count)
 * below the input instead of between label and input.
 */
export const INPUT_WRAPPER_ORDER: ('label' | 'description' | 'input' | 'error')[] = [
  'label',
  'input',
  'description',
  'error',
];

import { createRequire } from 'module';
import { REDACTED_FIELDS, SERVICE_NAME } from './constants';
import { env } from '@/config/env';

// ---------------------------------------------------------------------------
// ESM-compatible require for CJS packages (pino, pino-pretty).
// Next.js / Turbopack runs server code as ESM, so the global `require` is not
// defined.  createRequire produces a require function bound to this module.
// ---------------------------------------------------------------------------

const _require = createRequire(import.meta.url);

const level = env.LOG_LEVEL;
const isDev = env.NODE_ENV !== 'production';

function isEdgeRuntime(): boolean {
  return typeof (globalThis as Record<string, unknown>).EdgeRuntime === 'string';
}

function createPinoLogger() {
  // Edge runtime (Next.js middleware) — pino loads but degrades to raw
  // console.* output with no formatting.  Use our structured fallback.
  if (isEdgeRuntime()) {
    return createConsoleFallback();
  }

  try {
    const pino = _require('pino') as typeof import('pino');

    // pino's `transport` option spawns a worker thread whose path Next.js's
    // bundler cannot resolve.  Use pino-pretty as a destination stream instead.
    let destination: ReturnType<typeof pino.destination> | NodeJS.WritableStream | undefined;

    if (isDev) {
      try {
        const pinoPretty = _require('pino-pretty') as (opts: Record<string, unknown>) => NodeJS.WritableStream;
        destination = pinoPretty({ colorize: true });
      } catch {
        // pino-pretty not installed — fall back to default JSON
      }
    }

    const options = {
      level,
      base: {
        service: SERVICE_NAME,
        environment: env.NODE_ENV,
      },
      timestamp: pino.stdTimeFunctions.isoTime,
      redact: {
        paths: Array.from(REDACTED_FIELDS),
        censor: '[REDACTED]',
      },
    };

    return destination ? pino(options, destination) : pino(options);
  } catch (err) {
    console.error(
      `[tauto-app] Failed to initialise pino logger: ${err instanceof Error ? err.message : err}. Falling back to console.`,
    );
    return createConsoleFallback();
  }
}

/**
 * Minimal structured console-backed logger matching pino's calling convention.
 * Used when pino cannot be loaded (Edge runtime, missing dependency).
 * Produces colored, timestamped output aligned with structlog's style on the API side.
 */
function createConsoleFallback(baseCtx: Record<string, unknown> = {}) {
  const LEVELS = ['debug', 'info', 'warn', 'error', 'fatal'] as const;
  const levelIdx = LEVELS.indexOf(level as (typeof LEVELS)[number]);

  // ANSI escape codes
  const RESET = '\x1b[0m';
  const DIM = '\x1b[2m';
  const BOLD = '\x1b[1m';
  const CYAN = '\x1b[36m';
  const GREEN = '\x1b[32m';
  const YELLOW = '\x1b[33m';
  const RED = '\x1b[31m';
  const MAGENTA = '\x1b[35m';

  const LEVEL_COLORS: Record<string, string> = {
    debug: DIM,
    info: GREEN,
    warn: YELLOW,
    error: RED,
    fatal: `${BOLD}${RED}`,
  };

  function log(
    lvl: (typeof LEVELS)[number],
    consoleFn: (...args: unknown[]) => void,
    ...args: unknown[]
  ) {
    if (LEVELS.indexOf(lvl) < levelIdx) return;

    // pino calling convention: .info(mergeObj, msg) or .info(msg)
    let msg: string;
    let ctx: Record<string, unknown>;
    if (typeof args[0] === 'object' && args[0] !== null) {
      ctx = { ...baseCtx, ...(args[0] as Record<string, unknown>) };
      msg = typeof args[1] === 'string' ? args[1] : '';
    } else {
      ctx = { ...baseCtx };
      msg = typeof args[0] === 'string' ? args[0] : '';
    }

    const ts = `${DIM}${new Date().toISOString()}${RESET}`;
    const levelColor = LEVEL_COLORS[lvl] || '';
    const levelTag = `${levelColor}[${lvl}]${RESET}`;
    const moduleName = ctx.module ? ` ${CYAN}[${ctx.module}]${RESET}` : '';
    const event = msg ? ` ${BOLD}${msg}${RESET}` : '';

    // Separate module from the rest of context for cleaner display
    const { module: _m, ...rest } = ctx;
    const pairs = Object.entries(rest)
      .map(([k, v]) => `${MAGENTA}${k}${RESET}=${typeof v === 'string' ? v : JSON.stringify(v)}`)
      .join(' ');

    consoleFn(`${ts} ${levelTag}${event}${moduleName}${pairs ? ' ' + pairs : ''}`);
  }

  return {
    debug: (...args: unknown[]) => log('debug', console.debug, ...args),
    info: (...args: unknown[]) => log('info', console.info, ...args),
    warn: (...args: unknown[]) => log('warn', console.warn, ...args),
    error: (...args: unknown[]) => log('error', console.error, ...args),
    fatal: (...args: unknown[]) => log('fatal', console.error, ...args),
    child: (ctx: Record<string, unknown>) => createConsoleFallback({ ...baseCtx, ...ctx }),
    level,
    silent: () => {},
  } as unknown as ReturnType<typeof import('pino')>;
}

// ---------------------------------------------------------------------------
// Exported logger instance
// ---------------------------------------------------------------------------

export const serverLogger = createPinoLogger();

/**
 * Create a child logger scoped to a specific module / domain.
 *
 * ```ts
 * const log = createServerLogger('auth');
 * log.info('user signed in', { userId: '42' });
 * ```
 */
export function createServerLogger(name: string) {
  return serverLogger.child({ module: name });
}

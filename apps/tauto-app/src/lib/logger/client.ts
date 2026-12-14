'use client';

import type { Logger, LogContext, LogLevel } from './types';
import { LOG_LEVELS, SERVICE_NAME } from './constants';

// ---------------------------------------------------------------------------
// Resolve the effective log level for the browser.
//
// NEXT_PUBLIC_LOG_LEVEL is validated by Zod in env.ts at build time. The
// value is baked into the client bundle by Next.js.  We read it from
// process.env directly because env.ts may pull in server-only dependencies.
// ---------------------------------------------------------------------------

const VALID_CLIENT_LEVELS: readonly string[] = LOG_LEVELS;
const rawLevel = (process.env.NEXT_PUBLIC_LOG_LEVEL ?? 'warn').trim().toLowerCase();
const configuredLevel: LogLevel = VALID_CLIENT_LEVELS.includes(rawLevel)
  ? (rawLevel as LogLevel)
  : 'warn';

const levelIndex = LOG_LEVELS.indexOf(configuredLevel);

function shouldLog(level: LogLevel): boolean {
  return LOG_LEVELS.indexOf(level) >= levelIndex;
}

// ---------------------------------------------------------------------------
// Client logger factory
// ---------------------------------------------------------------------------

function createClientLogger(baseContext: LogContext = {}): Logger {
  function log(level: LogLevel, msg: string, context?: LogContext): void {
    if (!shouldLog(level)) return;

    const entry = {
      level,
      msg,
      time: new Date().toISOString(),
      service: SERVICE_NAME,
      ...baseContext,
      ...context,
    };

    const consoleFn =
      level === 'fatal' || level === 'error'
        ? console.error
        : level === 'warn'
          ? console.warn
          : level === 'info'
            ? console.info
            : console.debug;

    consoleFn('[TAUTO]', JSON.stringify(entry));
  }

  return {
    debug: (msg, ctx?) => log('debug', msg, ctx),
    info: (msg, ctx?) => log('info', msg, ctx),
    warn: (msg, ctx?) => log('warn', msg, ctx),
    error: (msg, ctx?) => log('error', msg, ctx),
    fatal: (msg, ctx?) => log('fatal', msg, ctx),
    child: (ctx) => createClientLogger({ ...baseContext, ...ctx }),
  };
}

// ---------------------------------------------------------------------------
// Singleton & exports
// ---------------------------------------------------------------------------

export const clientLogger = createClientLogger();
export { createClientLogger };

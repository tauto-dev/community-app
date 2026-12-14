export const LOG_LEVELS = ['debug', 'info', 'warn', 'error', 'fatal'] as const;

export const REDACTED_FIELDS = new Set([
  'password',
  'secret',
  'token',
  'authorization',
  'cookie',
  'credential',
  'apiKey',
  'privateKey',
]);

export const SERVICE_NAME = 'tauto-app';

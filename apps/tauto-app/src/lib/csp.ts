/**
 * Content-Security-Policy with a per-request script nonce (set in proxy.ts).
 * Next.js reads the nonce from this header on the request and stamps its own
 * scripts with it; the root layout passes it to ours. No 'unsafe-inline' for
 * scripts, so injected markup can't run code. Styles stay 'unsafe-inline':
 * Mantine injects its CSS variables inline.
 * *connectTo* adds the browser telemetry endpoints (OTLP traces, GlitchTip).
 * Payment origins come from the edition (`@/edition/csp`): the SaaS needs them for
 * its checkout form, the community edition opens none.
 */
import { PAYMENT_ORIGINS } from '@/edition/csp';

export function contentSecurityPolicy(nonce: string, dev: boolean, connectTo: string[] = []): string {
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ''}`,
    "style-src 'self' 'unsafe-inline'",
    ["img-src 'self' data: blob:", ...PAYMENT_ORIGINS.img].join(' '),
    "font-src 'self' data:",
    ["connect-src 'self'", ...PAYMENT_ORIGINS.connect, ...connectTo].join(' '),
    ['frame-src', ...(PAYMENT_ORIGINS.frame.length ? PAYMENT_ORIGINS.frame : ["'none'"])].join(' '),
    "object-src 'none'",
    "base-uri 'self'",
    "frame-ancestors 'self'",
  ].join('; ');
}

/** Origin of *url*, or nothing when unset or malformed. */
export function originOf(url: string | undefined): string[] {
  if (!url) return [];
  try {
    return [new URL(url).origin];
  } catch {
    return [];
  }
}

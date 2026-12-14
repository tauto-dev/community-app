'use client';

import { CopyButton, Text, Tooltip, UnstyledButton } from '@mantine/core';

/**
 * IP / host-address cell: compact monospace with tabular figures so addresses
 * align column-wide. A dimmed `v4` / `v6` tag marks the address family on
 * screen; scope (private / CGNAT / public / loopback / link-local) lives in the
 * tooltip. Click to copy. Purely presentational — takes the raw string value.
 */

type IpFamily = 'v4' | 'v6' | null;
type IpScope = 'loopback' | 'link-local' | 'private' | 'cgnat' | 'public' | 'other';

const SCOPE_LABEL: Record<IpScope, string> = {
  loopback: 'Loopback',
  'link-local': 'Link-local',
  private: 'Private network',
  cgnat: 'Tailscale / CGNAT range',
  public: 'Public address',
  other: '',
};

function classifyV4(ip: string): IpScope | null {
  const v4 = ip.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!v4) return null;
  const [a, b] = [Number(v4[1]), Number(v4[2])];
  if (a === 127) return 'loopback';
  if (a === 169 && b === 254) return 'link-local';
  if (a === 10) return 'private';
  if (a === 192 && b === 168) return 'private';
  if (a === 172 && b >= 16 && b <= 31) return 'private';
  if (a === 100 && b >= 64 && b <= 127) return 'cgnat';
  return 'public';
}

// Cheap prefix-based IPv6 scope — no full parser. Zone id (`%eth0`) is stripped.
function classifyV6(ip: string): IpScope | null {
  if (!ip.includes(':')) return null;
  const addr = (ip.split('%')[0] ?? '').toLowerCase();
  if (addr === '::1') return 'loopback';
  if (addr === '::' || addr === '') return 'other';
  // IPv4-mapped (::ffff:1.2.3.4) — scope is that of the embedded IPv4.
  const mapped = addr.match(/^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/);
  const mappedV4 = mapped?.[1];
  if (mappedV4) return classifyV4(mappedV4) ?? 'public';
  const head = addr.replace(/^:+/, '').split(':')[0] ?? ''; // first hextet
  if (/^fe[89ab]/.test(head)) return 'link-local'; // fe80::/10
  if (/^f[cd]/.test(head)) return 'private'; // fc00::/7 unique-local
  if (/^ff/.test(head)) return 'other'; // multicast
  return 'public';
}

function classify(ip: string): { family: IpFamily; scope: IpScope } {
  const v4 = classifyV4(ip);
  if (v4) return { family: 'v4', scope: v4 };
  const v6 = classifyV6(ip);
  if (v6) return { family: 'v6', scope: v6 };
  return { family: null, scope: 'other' }; // hostname or unrecognised
}

const MONO = 'var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace)';

export default function IpAddressCell({ value }: { value?: unknown }) {
  const ip = typeof value === 'string' ? value.trim() : '';

  if (!ip) {
    return (
      <Text size="sm" c="dimmed" fs="italic">
        Not set
      </Text>
    );
  }

  const { family, scope } = classify(ip);
  const scopeLabel = SCOPE_LABEL[scope];
  const familyLabel = family === 'v4' ? 'IPv4' : family === 'v6' ? 'IPv6' : '';
  const tooltipParts = [familyLabel, scopeLabel].filter(Boolean);

  return (
    <CopyButton value={ip} timeout={1200}>
      {({ copied, copy }) => (
        <Tooltip
          label={
            copied
              ? 'Copied'
              : tooltipParts.length
                ? `${tooltipParts.join(' · ')} · click to copy`
                : 'Click to copy'
          }
          withArrow
          position="top-start"
          transitionProps={{ transition: 'pop', duration: 150 }}
        >
          <UnstyledButton
            onClick={(e) => {
              e.stopPropagation();
              copy();
            }}
            aria-label={`${ip}${familyLabel ? ` — ${familyLabel}` : ''}${
              scopeLabel ? `, ${scopeLabel}` : ''
            }. Copy address.`}
            className="inline-flex items-baseline gap-1.5 whitespace-nowrap rounded px-0.5 -mx-0.5 hover:bg-brand-50/60 dark:hover:bg-brand-950/30 transition-colors"
          >
            {family && (
              <span
                aria-hidden="true"
                className="text-[10px] font-medium uppercase tracking-wide text-content-muted select-none"
              >
                {family}
              </span>
            )}
            <span
              className="text-sm tabular-nums tracking-tight whitespace-nowrap"
              style={{
                fontFamily: MONO,
                color: copied ? 'var(--color-status-success)' : 'var(--text-primary)',
              }}
            >
              {ip}
            </span>
          </UnstyledButton>
        </Tooltip>
      )}
    </CopyButton>
  );
}

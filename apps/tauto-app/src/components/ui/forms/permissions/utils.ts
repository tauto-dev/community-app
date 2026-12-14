import { Level } from './types';

export function normalizeFlags(raw: string): string {
  if (!raw) return '';
  let parts = raw.split('').filter(c => ['r','w','d'].includes(c));
  if (parts.includes('d') && !parts.includes('w')) parts.push('w');
  if ((parts.includes('w') || parts.includes('d')) && !parts.includes('r')) parts.push('r');
  parts = Array.from(new Set(parts));
  const order = ['r', 'w', 'd'];
  return parts.sort((a, b) => order.indexOf(a) - order.indexOf(b)).join('');
}

export function flagsToLevel(flags: string): Level {
  const normalized = normalizeFlags(flags);
  switch (normalized) {
    case 'r': return 'read';
    case 'rw': return 'read_write';
    case 'rwd': return 'full';
    default: return normalized.includes('w') || normalized.includes('d') ? 'full' : 'none';
  }
}

// Inverse of flagsToLevel — the segmented control works in Level, the
// PermissionsMap on the wire stays a flag string, unchanged either way.
export function levelToFlags(level: Level): string {
  switch (level) {
    case 'none': return '';
    case 'read': return 'r';
    case 'read_write': return 'rw';
    case 'full': return 'rwd';
  }
}

/**
 * What a role editor may select per endpoint: the editor's own flags, plus
 * the flags the role already has (they can stay or be lowered, never raised —
 * the API checks only *added* flags). Endpoints in neither are left out, so
 * the matrix doesn't show resources the editor can't touch.
 */
export function grantCeiling(grantable: Record<string, string>, existing: Record<string, string> = {}): Record<string, string> {
  const ceiling: Record<string, string> = {};
  for (const endpoint of new Set([...Object.keys(grantable), ...Object.keys(existing)])) {
    const flags = normalizeFlags((grantable[endpoint] ?? '') + (existing[endpoint] ?? ''));
    if (flags) ceiling[endpoint] = flags;
  }
  return ceiling;
}

const ACTION_FLAG: Record<string, string> = { read: 'r', write: 'w', delete: 'd' };

/**
 * `resource:flag` pairs a role grants that `grantable` doesn't cover — why
 * the current user can't assign it (mirrors api/shared/security/delegation.py).
 * Accepts the role's endpoints as the API returns them, or as a JSON string.
 */
export function missingGrants(endpoints: unknown, grantable: Record<string, string>): string[] {
  let parsed: unknown = endpoints;
  if (typeof endpoints === 'string') {
    try {
      parsed = JSON.parse(endpoints);
    } catch {
      return [];
    }
  }
  if (!parsed || typeof parsed !== 'object') return [];
  return Object.entries(parsed as Record<string, unknown>).flatMap(([resource, value]) => {
    const raw = Array.isArray(value) ? value.map((a) => ACTION_FLAG[String(a)] ?? '').join('') : String(value ?? '');
    const allowed = new Set(grantable[resource] ?? '');
    return normalizeFlags(raw)
      .split('')
      .filter((flag) => flag && !allowed.has(flag))
      .map((flag) => `${resource}:${flag}`);
  });
}

import { describe, expect, it } from 'vitest';
import { resolveWorkspaceCapabilities } from './workspace-capabilities.service';

const all = { sso: 'rwd', kubernetes: 'rwd', billing: 'rwd', namespace: 'rwd' };

describe('resolveWorkspaceCapabilities', () => {
  it('cloud: permissions decide', () => {
    const c = resolveWorkspaceCapabilities(all);
    expect(c.sso.read.allowed).toBe(true);
    expect(c.namespace.delete.allowed).toBe(true);
    expect(c.namespace.leave.allowed).toBe(true);
  });

  it('community: sso, kubernetes, billing, delete and leave are unavailable', () => {
    const c = resolveWorkspaceCapabilities(all, true);
    for (const s of [
      c.sso.read, c.sso.write, c.kubernetes.read, c.kubernetes.write,
      c.billing.read, c.billing.write, c.billing.delete, c.namespace.delete, c.namespace.leave,
    ]) {
      expect(s.allowed).toBe(false);
    }
  });
});

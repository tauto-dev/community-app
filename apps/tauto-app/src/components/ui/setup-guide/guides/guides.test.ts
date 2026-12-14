// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { SETUP_GUIDES } from './index';
import type { SetupGuideContext, SetupGuideId } from '@/types';

const ctx: SetupGuideContext = {
  namespace: 'acme',
  canWrite: true,
  values: { scimBaseUrl: 'https://api.example.com/scim/v2/acme', connectionId: 1 },
};

const entries = Object.entries(SETUP_GUIDES) as [SetupGuideId, (typeof SETUP_GUIDES)[SetupGuideId]][];

/**
 * Guides whose CTA is not a workspace write. `two-factor` sends the admin to
 * their own account to enrol, which any member may do.
 */
const NOT_WRITE_GATED: SetupGuideId[] = ['two-factor'];

describe('setup guide registry', () => {
  it.each(entries)('%s builds a usable guide', (id, builder) => {
    const guide = builder!(ctx);

    expect(guide.id).toBe(id);
    expect(guide.title.length).toBeGreaterThan(0);
    expect(guide.steps.filter((step) => step.when !== false).length).toBeGreaterThan(0);

    // Internal navigation goes through ROUTES, so every CTA is app-relative.
    expect(guide.cta.href.startsWith('/core/')).toBe(true);

    // `link` blocks are for external docs only — a relative one means someone
    // put internal navigation in the wrong place.
    for (const step of guide.steps) {
      for (const block of step.blocks) {
        if (block.kind === 'link') expect(block.href.startsWith('https://')).toBe(true);
      }
    }
  });

  it('disables the CTA when the user lacks write access', () => {
    for (const [id, builder] of entries) {
      if (NOT_WRITE_GATED.includes(id)) continue;
      const guide = builder!({ ...ctx, canWrite: false, writeDisabledReason: 'Read-only' });
      expect(guide.cta.disabled).toBe(true);
      expect(guide.cta.disabledReason).toBe('Read-only');
    }
  });
});

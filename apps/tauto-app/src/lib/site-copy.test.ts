import { describe, expect, it } from 'vitest';
import { siteCopy, siteJsonLd } from './site-copy';

describe('site copy per edition', () => {
  it('keeps the SaaS marketing copy and JSON-LD', () => {
    expect(siteCopy(false).description).toContain('SaaS platform');
    const ld = siteJsonLd(false, 'https://app.example.com', '/x.svg');
    expect(ld?.['@graph'].map((n) => n['@type'])).toEqual(['Organization', 'SoftwareApplication']);
  });

  it('is neutral in community with no organisation data', () => {
    const { title, description } = siteCopy(true);
    expect(title).toBe('Tauto');
    expect(description).not.toMatch(/SaaS|Keycloak/);
    expect(siteJsonLd(true, 'https://app.example.com', '/x.svg')).toBeNull();
  });
});

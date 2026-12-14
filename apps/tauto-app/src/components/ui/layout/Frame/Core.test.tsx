import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@tauto/ui', () => ({
  AppFrame: (p: { topBar?: ReactNode; headerStart?: ReactNode; logoSrc?: string; children: ReactNode }) => (
    <div>
      <header data-logo={p.logoSrc}>{p.headerStart}</header>
      {p.topBar}
      {p.children}
    </div>
  ),
}));
vi.mock('@/components/ui/layout/NamespaceSelector', () => ({ default: () => <div>selector</div> }));
vi.mock('@/components/ui/layout/Frame/UserMenu', () => ({ default: () => null }));
vi.mock('@/components/ui/layout/Frame/SessionExpiredBanner', () => ({
  default: () => null,
  SESSION_BANNER_HEIGHT: 40,
}));
vi.mock('@/edition/chrome', () => ({ Footer: () => null, BillingNoticeBanner: () => null }));
vi.mock('@/hooks/useSessionExpiryWatcher', () => ({
  useSessionExpiryWatcher: () => ({ expired: false, restored: false }),
}));

import Core from './Core';

describe('Core header', () => {
  it('shows the slug and the default logo without branding', () => {
    render(<Core namespace="ns">x</Core>);
    expect(screen.getByRole('banner').textContent).toBe('ns');
    expect(screen.getByRole('banner').dataset.logo).toBeUndefined();
  });

  it('shows the display name and the workspace logo', () => {
    render(<Core namespace="ns" branding={{ displayName: 'Acme', hasLogo: true, logoVersion: 'v1' }}>x</Core>);
    expect(screen.getByRole('banner').textContent).toBe('Acme');
    expect(screen.getByRole('banner').dataset.logo).toBe('/api/v1/workspace-logo?namespace=ns&v=v1');
  });
});

describe('Core namespace selector', () => {
  it('shows the selector by default', () => {
    render(<Core namespace="ns">x</Core>);
    expect(screen.getByText('selector')).toBeTruthy();
  });

  it('hides it in community', () => {
    render(<Core namespace="ns" isCommunity>x</Core>);
    expect(screen.queryByText('selector')).toBeNull();
  });
});

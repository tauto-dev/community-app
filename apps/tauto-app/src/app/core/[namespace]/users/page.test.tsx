import { describe, expect, it, vi } from 'vitest';

let edition: string | undefined;
vi.mock('@/lib/api/root-config', () => ({ getApiConfig: async () => ({ edition }) }));
vi.mock('@/lib/auth/session', () => ({ getCurrentUsername: async () => 'me' }));
vi.mock('@/server/services/api.service', () => ({
  getNamespaceUsers: async () => ({ items: [], meta: undefined }),
  getSSOConnections: async () => [],
}));
vi.mock('@/components/ui/layout/EntityPage', () => ({ default: () => null }));

import UsersPage from './page';

async function resetLinkProp() {
  const el = (await UsersPage({
    params: Promise.resolve({ namespace: 'ns' }),
    searchParams: Promise.resolve({}),
  })) as { props: { children: unknown } };
  const kids = ([] as any[]).concat(el.props.children).filter(Boolean);
  const page = kids.find((k) => k.props?.entityGroup === 'users');
  return page.props.actionData.resetLink;
}

describe('users page reset link', () => {
  it('is configured in community with the viewer username', async () => {
    edition = 'community';
    expect(await resetLinkProp()).toEqual({ currentUsername: 'me' });
  });
  it('is absent in cloud', async () => {
    edition = undefined;
    expect(await resetLinkProp()).toBeUndefined();
  });
});

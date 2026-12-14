import { describe, expect, it, vi } from 'vitest';
import { render } from '@/test/render';

let writes = true;
vi.mock('@/contexts/NamespacePermissionContext', () => ({
  useNamespacePermissions: () => ({ has: (r: string, a: string) => writes && r === 'namespace_users' && a === 'write' }),
}));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));
const table = vi.fn((_: unknown) => null);
vi.mock('@/components/ui/tables/EntityTable', () => ({ default: (p: unknown) => table(p) }));

import EntityPage from './EntityPage';

function actionDataFor(resetLink: unknown) {
  table.mockClear();
  render(
    <EntityPage
      namespace="ns"
      entityGroup="users"
      entities={[{ id: 1, name: 'ann', user_id: 9 }]}
      columnsName={['name']}
      actionData={{ edit: {}, ...(resetLink ? { resetLink } : {}) }}
    />,
  );
  return (table.mock.calls[0]![0] as { actionData: { resetLink?: unknown } }).actionData;
}

describe('EntityPage reset-link gating', () => {
  it('passes it with community config and namespace_users write', () => {
    writes = true;
    expect(actionDataFor({ currentUsername: 'me' }).resetLink).toEqual({ currentUsername: 'me' });
  });
  it('drops it without namespace_users write', () => {
    writes = false;
    expect(actionDataFor({ currentUsername: 'me' }).resetLink).toBeUndefined();
  });
  it('has none in cloud, where the page does not pass it', () => {
    writes = true;
    expect(actionDataFor(undefined).resetLink).toBeUndefined();
  });
});

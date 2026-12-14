import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@/test/render';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }));
vi.mock('@/server/actions/token.actions', () => ({ revokeTokenAction: vi.fn() }));

import { APITokenList } from './TokenList';
import type { APIToken } from '@/types/api-token.types';

const token = {
  id: 1,
  name: 'ci-deploy',
  is_active: true,
  is_mcp: false,
  created_at: '2026-01-01T00:00:00Z',
  expires_at: null,
  last_used_at: null,
  permissions: [],
} as unknown as APIToken;

describe('TokenList', () => {
  // The row has nothing else to focus, so actions mounted on hover only were
  // unreachable from the keyboard.
  it('keeps the revoke action in the page without any hover', () => {
    render(<APITokenList tokens={[token]} />);

    expect(screen.getByRole('button', { name: 'Revoke token' })).toBeInTheDocument();
  });
});

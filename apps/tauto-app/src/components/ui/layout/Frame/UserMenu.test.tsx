import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@/test/render';

vi.mock('@/contexts/InvitationContext', () => ({ useInvitations: () => ({ pendingInvitationsCount: 0 }) }));
vi.mock('@/contexts/ThemeContext', () => ({ useTheme: () => ({ isDark: false, toggleColorScheme: vi.fn(), isMounted: true }) }));
vi.mock('@/app/authentication/logout/action', () => ({ default: vi.fn() }));
vi.mock('@tauto/ui', async () => {
  const { Menu } = await import('@mantine/core');
  return {
  AccountMenu: ({ children }: { children: React.ReactNode }) => (
    <Menu opened withinPortal={false}>
      <Menu.Dropdown>{children}</Menu.Dropdown>
    </Menu>
  ),
  AppearanceToggle: () => null,
  countLabel: String,
  };
});

import UserMenu from './UserMenu';

describe('UserMenu', () => {
  it('lists workspaces and invitations in cloud', () => {
    render(<UserMenu />);
    expect(screen.getByText('My Workspaces')).toBeInTheDocument();
    expect(screen.getByText('My Invitations')).toBeInTheDocument();
  });

  it('leaves them out in community', () => {
    render(<UserMenu isCommunity />);
    expect(screen.queryByText('My Workspaces')).toBeNull();
    expect(screen.queryByText('My Invitations')).toBeNull();
    expect(screen.getByText('My account')).toBeInTheDocument();
  });
});

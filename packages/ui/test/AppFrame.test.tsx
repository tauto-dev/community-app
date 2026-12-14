import { Menu } from '@mantine/core';
import { fireEvent, screen } from '@testing-library/react';
import { HiOutlineUsers } from 'react-icons/hi';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { AccountMenu } from '../src/components/frame/AccountMenu';
import { AppFrame } from '../src/components/frame/AppFrame';
import { matchPath } from '../src/components/frame/FrameNav';
import { LogoutButton } from '../src/components/LogoutButton';
import { OAuthButtons } from '../src/components/OAuthButtons';
import { PageBanner } from '../src/components/PageBanner';
import { wrap } from './render';
import { pathname } from './router';

const NAV = [
  { label: 'Overview', link: '/' },
  { label: 'Users', link: '/users', icon: HiOutlineUsers },
  { label: 'KPIs', subItems: [{ label: 'Growth', link: '/kpis/growth' }] },
];

describe('matchPath', () => {
  it('matches a link and its sub-pages, never a prefix of another segment', () => {
    expect(matchPath('/users', '/users')).toBe(true);
    expect(matchPath('/users', '/users/42')).toBe(true);
    expect(matchPath('/users', '/usersx')).toBe(false);
    expect(matchPath('/', '/users')).toBe(false);
    expect(matchPath(undefined, '/users')).toBe(false);
  });
});

describe('AppFrame', () => {
  beforeEach(() => {
    pathname.current = '/users/42';
  });

  it('renders the slots and a skip link to the main area', () => {
    wrap(
      <AppFrame
        logoHref="/"
        navigationItems={NAV}
        headerStart={<span>env badge</span>}
        headerEnd={<span>account menu</span>}
        banner={<div>session banner</div>}
        bannerHeight={40}
        topBar={<div>namespace selector</div>}
        footer={<div>footer</div>}
      >
        <p>page</p>
      </AppFrame>,
    );

    for (const text of ['env badge', 'account menu', 'session banner', 'namespace selector', 'footer', 'page']) {
      expect(screen.getByText(text)).toBeInTheDocument();
    }
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveAttribute('href', '#main');
    expect(document.getElementById('main')).toContainElement(screen.getByText('page'));
  });

  it("links home with a customer's logo in place of the Tauto mark", () => {
    wrap(
      <AppFrame logoHref="/core" logoSrc="/brand.png" logoLabel="Acme home">
        <p>page</p>
      </AppFrame>,
    );

    const link = screen.getByRole('link', { name: 'Acme home' });
    expect(link).toHaveAttribute('href', '/core');
    expect([...link.querySelectorAll('img')].map((i) => i.getAttribute('src'))).toEqual(['/brand.png']);
  });

  it('marks the current section, and only it', () => {
    wrap(
      <AppFrame logoHref="/" navigationItems={NAV}>
        <p>page</p>
      </AppFrame>,
    );

    const nav = screen.getByRole('navigation', { name: 'Main' });
    expect(nav.querySelector('a[href="/users"]')).toHaveAttribute('aria-current', 'page');
    expect(nav.querySelector('a[href="/"]')).not.toHaveAttribute('aria-current');
  });

  it('opens a folded group when one of its links is current', () => {
    pathname.current = '/kpis/growth';
    wrap(
      <AppFrame logoHref="/" navigationItems={NAV}>
        <p>page</p>
      </AppFrame>,
    );

    expect(screen.getByRole('link', { name: 'Growth' })).toHaveAttribute('aria-current', 'page');
  });
});

describe('AccountMenu', () => {
  it('shows the name, its initial and the dropdown items', async () => {
    wrap(
      <AccountMenu name="ops" subtitle="Platform admin" count={3}>
        <Menu.Item>My account</Menu.Item>
      </AccountMenu>,
    );

    expect(screen.getByText('O')).toBeInTheDocument();
    expect(screen.getByText('Platform admin')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Open account menu' }));
    expect(await screen.findByRole('menuitem', { name: 'My account' })).toBeInTheDocument();
  });
});

describe('PageBanner', () => {
  it('renders title, a block subtitle, breadcrumbs and actions', () => {
    wrap(
      <PageBanner
        title="Users"
        subtitle={<div>badges</div>}
        icon={<span>icon</span>}
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Users' }]}
        actions={<button type="button">Export</button>}
      />,
    );

    expect(screen.getByRole('heading', { level: 1, name: 'Users' })).toBeInTheDocument();
    // A div subtitle inside a <p> would break hydration.
    expect(screen.getByText('badges').parentElement?.tagName).toBe('DIV');
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('button', { name: 'Export' })).toBeInTheDocument();
  });
});

describe('OAuthButtons and LogoutButton', () => {
  it('renders nothing without providers, one button per provider otherwise', () => {
    const onSelect = vi.fn();
    const { container, rerender } = wrap(<OAuthButtons providers={[]} onSelect={onSelect} />);
    expect(container.querySelector('button')).toBeNull();

    rerender(<OAuthButtons providers={[{ id: 'github', name: 'GitHub' }]} onSelect={onSelect} />);
    fireEvent.click(screen.getByRole('button', { name: /Continue with GitHub/ }));
    expect(onSelect).toHaveBeenCalledWith('github');
  });

  it('calls the app sign-out', () => {
    const onLogout = vi.fn();
    wrap(<LogoutButton onLogout={onLogout} />);

    fireEvent.click(screen.getByRole('button', { name: /Logout/ }));
    expect(onLogout).toHaveBeenCalledOnce();
  });
});

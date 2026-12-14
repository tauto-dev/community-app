import { describe, expect, it } from 'vitest';
import { render, screen } from '@/test/render';
import { resolveWorkspaceCapabilities } from '@/server/services/workspace-capabilities.service';
import { IdentitySection, QuickStatsSection } from './InfraQuickStats';
import { WorkspaceIdentityCollapsible } from './WorkspaceIdentityCollapsible';
import { WorkspaceInfraCollapsible } from './WorkspaceInfraCollapsible';

const all = { sso: 'rw', kubernetes: 'rw', namespace_users: 'rw', roles: 'rw', invitations: 'rw', security: 'rw', cluster: 'rw' };
const settings = { totp_required: false } as never;
const k8s = {} as never;

describe('community hides unavailable workspace entries', () => {
  it('no SSO lock panel, no Runners stat, no kubernetes lock', () => {
    const caps = resolveWorkspaceCapabilities(all as never, true);
    render(
      <>
        <WorkspaceIdentityCollapsible
          namespace="ns"
          capabilities={caps}
          namespaceSettings={settings}
          ssoDisplayEnabled={false}
          sso={{} as never}
        />
        <QuickStatsSection namespace="ns" users={[]} roles={[]} invitations={[]} capabilities={caps} />
        <WorkspaceInfraCollapsible namespace="ns" capabilities={caps} k8s={k8s} />
      </>,
    );
    expect(screen.queryByText(/sso/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/kubernetes/i)).not.toBeInTheDocument();
    expect(screen.queryByText('Runners')).not.toBeInTheDocument();
    expect(screen.getByText('Operators')).toBeInTheDocument();
  });

  it('a mere permission denial in cloud still shows the lock panel', () => {
    const caps = resolveWorkspaceCapabilities({} as never, false);
    render(<IdentitySection namespace="ns" capabilities={caps} namespaceSettings={settings} ssoCard={<p>SSO CARD</p>} />);
    expect(screen.getAllByText(/sso/i).length).toBeGreaterThan(0);
  });
});

import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { instanceBrandLogo, workspaceBrandLogo } from '@/lib/branding';
import { uploadWorkspaceLogoAction } from '@/server/actions/branding.actions';
import WorkspaceBrandingCard from './WorkspaceBrandingCard';

vi.mock('@/server/actions/branding.actions', () => ({
  updateWorkspaceNameAction: vi.fn(),
  uploadWorkspaceLogoAction: vi.fn(),
  removeWorkspaceLogoAction: vi.fn(),
}));

const wrap = (ui: React.ReactNode) => render(<MantineProvider>{ui}</MantineProvider>);

describe('brand logo', () => {
  const branding = { displayName: 'Acme', hasLogo: true, logoVersion: 'v1' };

  it('keeps the Tauto logo until a workspace uploads one', () => {
    expect(workspaceBrandLogo('teamone', null)).toEqual({});
    expect(workspaceBrandLogo('teamone', { ...branding, hasLogo: false })).toEqual({});
    expect(workspaceBrandLogo('teamone', branding)).toEqual({
      logoSrc: '/api/v1/workspace-logo?namespace=teamone&v=v1',
      logoLabel: 'Acme home',
    });
  });

  it('brands pages outside a workspace in community only', () => {
    const cfg = { instance_name: 'Acme', has_logo: true, logo_version: 'v1' };
    expect(instanceBrandLogo({ ...cfg, edition: 'community' })).toEqual({
      logoSrc: '/api/v1/instance-logo?v=v1',
      logoLabel: 'Acme home',
    });
    expect(instanceBrandLogo({ ...cfg, edition: 'cloud' })).toEqual({});
    expect(instanceBrandLogo({ ...cfg, has_logo: false, edition: 'community' })).toEqual({});
  });
});

describe('WorkspaceBrandingCard', () => {
  const branding = { displayName: 'Acme', hasLogo: false, logoVersion: null };

  it('rejects a wrong file type client-side', () => {
    wrap(<WorkspaceBrandingCard namespace="ns" branding={branding} canWrite />);
    const input = screen.getByLabelText('Logo file');
    fireEvent.change(input, { target: { files: [new File(['x'], 'a.svg', { type: 'image/svg+xml' })] } });
    expect(screen.getByRole('alert').textContent).toMatch(/PNG or JPEG/);
  });

  it('previews a dropped image and uploads it only on save', async () => {
    URL.createObjectURL = vi.fn(() => 'blob:logo');
    URL.revokeObjectURL = vi.fn();
    vi.mocked(uploadWorkspaceLogoAction).mockResolvedValue({ success: true, error: null });
    wrap(<WorkspaceBrandingCard namespace="ns" branding={branding} canWrite />);
    const file = new File(['x'], 'acme.png', { type: 'image/png' });
    fireEvent.drop(screen.getByTestId('logo-drop'), { dataTransfer: { files: [file] } });

    expect(screen.getByText('acme.png')).toBeTruthy();
    expect(screen.getByAltText('New logo preview').getAttribute('src')).toBe('blob:logo');
    expect(uploadWorkspaceLogoAction).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Save logo' }));
    await waitFor(() => expect(screen.queryByText('acme.png')).toBeNull());
    expect(uploadWorkspaceLogoAction).toHaveBeenCalledOnce();
  });

  it('ignores a drop without permission', () => {
    wrap(<WorkspaceBrandingCard namespace="ns" branding={branding} canWrite={false} />);
    const file = new File(['x'], 'acme.png', { type: 'image/png' });
    fireEvent.drop(screen.getByTestId('logo-drop'), { dataTransfer: { files: [file] } });
    expect(screen.queryByText('acme.png')).toBeNull();
  });

  it('disables editing without permission', () => {
    wrap(<WorkspaceBrandingCard namespace="ns" branding={branding} canWrite={false} writeDisabledReason="nope" />);
    expect((screen.getByLabelText(/Workspace name/) as HTMLInputElement).disabled).toBe(true);
    expect(screen.getByText('nope')).toBeTruthy();
  });

  it('offers Remove only when there is a logo', () => {
    const { rerender } = wrap(<WorkspaceBrandingCard namespace="ns" branding={branding} canWrite />);
    expect(screen.queryByText('Remove')).toBeNull();
    rerender(
      <MantineProvider>
        <WorkspaceBrandingCard namespace="ns" branding={{ ...branding, hasLogo: true, logoVersion: 'v' }} canWrite />
      </MantineProvider>,
    );
    expect(screen.getByText('Remove')).toBeTruthy();
  });
});

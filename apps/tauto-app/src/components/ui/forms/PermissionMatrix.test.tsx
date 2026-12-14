import { describe, expect, it, vi } from 'vitest';

import { render, screen, within } from '@/test/render';
import { granularToPermissionsMap } from '@/components/features/api-tokens/constants';

import PermissionMatrix from './PermissionMatrix';
import { grantCeiling, missingGrants } from './permissions/utils';

describe('grantCeiling (role editor)', () => {
  it('is your flags plus what the role already has, and nothing else', () => {
    expect(grantCeiling({ hosts: 'r', plays: 'rw' }, { hosts: 'rw', sso: 'r' })).toEqual({
      hosts: 'rw', // kept: already on the role
      plays: 'rw',
      sso: 'r', // you have no sso, but the role does: it stays listed
    });
  });
});

describe('granularToPermissionsMap', () => {
  it('converts actions to flags and drops hidden resources', () => {
    expect(granularToPermissionsMap({ plays: ['read', 'write'], blueprints: ['read'] })).toEqual({ plays: 'rw' });
  });
});

describe('PermissionMatrix with a ceiling', () => {
  it('shows every level and disables the ones above your access', () => {
    render(
      <PermissionMatrix
        endpoints={['hosts']}
        value={{ hosts: '' }}
        onChange={vi.fn()}
        allowedFlags={{ hosts: 'r' }}
        hideControls
      />
    );
    const group = within(screen.getByRole('radiogroup', { name: 'Access level for hosts' }));

    expect(group.getByRole('radio', { name: 'No access' })).toBeEnabled();
    expect(group.getByRole('radio', { name: 'Read' })).toBeEnabled();
    expect(group.getByRole('radio', { name: 'Read + Write' })).toBeDisabled();
    expect(group.getByRole('radio', { name: 'Read + Write + Delete (Full)' })).toBeDisabled();
  });
});

describe('missingGrants (role assignment)', () => {
  it('lists what a role grants beyond your access, from flags or JSON', () => {
    const mine = { hosts: 'rw', plays: 'r' };
    expect(missingGrants({ hosts: 'r', plays: 'rw' }, mine)).toEqual(['plays:w']);
    expect(missingGrants('{"sso":"r"}', mine)).toEqual(['sso:r']);
    expect(missingGrants({ hosts: 'rw' }, mine)).toEqual([]);
  });
});

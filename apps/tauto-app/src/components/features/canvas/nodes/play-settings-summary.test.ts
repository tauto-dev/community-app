import { describe, expect, it } from 'vitest';
import { isDefaultPlaySettings, playSettingsLines } from './play-settings-summary';

describe('play settings summary', () => {
  it('treats a new play as default for every kind', () => {
    const fresh = {
      run_on: 'auto', runner: '', connected_network: '', vault_credentials: [],
      locked_launch_options: [], survey: [], verbosity: 0, check_mode: false, diff_mode: false,
      become: false, tags: '', skip_tags: '', limit: '', forks: 5, connection_timeout: 30, ansible_version: '',
    };
    for (const kind of ['ansible-options', 'infrastructure', 'launch-locks', 'survey'] as const) {
      expect(isDefaultPlaySettings(kind, fresh)).toBe(true);
    }
    // API rows send null where the form has "".
    expect(isDefaultPlaySettings('infrastructure', { run_on: 'auto', connected_network: null })).toBe(true);
  });

  it('flags any non-default value', () => {
    expect(isDefaultPlaySettings('infrastructure', { run_on: 'tauto' })).toBe(false);
    expect(isDefaultPlaySettings('infrastructure', { vault_credentials: ['v'] })).toBe(false);
    expect(isDefaultPlaySettings('launch-locks', { locked_launch_options: ['limit'] })).toBe(false);
    expect(isDefaultPlaySettings('survey', { survey: [{ variable: 'x' }] })).toBe(false);
    expect(isDefaultPlaySettings('ansible-options', { forks: 10 })).toBe(false);
  });

  it('sums up infrastructure', () => {
    expect(
      playSettingsLines('infrastructure', {
        run_on: 'customer', runner: 'rn-1', connected_network: 'office', vault_credentials: ['a', 'b'],
      }),
    ).toEqual(['External runner · rn-1', 'VPN: office', 'Vault: a, b']);
  });

  it('names locked options by their labels', () => {
    expect(playSettingsLines('launch-locks', { locked_launch_options: ['limit', 'check_mode'] })).toEqual([
      'Limit',
      'Check mode',
    ]);
    expect(playSettingsLines('launch-locks', {})).toEqual(['Nothing locked']);
  });

  it('counts survey questions and previews the first ones', () => {
    const survey = [
      { variable: 'a', label: 'A', required: true },
      { variable: 'b', label: '' },
      { variable: 'c', label: 'C' },
      { variable: 'd', label: 'D' },
    ];
    expect(playSettingsLines('survey', { survey })).toEqual(['4 questions (1 required)', 'A', 'b', 'C', '+1 more']);
  });

  it('sums up ansible options', () => {
    expect(playSettingsLines('ansible-options', { verbosity: 2, check_mode: true, limit: 'web' })).toEqual([
      'Verbosity: Detailed',
      'Mode: Check',
      'Limit: web',
      'Forks: 5 · Timeout: 30s',
    ]);
  });
});

import { describe, expect, it } from 'vitest';
import { dumpGroups, parseGroups } from './groups-yaml';

describe('inventory groups YAML', () => {
  it('reads both the list and the mapping form, and round-trips', () => {
    const groups = parseGroups(
      'web:\n  hosts: [web-1, web-2]\n  vars:\n    http_port: 80\n  children: [canary]\ncanary:\n  hosts:\n    web-1:\n'
    );

    expect(groups).toEqual([
      { name: 'web', hosts: ['web-1', 'web-2'], children: ['canary'], vars: 'http_port: 80' },
      { name: 'canary', hosts: ['web-1'], children: [], vars: '' },
    ]);
    expect(parseGroups(dumpGroups(groups))).toEqual(groups);
  });

  it('writes nothing for no groups and skips unnamed ones', () => {
    expect(dumpGroups([])).toBe('');
    expect(dumpGroups([{ name: ' ', hosts: ['a'], children: [], vars: '' }])).toBe('');
    expect(parseGroups('')).toEqual([]);
  });

  it('refuses vars that are not a mapping, and YAML that is not groups', () => {
    expect(() => dumpGroups([{ name: 'web', hosts: [], children: [], vars: '- a' }])).toThrow(
      /must be a YAML mapping/
    );
    expect(() => parseGroups('- web')).toThrow(/mapping/);
  });
});

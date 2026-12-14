// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { isValidGitRepositoryURL } from './git-url';

describe('isValidGitRepositoryURL', () => {
  it.each([
    'https://github.com/owner/repo',
    'https://github.com/owner/repo.git',
    'https://github.com/owner/repo/',
    'https://gitlab.example.com/group/project.git',
    'https://host/own.er/re-po_1',
  ])('accepts %s', (url) => {
    expect(isValidGitRepositoryURL(url)).toBe(true);
  });

  it.each([
    ['http scheme', 'http://github.com/owner/repo'],
    ['ssh scheme', 'git@github.com:owner/repo.git'],
    ['no path', 'https://github.com'],
    ['owner only', 'https://github.com/owner'],
    ['query string', 'https://github.com/owner/repo?token=abc'],
    ['fragment', 'https://github.com/owner/repo#readme'],
    ['embedded credentials', 'https://user:pass@github.com/owner/repo'],
    ['internal whitespace', 'https://github.com/own er/repo'],
    ['empty', ''],
    ['whitespace only', '   '],
  ])('rejects %s', (_label, url) => {
    expect(isValidGitRepositoryURL(url)).toBe(false);
  });

  it('rejects a URL longer than 128 characters', () => {
    // Length is checked before the pattern, so an otherwise-valid URL still fails.
    const long = `https://github.com/owner/${'a'.repeat(128)}`;
    expect(long.length).toBeGreaterThan(128);
    expect(isValidGitRepositoryURL(long)).toBe(false);
  });

  it('trims surrounding whitespace before validating', () => {
    expect(isValidGitRepositoryURL('  https://github.com/owner/repo  ')).toBe(true);
  });
});

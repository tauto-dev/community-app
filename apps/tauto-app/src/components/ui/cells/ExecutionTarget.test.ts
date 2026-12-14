// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { runnerLabel } from './runner';

describe('runnerLabel', () => {
  it('names the external runner a run executed on', () => {
    expect(runnerLabel('customer', 'eu-west')).toBe('eu-west');
  });

  it('falls back to the generic target label', () => {
    expect(runnerLabel('tauto', null)).toBe('Managed cluster');
    expect(runnerLabel('customer', undefined)).toBe('External runner');
  });

  it('is empty while the run has no target yet', () => {
    expect(runnerLabel(null, null)).toBeNull();
  });
});

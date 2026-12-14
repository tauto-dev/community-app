import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useYamlValidation } from './useYamlValidation';

describe('useYamlValidation', () => {
  it('takes a comment-only document as empty variables, like the API', () => {
    const setError = vi.fn();
    const { result } = renderHook(() => useYamlValidation(setError));

    expect(result.current.validateYaml('# nothing here\n').isValid).toBe(true);
    expect(setError).toHaveBeenLastCalledWith(null);
  });

  it('still refuses a list or a plain value', () => {
    const setError = vi.fn();
    const { result } = renderHook(() => useYamlValidation(setError));

    expect(result.current.validateYaml('- a\n- b').isValid).toBe(false);
    expect(result.current.validateYaml('hello').isValid).toBe(false);
  });
});

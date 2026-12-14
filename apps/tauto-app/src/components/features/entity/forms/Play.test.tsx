import { describe, expect, it, vi } from 'vitest';
import { render } from '@/test/render';
import PlayForm from './Play';

vi.mock('@/server/actions/entity.actions', () => ({ createEntity: vi.fn(), updateEntity: vi.fn() }));
vi.mock('@/hooks/useFormNotification', () => ({ useFormNotification: vi.fn() }));
vi.mock('@/contexts/ResourceViewContext', () => ({ useResourceView: () => ({ view: 'form' }) }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), back: vi.fn() }) }));

// The server action turns a repeated field into a list, so a single-value
// field rendered twice (a visible input plus its hidden copy) reaches the API
// as a list and fails validation.
const LIST_FIELDS = new Set(['vault_credentials', 'locked_launch_options']);

describe('PlayForm', () => {
  it('submits every single-value field once', () => {
    const { container } = render(<PlayForm namespace="acme" />);
    const form = container.querySelector('form')!;
    const keys = [...new FormData(form).keys()].filter((k) => !LIST_FIELDS.has(k));
    const repeated = keys.filter((k, i) => keys.indexOf(k) !== i);
    expect(keys).toContain('forks');
    expect(repeated).toEqual([]);
  });
});

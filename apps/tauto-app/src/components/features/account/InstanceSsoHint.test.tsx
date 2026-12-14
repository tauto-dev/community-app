import { describe, expect, it } from 'vitest';
import { render, screen } from '@/test/render';
import { InstanceSsoHint } from './InstanceSsoHint';

describe('InstanceSsoHint', () => {
  it('explains that SSO is a separate account and nothing carries over', () => {
    render(<InstanceSsoHint />);
    const note = screen.getByRole('note');
    expect(note).toHaveTextContent(/refused while this account exists/i);
    expect(note).toHaveTextContent(/remove this account, then sign in with SSO/i);
    expect(note).toHaveTextContent(/don't carry over/i);
  });
});

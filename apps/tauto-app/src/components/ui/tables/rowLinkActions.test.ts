import { describe, expect, it } from 'vitest';
import { copyLinkAction, resetLinkAction } from './rowLinkActions';

describe('resetLinkAction', () => {
  const cfg = { currentUsername: 'me' };
  it('offers the action for another member with a root user id', () => {
    expect(resetLinkAction({ id: 1, name: 'ann', user_id: 9 }, cfg)).toEqual({ type: 'reset-link', userId: 9, userName: 'ann' });
  });
  it('hides it on the viewer own row', () => {
    expect(resetLinkAction({ id: 1, name: 'me', user_id: 9 }, cfg)).toBeNull();
  });
  it('hides it when the member has no account link', () => {
    expect(resetLinkAction({ id: 1, name: 'ann', user_id: null }, cfg)).toBeNull();
  });
});

describe('copyLinkAction', () => {
  it('offers a copy action only when the row has an invite url', () => {
    expect(copyLinkAction({ invite_url: 'http://a/i#t' })).toEqual({ type: 'copy-link', url: 'http://a/i#t' });
    expect(copyLinkAction({ invite_url: null })).toBeNull();
    expect(copyLinkAction({})).toBeNull();
  });
});

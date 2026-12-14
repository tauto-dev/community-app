import { describe, expect, it, vi } from 'vitest';

import { authPopupDoneHtml, isSafeRelativePath } from '../src/auth-popup';

describe('isSafeRelativePath', () => {
  it.each(['/', '/core', '/authentication/login?oauth_error=x', '/core/ns?a=1#b'])('accepts %s', (to) => {
    expect(isSafeRelativePath(to)).toBe(true);
  });

  it.each([null, undefined, '', 'core', '//evil.com', '/\\evil.com', '/\t/evil.com', 'https://evil.com', 'javascript:alert(1)'])(
    'rejects %s',
    (to) => {
      expect(isSafeRelativePath(to)).toBe(false);
    },
  );
});

describe('authPopupDoneHtml', () => {
  it('runs only a nonce-carrying script, no inline handlers', () => {
    const html = authPopupDoneHtml('/core', 'Tk9OQ0U=');

    expect(html).toContain('<script nonce="Tk9OQ0U=">');
    expect(html).not.toMatch(/\son\w+=/i);
    expect(html).toContain('"/core"');
  });

  it('cannot be broken out of by the target or the nonce', () => {
    const html = authPopupDoneHtml('/x?</script><script>alert(1)</script>', 'a"><b');

    expect(html).toContain('nonce="a&quot;&gt;&lt;b"');
    expect(html.match(/<\/script>/g)).toHaveLength(1);
  });
});

/** Runs the done page's script against fakes, with controllable timers. */
function runDonePage(to: string) {
  const html = authPopupDoneHtml(to, 'n');
  const script = html.match(/<script nonce="n">([\s\S]*)<\/script>/)?.[1] ?? '';
  const channels: { onmessage?: (e: { data: unknown }) => void; posted: unknown[]; closed: boolean }[] = [];
  const timers: (() => void)[] = [];
  const message = { textContent: '' };
  const env = {
    location: { replace: vi.fn() },
    window: { close: vi.fn() },
    document: { getElementById: () => message },
    setTimeout: (fn: () => void) => timers.push(fn),
    BroadcastChannel: class {
      posted: unknown[] = [];
      closed = false;
      onmessage?: (e: { data: unknown }) => void;
      constructor() {
        channels.push(this);
      }
      postMessage(data: unknown) {
        this.posted.push(data);
      }
      close() {
        this.closed = true;
      }
    },
  };
  new Function(...Object.keys(env), script)(...Object.values(env));
  return { env, channel: channels[0]!, runTimers: () => timers.splice(0).forEach((fn) => fn()), message };
}

describe('popup done page', () => {
  it('closes on the opener ack and never navigates afterwards', () => {
    const page = runDonePage('/core');
    expect(page.channel.posted).toEqual([{ to: '/core' }]);

    page.channel.onmessage?.({ data: { ack: true } });
    // window.close() is async in a real browser: a late timer must not start a
    // navigation, which can cancel the close and leave the app in the popup.
    page.runTimers();

    expect(page.env.window.close).toHaveBeenCalled();
    expect(page.env.location.replace).not.toHaveBeenCalled();
    expect(page.message.textContent).toMatch(/close this window/);
  });

  it('becomes the app window when no opener answers', () => {
    const page = runDonePage('/core');

    page.runTimers();

    expect(page.env.location.replace).toHaveBeenCalledWith('/core');
    expect(page.env.window.close).not.toHaveBeenCalled();
  });
});

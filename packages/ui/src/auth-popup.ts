/**
 * Sign in with an external provider (OAuth / SSO) in a popup window.
 *
 * The opener sets a marker cookie and opens the app's own start URL in a
 * popup; the usual redirect chain runs there. Each app sends the popup's last
 * hop to its "done" route when the marker is set, and that route renders
 * `authPopupDoneHtml`: it hands the final path to the opener over a
 * BroadcastChannel and closes. A BroadcastChannel, not `window.opener`: a
 * `Cross-Origin-Opener-Policy: same-origin` page (the admin console) loses
 * its opener link once the popup visits the provider.
 *
 * No React, no server code: imported by client handlers and route handlers
 * through `@tauto/ui/auth-popup`.
 */

/** Marker cookie: "this flow runs in a popup". A UX hint, not a secret. */
export const AUTH_POPUP_COOKIE = 'auth_popup';
export const AUTH_POPUP_CHANNEL = 'tauto-auth';

const POPUP_NAME = 'tauto-auth';
const POPUP_WIDTH = 500;
const POPUP_HEIGHT = 640;
const MARKER_MAX_AGE_SECONDS = 600;

/** A same-origin path: no scheme, no `//host`, nothing a browser rewrites into one. */
export function isSafeRelativePath(to: string | null | undefined): to is string {
  // eslint-disable-next-line no-control-regex -- control chars are exactly what is rejected
  return !!to && to.startsWith('/') && !to.startsWith('//') && !/[\\\u0000-\u001f\u007f]/.test(to);
}

let channel: BroadcastChannel | null = null;

function setMarker(maxAge: number): void {
  const secure = window.location.protocol === 'https:' ? '; secure' : '';
  document.cookie = `${AUTH_POPUP_COOKIE}=1; path=/; max-age=${maxAge}; samesite=lax${secure}`;
}

/**
 * Open `url` (the app's same-origin start route, or the provider's start URL)
 * in a centered popup and go wherever the flow ends. Must run synchronously
 * in a click handler, or popup blockers refuse it; a refused popup falls back
 * to a full redirect, today's behaviour.
 */
export function openAuthPopup(url: string): void {
  const left = window.screenX + (window.outerWidth - POPUP_WIDTH) / 2;
  const top = window.screenY + (window.outerHeight - POPUP_HEIGHT) / 2;

  setMarker(MARKER_MAX_AGE_SECONDS);
  const popup =
    typeof BroadcastChannel === 'undefined'
      ? null
      : window.open(url, POPUP_NAME, `popup,width=${POPUP_WIDTH},height=${POPUP_HEIGHT},left=${left},top=${top}`);

  if (!popup) {
    setMarker(0);
    window.location.assign(url);
    return;
  }
  popup.focus();

  channel?.close();
  const current = new BroadcastChannel(AUTH_POPUP_CHANNEL);
  channel = current;
  current.onmessage = ({ data }: MessageEvent<{ to?: unknown } | null>) => {
    const to = data?.to;
    if (typeof to !== 'string' || !isSafeRelativePath(to)) return;
    current.postMessage({ ack: true });
    current.close();
    if (channel === current) channel = null;
    window.location.assign(to);
  };
}

function escapeHtmlAttr(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/**
 * The popup's last page. Hands `to` (already checked with
 * `isSafeRelativePath`) to the opener and closes on its ack.
 *
 * Once the opener answered, the popup never navigates: `window.close()` is
 * asynchronous in a real browser, and a navigation started meanwhile can
 * cancel the close and leave the app open in the popup. If the window is
 * still there after a while, it only says it can be closed. With no opener
 * answering (tab closed) or no BroadcastChannel, the popup goes to `to`
 * itself and becomes the app window, still signed in.
 */
export function authPopupDoneHtml(to: string, nonce: string): string {
  // `<` escaped so no value can close the script element.
  const target = JSON.stringify(to).replace(/</g, '\\u003c');
  const name = JSON.stringify(AUTH_POPUP_CHANNEL);
  const script =
    `(function(){var to=${target};var acked=false;` +
    `if(typeof BroadcastChannel==='undefined')return location.replace(to);` +
    `var c=new BroadcastChannel(${name});` +
    `c.onmessage=function(e){if(acked||!e.data||!e.data.ack)return;acked=true;c.close();window.close();` +
    `setTimeout(function(){document.getElementById('status').textContent='Signed in. You can close this window.'},1500)};` +
    `c.postMessage({to:to});` +
    `setTimeout(function(){if(!acked){c.close();location.replace(to)}},1500)})()`;
  return `<!doctype html>
<html>
  <head><meta charset="utf-8" /><meta name="referrer" content="no-referrer" /><title>Signed in</title></head>
  <body>
    <p id="status">Signing in… <a href="${escapeHtmlAttr(to)}">Continue</a></p>
    <script nonce="${escapeHtmlAttr(nonce)}">${script}</script>
  </body>
</html>`;
}

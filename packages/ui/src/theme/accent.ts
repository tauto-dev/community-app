import { ACCENT_NAMES, DEFAULT_ACCENT, type Accent } from '../tokens';

/** Cookie mirroring the user's accent, read before paint by `accentScript()`. */
export const ACCENT_COOKIE = 'tauto_accent';

export const isAccent = (value: unknown): value is Accent =>
  typeof value === 'string' && (ACCENT_NAMES as string[]).includes(value);

/**
 * Inline <head> script: applies the accent cookie as `data-accent` on <html>
 * before the first paint (no flash of the default accent), like Mantine's
 * ColorSchemeScript does for light/dark. Unknown values are ignored.
 */
export function accentScript(): string {
  return `try{var m=document.cookie.match(/(?:^|; )${ACCENT_COOKIE}=([^;]+)/),a=m&&decodeURIComponent(m[1]);`
    + `if(${JSON.stringify(ACCENT_NAMES)}.indexOf(a)>-1)document.documentElement.setAttribute('data-accent',a)}catch(e){}`;
}

/**
 * Browser only: switches the accent now (attribute) and for the next page
 * load (cookie, one year). The server-side copy lives in the user's
 * preferences; this is the instant, pre-paint mirror of it.
 */
export function applyAccent(accent: Accent): void {
  const root = document.documentElement;
  if (accent === DEFAULT_ACCENT) root.removeAttribute('data-accent');
  else root.setAttribute('data-accent', accent);
  const secure = location.protocol === 'https:' ? '; secure' : '';
  document.cookie = `${ACCENT_COOKIE}=${accent}; path=/; max-age=31536000; samesite=lax${secure}`;
}

/** The accent currently applied to the page. */
export function currentAccent(): Accent {
  const value = typeof document === 'undefined' ? null : document.documentElement.getAttribute('data-accent');
  return isAccent(value) ? value : DEFAULT_ACCENT;
}

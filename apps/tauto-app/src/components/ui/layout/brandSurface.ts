/**
 * Brand surfaces: the landing and the sign-in / sign-up pages (also shown as a
 * modal over the landing). Always the default triplet in dark, whatever the
 * visitor picked in the app.
 * Plain module: read by the root layout (server) and AppMantineProvider (client).
 */
export const isBrandPath = (path: string) => path === '/' || path.startsWith('/authentication');

/**
 * Inline <head> script (root layout, after accentScript): on a brand page,
 * dark scheme and no accent before the first paint. Keep the test in sync
 * with isBrandPath.
 */
export const BRAND_SCHEME_SCRIPT =
  "try{var p=location.pathname;if(p==='/'||p.indexOf('/authentication')===0){var d=document.documentElement;"
  + "d.setAttribute('data-mantine-color-scheme','dark');d.removeAttribute('data-accent')}}catch(e){}";

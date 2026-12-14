/**
 * Namespace segment loading.
 * Returns null because every child route (overview, plays, credentials, …)
 * provides its own loading.tsx skeleton. A skeleton here would briefly flash
 * the wrong fallback before the child's skeleton takes over.
 */
export default function Loading() {
  return null;
}

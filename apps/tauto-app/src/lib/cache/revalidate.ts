import { updateTag as nextUpdateTag } from "next/cache";

/**
 * Drop every cache entry carrying `tag` so the next read refetches.
 *
 * Deliberately Next's `updateTag`, NOT its `revalidateTag`, despite the name
 * kept here for the ~40 mutation call sites. `revalidateTag(tag, profile)` is
 * stale-while-revalidate: it hands the next reader the *previous* generation
 * and only warms the cache behind them, and Next explicitly skips marking the
 * path revalidated so "server actions don't pull their own writes". Every
 * caller of this wrapper is a mutation whose whole point is that the write is
 * visible on the render that follows, so SWR is the wrong semantic — it showed
 * up as figures that needed a second refresh to move.
 *
 * Server Actions only: Next rejects `updateTag` outside an action invocation.
 * That holds today — every call site is a mutation action. Read-only getters
 * exported from the same `'use server'` files (e.g. getNamespaceSettings, which
 * Server Components call during render) must never call this.
 */
export function revalidateTag(tag: string): void {
  nextUpdateTag(tag);
}

import { ForbiddenError } from '@/lib/api/errors';

/**
 * Runs an async function and returns its result, or null if a ForbiddenError
 * is thrown (e.g. 403 on a namespace-scoped resource the user lacks access to).
 * All other errors are re-thrown so they surface normally.
 *
 * Useful for parallel data-fetching on pages where some resources may be
 * behind permission gates that should degrade gracefully rather than redirect.
 *
 * @example
 * const [users, roles] = await Promise.all([
 *   settle(() => getNamespaceUsers(namespace)),
 *   settle(() => getRoles(namespace)),
 * ]);
 */
export async function settle<T>(fn: () => Promise<T>): Promise<T | null> {
  try {
    return await fn();
  } catch (err) {
    if (err instanceof ForbiddenError) return null;
    throw err;
  }
}

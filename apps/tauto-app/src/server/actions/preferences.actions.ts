/**
 * User interface preference server actions.
 *
 * Table column selection and the accent colour theme, persisted on the root
 * user record (ui_preferences) so the choice follows the user across devices.
 */

'use server';

import { revalidateTag } from '@/lib/cache/revalidate';
import { ROOT_API_ENDPOINTS } from '@/config/constants';
import { rootApi } from '@/lib/api/fetcher';
import { getSession } from '@/lib/auth/session';
import type { ActionResult } from '@/types/api.types';
import type { components } from '@/types/generated/root';
import { ACCENT_NAMES, type Accent } from '@tauto/ui/tokens';
import { RESOURCE_VIEWS, type ResourceView } from '@/types/resource-view.types';
import * as z from 'zod';

const accentSchema = z.enum(ACCENT_NAMES as [Accent, ...Accent[]]);

const resourceViewSchema = z.enum(RESOURCE_VIEWS);

// Compile-time guard: the API's accent enum (OpenAPI) and the design system's
// triplets (colors.config.ts) must list the same names.
type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;
const accentsMatchApi: Same<components['schemas']['AccentRequest']['accent'], Accent> = true;
void accentsMatchApi;
const viewsMatchApi: Same<components['schemas']['ResourceViewRequest']['view'], ResourceView> = true;
void viewsMatchApi;

/**
 * Save which columns the user wants displayed for one resource table.
 *
 * The API validates entityGroup against its own allowlist and bounds the
 * column list, so a stale or malformed value fails there rather than being
 * written through.
 */
export async function saveTableColumnsAction(
  entityGroup: string,
  columns: string[]
): Promise<ActionResult> {
  const session = await getSession();
  if (!session.isAuthenticated) {
    return { success: false, error: 'Not authenticated' };
  }

  try {
    await rootApi.put(
      ROOT_API_ENDPOINTS.USERS_ME_TABLE_COLUMNS(entityGroup),
      { columns },
      { json: true }
    );
    revalidateTag('user-preferences');
    return { success: true };
  } catch (err) {
    if (err instanceof Error && err.message.includes('NEXT_REDIRECT')) {
      throw err;
    }
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Could not save your column selection.',
    };
  }
}

/**
 * Save the user's accent colour theme (account page, Appearance).
 *
 * The browser has already applied it (data-accent + cookie, `applyAccent`);
 * this persists it so other devices pick it up (core layout → AccentSync).
 */
export async function saveAccentAction(accent: Accent): Promise<ActionResult> {
  const parsed = accentSchema.safeParse(accent);
  if (!parsed.success) {
    return { success: false, error: 'Unknown colour theme.' };
  }
  const session = await getSession();
  if (!session.isAuthenticated) {
    return { success: false, error: 'Not authenticated' };
  }

  try {
    await rootApi.put(ROOT_API_ENDPOINTS.USERS_ME_ACCENT, { accent: parsed.data }, { json: true });
    revalidateTag('user-preferences');
    return { success: true };
  } catch (err) {
    if (err instanceof Error && err.message.includes('NEXT_REDIRECT')) {
      throw err;
    }
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Could not save your colour theme.',
    };
  }
}

/**
 * Save the view resources open in (account page). The client context already
 * holds the new value; this persists it for other devices and later sessions.
 */
export async function saveResourceViewAction(view: ResourceView): Promise<ActionResult> {
  const parsed = resourceViewSchema.safeParse(view);
  if (!parsed.success) {
    return { success: false, error: 'Unknown view.' };
  }
  const session = await getSession();
  if (!session.isAuthenticated) {
    return { success: false, error: 'Not authenticated' };
  }

  try {
    await rootApi.put(ROOT_API_ENDPOINTS.USERS_ME_RESOURCE_VIEW, { view: parsed.data }, { json: true });
    revalidateTag('user-preferences');
    return { success: true };
  } catch (err) {
    if (err instanceof Error && err.message.includes('NEXT_REDIRECT')) {
      throw err;
    }
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Could not save your view preference.',
    };
  }
}

export type RunOutcome = components['schemas']['RunNotificationRequest']['run_outcomes'] extends
  | (infer O)[]
  | undefined
  ? O
  : never;
const RUN_OUTCOMES = ['failed', 'succeeded', 'cancelled'] as const satisfies readonly RunOutcome[];
const runOutcomesSchema = z.array(z.enum(RUN_OUTCOMES)).max(3);

/** Save which outcomes of the runs this user starts get emailed to them (account page). */
export async function saveRunNotificationsAction(outcomes: RunOutcome[]): Promise<ActionResult> {
  const parsed = runOutcomesSchema.safeParse(outcomes);
  if (!parsed.success) {
    return { success: false, error: 'Unknown run outcome.' };
  }
  const session = await getSession();
  if (!session.isAuthenticated) {
    return { success: false, error: 'Not authenticated' };
  }

  try {
    await rootApi.put(ROOT_API_ENDPOINTS.USERS_ME_NOTIFICATIONS, { run_outcomes: parsed.data }, { json: true });
    revalidateTag('user-preferences');
    return { success: true };
  } catch (err) {
    if (err instanceof Error && err.message.includes('NEXT_REDIRECT')) {
      throw err;
    }
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Could not save your notification settings.',
    };
  }
}

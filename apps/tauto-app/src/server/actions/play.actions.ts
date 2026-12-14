/**
 * Play server actions beyond the generic entity ones
 */

'use server';

import { tenantApi } from '@/lib/api/fetcher';
import { TENANT_API_ENDPOINTS } from '@/config/constants';
import { getSession } from '@/lib/auth/session';
import type { ActionResult } from '@/types/api.types';
import type { SurveyImpact } from '@/types';

/**
 * The play's saved launches (workflow steps, schedules) that the draft survey
 * would leave unable to start. Read-only: the play form asks for their answers.
 */
export async function checkSurveyImpact(
  namespace: string,
  play: string,
  survey: string
): Promise<ActionResult<SurveyImpact[]>> {
  try {
    const session = await getSession();
    if (!session.isAuthenticated) return { success: false, error: 'Not authenticated' };
    const base = TENANT_API_ENDPOINTS.entities('plays', namespace).split('?')[0];
    const response = await tenantApi.post<SurveyImpact[]>(
      `${base}/${encodeURIComponent(play)}/survey-impact?namespace=${encodeURIComponent(namespace)}`,
      { survey },
      { json: true }
    );
    return { success: true, data: response.res };
  } catch (error) {
    if (error instanceof Error && error.message.includes('NEXT_REDIRECT')) throw error;
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Could not check the survey change.',
    };
  }
}

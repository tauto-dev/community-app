/**
 * Entity-related server actions
 * Form submissions and mutations for tenant resources
 */

'use server';

import { redirect, RedirectType } from 'next/navigation';
import { revalidateTag } from '@/lib/cache/revalidate';
import { rootApi, tenantApi } from '@/lib/api/fetcher';
import { ROOT_API_ENDPOINTS, ROUTES, TENANT_API_ENDPOINTS } from '@/config/constants';
import { getSession } from '@/lib/auth/session';
import type { FormState } from '@/types/api.types';

/** A form's fields; a field sent several times (a multi-select) becomes an array. */
function formDataToBody(form: FormData): Record<string, FormDataEntryValue | FormDataEntryValue[]> {
  const body: Record<string, FormDataEntryValue | FormDataEntryValue[]> = {};
  for (const key of new Set(form.keys())) {
    const values = form.getAll(key);
    body[key] = values.length > 1 ? values : values[0]!;
  }
  return body;
}

type LegacyActionState = {
  success?: boolean;
  error: string | null;
  data?: unknown;
};

interface LegacyCreateEntityArgs {
  prevState: FormState | LegacyActionState;
  form: FormData;
  group: string;
  namespace: string;
}

interface LegacyUpdateEntityArgs extends LegacyCreateEntityArgs {
  name: string;
}

function isLegacyCreateEntityArgs(value: unknown): value is LegacyCreateEntityArgs {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const candidate = value as Partial<LegacyCreateEntityArgs>;
  return candidate.form instanceof FormData
    && typeof candidate.group === 'string'
    && typeof candidate.namespace === 'string';
}

function isLegacyUpdateEntityArgs(value: unknown): value is LegacyUpdateEntityArgs {
  if (!isLegacyCreateEntityArgs(value)) {
    return false;
  }

  return typeof (value as Partial<LegacyUpdateEntityArgs>).name === 'string';
}

/**
 * Create entity (Tenant API)
 */
export async function createEntity(
  args: LegacyCreateEntityArgs
): Promise<LegacyActionState>;
export async function createEntity(
  prevState: FormState,
  formData: FormData,
  entityType: string,
  namespace: string,
  customEndpoint?: string
): Promise<FormState>;
export async function createEntity(
  prevStateOrArgs: FormState | LegacyCreateEntityArgs,
  formData?: FormData,
  entityType?: string,
  namespace?: string,
  customEndpoint?: string
): Promise<FormState> {
  try {
    const session = await getSession();
    if (!session.isAuthenticated) {
      return { success: false, error: 'Not authenticated' };
    }

    const resolvedFormData = isLegacyCreateEntityArgs(prevStateOrArgs)
      ? prevStateOrArgs.form
      : formData;
    const resolvedEntityType = isLegacyCreateEntityArgs(prevStateOrArgs)
      ? prevStateOrArgs.group
      : entityType;
    const resolvedNamespace = isLegacyCreateEntityArgs(prevStateOrArgs)
      ? prevStateOrArgs.namespace
      : namespace;

    if (!(resolvedFormData instanceof FormData) || !resolvedEntityType || !resolvedNamespace) {
      return {
        success: false,
        error: 'Could not create the resource — required form data is missing. Please fill in all required fields and try again.',
      };
    }

    const endpoint = customEndpoint || TENANT_API_ENDPOINTS.entities(resolvedEntityType, resolvedNamespace);
    const body = formDataToBody(resolvedFormData);
    
    const response = await tenantApi.post(endpoint, body);
    
    if (response.error) {
      return {
        success: false,
        error: response.error,
        message: response.message,
      };
    }
    
    // Revalidate cache
    revalidateTag(resolvedEntityType);
    
    return { success: true, error: null };
    
  } catch (error) {
    if (error instanceof Error && error.message.includes('NEXT_REDIRECT')) {
      throw error;
    }
    
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Something went wrong while creating the resource. Please try again.',
    };
  }
}

/**
 * Update entity (Tenant API)
 */
export async function updateEntity(
  args: LegacyUpdateEntityArgs
): Promise<LegacyActionState>;
export async function updateEntity(
  prevState: FormState,
  formData: FormData,
  entityType: string,
  namespace: string,
  entityName: string,
  customEndpoint?: string
): Promise<FormState<{ renamedTo: string }>>;
export async function updateEntity(
  prevStateOrArgs: FormState | LegacyUpdateEntityArgs,
  formData?: FormData,
  entityType?: string,
  namespace?: string,
  entityName?: string,
  customEndpoint?: string
): Promise<FormState> {
  try {
    const session = await getSession();
    if (!session.isAuthenticated) {
      return { success: false, error: 'Not authenticated' };
    }

    const resolvedFormData = isLegacyUpdateEntityArgs(prevStateOrArgs)
      ? prevStateOrArgs.form
      : formData;
    const resolvedEntityType = isLegacyUpdateEntityArgs(prevStateOrArgs)
      ? prevStateOrArgs.group
      : entityType;
    const resolvedNamespace = isLegacyUpdateEntityArgs(prevStateOrArgs)
      ? prevStateOrArgs.namespace
      : namespace;
    const resolvedEntityName = isLegacyUpdateEntityArgs(prevStateOrArgs)
      ? prevStateOrArgs.name
      : entityName;

    if (!(resolvedFormData instanceof FormData) || !resolvedEntityType || !resolvedNamespace || !resolvedEntityName) {
      return {
        success: false,
        error: 'Could not update the resource — required form data is missing. Please fill in all required fields and try again.',
      };
    }

    const endpoint = customEndpoint || TENANT_API_ENDPOINTS.entity(resolvedEntityType, resolvedNamespace, resolvedEntityName);
    const body = formDataToBody(resolvedFormData);

    const response = await tenantApi.post(endpoint, body);

    if (response.error) {
      return {
        success: false,
        error: response.error,
        message: response.message,
      };
    }

    // Revalidate cache
    revalidateTag(resolvedEntityType);

    // A rename makes the current route (still keyed on the old name) 404 as
    // soon as this action returns and Next refetches it — redirect from here
    // instead of leaving the client to race that refetch with its own nav.
    // `replace` so the dead old-name URL doesn't sit in history — otherwise
    // browser back lands straight back on it and 404s.
    const submittedName = typeof body.name === 'string' ? body.name : undefined;
    const renamedTo = submittedName && submittedName !== resolvedEntityName ? submittedName : undefined;

    if (renamedTo) {
      redirect(ROUTES.entityGet(resolvedNamespace, resolvedEntityType, renamedTo), RedirectType.replace);
    }

    return { success: true, error: null };

  } catch (error) {
    if (error instanceof Error && error.message.includes('NEXT_REDIRECT')) {
      throw error;
    }

    return {
      success: false,
      error: error instanceof Error ? error.message : 'Something went wrong while updating the resource. Please try again.',
    };
  }
}

/**
 * Bulk delete entities by name (Tenant API)
 * Sends a single DELETE /bulk request with a JSON body.
 * Returns the list of successfully deleted names and any per-item errors.
 */
export async function bulkDeleteEntities(
  entityType: string,
  namespace: string,
  names: string[]
): Promise<FormState & { deleted?: string[]; errors?: Record<string, string> }> {
  try {
    const session = await getSession();
    if (!session.isAuthenticated) {
      return { success: false, error: 'Not authenticated', deleted: [], errors: {} };
    }

    const isInvitations = entityType === 'invitations';
    const endpoint = isInvitations
      ? ROOT_API_ENDPOINTS.INVITATIONS_BULK_DELETE
      : TENANT_API_ENDPOINTS.bulkDelete(entityType, namespace);
    const client = isInvitations ? rootApi : tenantApi;

    const response = await client.delete<{ deleted: string[]; errors: Record<string, string> }>(
      endpoint,
      { body: { names }, json: true }
    );

    // Revalidate cache
    revalidateTag(entityType);

    const hasErrors = response.res?.errors && Object.keys(response.res.errors).length > 0;

    return {
      success: !hasErrors,
      error: hasErrors ? 'Some items could not be deleted.' : null,
      deleted: response.res?.deleted ?? [],
      errors: response.res?.errors ?? {},
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Could not delete the selected resources.',
      deleted: [],
      errors: {},
    };
  }
}

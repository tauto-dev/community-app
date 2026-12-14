'use client';

import { useActionState } from 'react';
import { useForm, type UseFormInput } from '@mantine/form';
import { useFormNotification } from '@/hooks/useFormNotification';
import { createEntity, updateEntity } from '@/server/actions/entity.actions';
import { ROUTES } from '@/config/constants';

const INITIAL_STATE = { success: false, error: '' };

interface UseEntityFormOptions<T extends Record<string, any>> {
  /** Mantine useForm config (initialValues, validate, etc.) */
  formConfig: UseFormInput<T>;
  /** Entity group name used in API calls, e.g. "hosts", "projects" */
  group: string;
  /** Current namespace */
  namespace: string;
  /** Entity name for update operations */
  entityName?: string;
  /** Initial data — when present, form is in update mode */
  initialData?: Record<string, any>;
  /** Display label for notifications, e.g. "Host", "Project" */
  entityLabel: string;
  /** Redirect path after success */
  redirectTo: string;
}

export function useEntityForm<T extends Record<string, any>>({
  formConfig,
  group,
  namespace,
  entityName,
  initialData,
  entityLabel,
  redirectTo,
}: UseEntityFormOptions<T>) {
  const isUpdateForm = !!initialData;
  const form = useForm(formConfig);

  const [createState, createFormAction] = useActionState(
    (prevState: { success?: boolean; error: string | null }, formData: FormData) =>
      createEntity({
        prevState,
        form: formData,
        group,
        namespace,
      }),
    INITIAL_STATE
  );

  const [updateState, updateFormAction] = useActionState(
    (prevState: { success?: boolean; error: string | null }, formData: FormData) =>
      updateEntity({
        prevState,
        form: formData,
        group,
        namespace,
        name: entityName || '',
      }),
    INITIAL_STATE
  );

  const formAction = isUpdateForm ? updateFormAction : createFormAction;
  const formState = isUpdateForm ? updateState : createState;

  // A successful rename changes the resource's URL — redirect there instead
  // of the default target so a modal update doesn't land back on a now-stale
  // (404ing) `get/[oldName]` page via router.back().
  const renamedTo = isUpdateForm ? (updateState as { data?: { renamedTo?: string } })?.data?.renamedTo : undefined;

  useFormNotification(formState, {
    entity: entityLabel,
    action: isUpdateForm ? 'updated' : 'created',
    redirectTo: renamedTo ? ROUTES.entityGet(namespace, group, renamedTo) : redirectTo,
    forceRedirect: !!renamedTo,
  });

  return {
    form,
    formAction,
    formState,
    isUpdateForm,
  };
}

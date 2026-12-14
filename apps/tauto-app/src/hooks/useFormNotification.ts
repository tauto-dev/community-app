/**
 * Hook to display toast notifications from form state changes.
 *
 * Works with `useActionState` server actions that return `{ success, error }`.
 * Shows error toasts on failure, and success toasts + optional navigation on success.
 *
 * Automatically detects if the form is inside an intercepted-route modal
 * (via ModalSizeContext) and uses `router.back()` to close the modal,
 * falling back to `router.push()` for standalone pages.
 *
 * Usage:
 *   const [state, action] = useActionState(myServerAction, initialState);
 *   useFormNotification(state, {
 *     entity: 'Host',
 *     action: 'created',
 *     redirectTo: `/core/${namespace}/hosts`,
 *   });
 */

'use client';

import { useEffect, useRef } from 'react';
import { toast } from '@/lib/notifications';
import { useSuccessNavigation } from './useSuccessNavigation';

interface FormNotificationOptions {
  /** Entity display name, e.g. "Host", "Project" */
  entity: string;
  /** Past-tense verb, e.g. "created", "updated" */
  action: 'created' | 'updated';
  /** Path to navigate to on success (client-side). If omitted, no navigation. */
  redirectTo?: string;
  /**
   * Navigate to `redirectTo` even when the form is inside an
   * intercepted-route modal (which otherwise just closes via
   * `router.back()`). For successes that start a follow-up flow rather
   * than returning to the list behind the modal.
   */
  forceRedirect?: boolean;
}

interface FormStateShape {
  success?: boolean;
  error?: string | null;
}

/**
 * Watches a `useActionState` result and fires toast notifications on changes.
 */
export function useFormNotification(
  state: FormStateShape | { error: string } | null | undefined,
  options: FormNotificationOptions,
) {
  const navigate = useSuccessNavigation();
  const hasNotified = useRef(false);
  const prevStateRef = useRef(state);

  useEffect(() => {
    // Skip initial mount / empty state
    if (!state) return;

    // Reset guard when state reference changes (new server-action response)
    if (prevStateRef.current !== state) {
      hasNotified.current = false;
      prevStateRef.current = state;
    }

    if (hasNotified.current) return;

    const error =
      typeof state.error === 'string' && state.error.length > 0
        ? state.error
        : null;

    const success = 'success' in state && state.success === true;

    if (error) {
      hasNotified.current = true;
      toast.error({
        title: `${options.action === 'created' ? 'Creation' : 'Update'} failed`,
        message: error,
      });
    } else if (success) {
      hasNotified.current = true;
      toast.success({
        title: `${options.entity} ${options.action}`,
        message: `${options.entity} has been ${options.action} successfully.`,
      });

      navigate(options.redirectTo, options.forceRedirect);
    }
  }, [state, options.entity, options.action, options.redirectTo, options.forceRedirect, navigate]);
}

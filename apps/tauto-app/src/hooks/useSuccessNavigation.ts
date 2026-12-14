'use client';

import { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useModalClose, useModalSize } from '@/components/ui/layout/Modal';

/**
 * Modal-aware success navigation hook.
 *
 * Returns a stable `navigate(redirectTo?)` function that correctly handles
 * both intercepted-route modals and standalone pages:
 *
 * - Inside an intercepted-route modal (`ModalSizeContext` is present):
 *     router.back()  — closes the modal by popping the history entry, then
 *     router.refresh() — re-fetches server data in the parent segment.
 *     Pass `force: true` to navigate to `redirectTo` instead — for flows
 *     that must continue elsewhere (e.g. namespace creation → billing
 *     setup), where merely closing the modal would drop the next step.
 *
 * - Standalone page (no modal context):
 *     router.replace(redirectTo) + router.refresh()  — navigates to the
 *     target without adding the submitted-form state to the history stack.
 *     Falls back to router.refresh() when no redirectTo is provided.
 *
 * Used by:
 *   - useFormNotification (server-action forms via useActionState)
 *   - KubernetesClusterForm (manual async handler)
 *   - SSOForm (manual async handler)
 */
export function useSuccessNavigation() {
  const router = useRouter();
  const modalCtx = useModalSize();
  const closeModal = useModalClose();

  return useCallback(
    (redirectTo?: string, force = false) => {
      if (modalCtx && !(force && redirectTo)) {
        // Defer to the modal's own close handler rather than calling back()
        // directly: a deep-linked modal has no in-app entry to pop, and only
        // that handler knows where it should land instead.
        if (closeModal) {
          closeModal();
        } else {
          router.back();
        }
        router.refresh();
        return;
      }
      if (redirectTo) {
        // replace() keeps the submitted form (and, in a modal, the modal's
        // history entry) off the back stack. It already fetches a fresh
        // RSC payload for the target route, so a trailing refresh() here
        // would race it — refresh() re-fetches the route we're leaving,
        // which after a rename now 404s, and that 404 can win the race.
        router.replace(redirectTo);
        return;
      }
      router.refresh();
    },
    [router, modalCtx, closeModal],
  );
}

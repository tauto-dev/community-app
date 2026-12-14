"use client";

import { useEffect } from "react";

type StartViewTransition = NonNullable<Document["startViewTransition"]>;
type StartViewTransitionArg = Parameters<StartViewTransition>[0];
type StartViewTransitionResult = ReturnType<StartViewTransition>;

type DocumentWithViewTransition = Document & {
  startViewTransition?: StartViewTransition;
};

/**
 * Patches `document.startViewTransition` to:
 * 1. Skip when the document is hidden (prevents InvalidStateError)
 * 2. Only run the morph animation for namespace switches (flagged via
 *    `document.documentElement.dataset.nsSwitch`). All other navigations
 *    still update the DOM but skip the visual transition.
 * 3. Swallow abort/timeout rejections — navigation completes regardless.
 *
 * Mount once in the root layout alongside <ViewTransitions>.
 */
export default function SafeViewTransitions() {
  useEffect(() => {
    const doc = document as DocumentWithViewTransition;
    if (typeof document === "undefined" || !doc.startViewTransition) return;

    const original = doc.startViewTransition.bind(doc);

    /** Run the DOM-update callback without any visual transition. */
    function skipTransition(
      callbackOrInit?: StartViewTransitionArg
    ): StartViewTransitionResult {
      if (typeof callbackOrInit === "function") {
        callbackOrInit();
      } else if (callbackOrInit && typeof callbackOrInit.update === "function") {
        callbackOrInit.update();
      }
      const done = Promise.resolve();
      return {
        finished: done,
        ready: done,
        updateCallbackDone: done,
        skipTransition: () => {},
      } as StartViewTransitionResult;
    }

    doc.startViewTransition = function safeStartViewTransition(
      callbackOrInit?: StartViewTransitionArg
    ): StartViewTransitionResult {
      // Hidden tab — browser would throw InvalidStateError
      if (document.visibilityState === "hidden") {
        return skipTransition(callbackOrInit);
      }

      // Only animate for namespace switches (flag set synchronously before router.push)
      const isNsSwitch = doc.documentElement.dataset.nsSwitch === "true";
      delete doc.documentElement.dataset.nsSwitch;

      if (!isNsSwitch) {
        return skipTransition(callbackOrInit);
      }

      // Chrome aborts the transition (TimeoutError) when the route takes >~4s
      // to render. Navigation still completes, so drop the rejections that
      // next-view-transitions leaves unhandled.
      const transition = original(callbackOrInit);
      const ignore = () => {};
      transition.ready.catch(ignore);
      transition.finished.catch(ignore);
      transition.updateCallbackDone.catch(ignore);
      return transition;
    };

    return () => {
      doc.startViewTransition = original;
    };
  }, []);

  return null;
}

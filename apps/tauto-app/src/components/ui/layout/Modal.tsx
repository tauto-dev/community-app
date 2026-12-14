'use client'

import { usePathname, useRouter } from 'next/navigation'
import { Modal, Text } from '@mantine/core'
import { ReactNode, createContext, useCallback, useContext, useMemo, useState } from 'react'

type ModalSize = string | number | undefined;

type ModalSizeContextValue = {
  requestAtLeast: (size: ModalSize) => void;
  reset: () => void;
};

function handleWheel(e: React.WheelEvent<HTMLDivElement>) {
  // Prevent scroll event from bubbling to the page behind
  e.stopPropagation()
}

const ModalSizeContext = createContext<ModalSizeContextValue | null>(null);

/** Close handler of the enclosing ModalLayout — null when rendered outside a modal. */
const ModalCloseContext = createContext<(() => void) | null>(null);

export function useModalClose() {
  return useContext(ModalCloseContext);
}

const ORDERED_SIZES = ['xs', 'sm', 'md', 'lg', 'xl'] as const;
function maxMantineSize(a: string, b: string): string {
  const ia = ORDERED_SIZES.indexOf(a as any);
  const ib = ORDERED_SIZES.indexOf(b as any);
  if (ia === -1 || ib === -1) return b;
  return ia >= ib ? a : b;
}

export function useModalSize() {
  return useContext(ModalSizeContext);
}

export default function ModalLayout({
  children,
  size,
  title,
  fallbackHref,
  preferFallback = false,
  fullScreen = false,
}: {
  children: ReactNode;
  size?: string;
  title?: string;
  fallbackHref?: string;
  /** Close via `fallbackHref` instead of `back()` — for deep-linked modals. */
  preferFallback?: boolean;
  fullScreen?: boolean;
}) {
  const router = useRouter()
  const pathname = usePathname()
  const [isOpen] = useState(true)

  const [overrideSize, setOverrideSize] = useState<ModalSize>(undefined);

  const defaultSize = size;
  const effectiveSize = overrideSize ?? defaultSize;

  const requestAtLeast = useCallback(
    (next: ModalSize) => {
      if (next === undefined) return;
      // If the modal is already explicitly large or auto-sized, don't force it.
      if (typeof defaultSize === 'string' && typeof next === 'string') {
        if (defaultSize === 'auto') return;
        if (ORDERED_SIZES.includes(defaultSize as any)) {
          const max = maxMantineSize(defaultSize, next);
          setOverrideSize(max);
          return;
        }
      }
      setOverrideSize(next);
    },
    [defaultSize]
  );

  const reset = useCallback(() => setOverrideSize(undefined), []);

  const ctx = useMemo(() => ({ requestAtLeast, reset }), [requestAtLeast, reset]);

  const handleClose = useCallback(() => {
    // Set when this modal came from a full document load (a deep link), where
    // the entry `back()` would pop is outside the app entirely.
    if (preferFallback && fallbackHref) {
      router.replace(fallbackHref)
      return
    }

    // An intercepted modal only dismisses via `router.back()` — a sibling-path
    // `router.replace()` changes the URL but leaves the `@modal` parallel slot
    // mounted. `back()` is made safe by the edit button opening the modal with
    // `replace` (see UpdateButton): after a rename the entry `back()` lands on
    // is the list, not a now-404ing `get/[oldName]` that wedges the router.
    if (typeof window !== 'undefined' && window.history.length > 1) {
      router.back()
      return
    }

    // Only reached when this modal is the first history entry (deep link / hard
    // load). `back()` would leave the app — go to an explicit fallback, else
    // the underlying list route derived by stripping the intercepted
    // `/(get|update)/[name]`, `/create`, `/edit`, or `/[id]/edit` segment.
    const derived = pathname?.replace(/\/(?:get|update)\/[^/]+$|\/create$|\/(?:[^/]+\/)?edit$/, '')
    const safeHref = fallbackHref ?? (derived && derived !== pathname ? derived : undefined)

    if (safeHref) {
      router.replace(safeHref)
      return
    }

    router.back()
  }, [router, fallbackHref, preferFallback, pathname])

  return (
    <ModalSizeContext.Provider value={ctx}>
      <ModalCloseContext.Provider value={handleClose}>
      <Modal
        opened={isOpen}
        size={effectiveSize}
        fullScreen={fullScreen}
        onClose={handleClose}
        title={
          title ? (
            <Text component="span" size="xl" fw={700}>
              {title}
            </Text>
          ) : undefined
        }
        centered={!fullScreen}
        lockScroll
        styles={{
          // Single scroll container: Mantine's content is a scroller by default,
          // which would nest with the body scroller and push the sticky form
          // footer below the visible edge.
          content: { display: 'flex', flexDirection: 'column', overflow: 'hidden' },
        }}
        classNames={{
          body: 'flex-1 min-h-0 overflow-y-auto',
        }}
        onWheel={handleWheel}
      >
        {children}
      </Modal>
      </ModalCloseContext.Provider>
    </ModalSizeContext.Provider>
  )
}

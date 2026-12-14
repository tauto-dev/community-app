/**
 * The branching here decides whether a successful form closes a modal or
 * navigates away — get it wrong and either the modal never closes or a
 * multi-step flow (namespace creation -> billing setup) silently dead-ends.
 */
import { renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const router = { back: vi.fn(), refresh: vi.fn(), replace: vi.fn() };
vi.mock('next/navigation', () => ({ useRouter: () => router }));

const useModalSize = vi.fn<() => string | undefined>();
const useModalClose = vi.fn<() => (() => void) | null>();
vi.mock('@/components/ui/layout/Modal', () => ({
  useModalSize: () => useModalSize(),
  useModalClose: () => useModalClose(),
}));

const { useSuccessNavigation } = await import('./useSuccessNavigation');

function renderNavigate() {
  const wrapper = ({ children }: { children: ReactNode }) => children;
  return renderHook(() => useSuccessNavigation(), { wrapper }).result;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('inside an intercepted-route modal', () => {
  const closeModal = vi.fn();

  beforeEach(() => {
    useModalSize.mockReturnValue('md');
    useModalClose.mockReturnValue(closeModal);
  });

  it('closes the modal and refreshes the parent segment', () => {
    renderNavigate().current('/core/ns/hosts');

    expect(closeModal).toHaveBeenCalledOnce();
    expect(router.refresh).toHaveBeenCalledOnce();
    expect(router.replace).not.toHaveBeenCalled();
  });

  it('closes the modal even with no redirect target', () => {
    renderNavigate().current();

    expect(closeModal).toHaveBeenCalledOnce();
    expect(router.replace).not.toHaveBeenCalled();
  });

  it('navigates instead when force is set with a target', () => {
    renderNavigate().current('/core/ns/billing', true);

    expect(router.replace).toHaveBeenCalledWith('/core/ns/billing');
    expect(closeModal).not.toHaveBeenCalled();
    expect(router.back).not.toHaveBeenCalled();
  });

  it('still closes the modal when force is set without a target', () => {
    // force alone has nowhere to go, so the modal-close path must win rather
    // than falling through to a bare refresh.
    renderNavigate().current(undefined, true);

    expect(closeModal).toHaveBeenCalledOnce();
    expect(router.replace).not.toHaveBeenCalled();
  });

  it('falls back to back() when the modal exposes no close handler', () => {
    // The close handler knows where a deep-linked modal should land; without
    // one, popping the entry is the best available behaviour.
    useModalClose.mockReturnValue(null);

    renderNavigate().current('/core/ns/hosts');

    expect(router.back).toHaveBeenCalledOnce();
    expect(router.refresh).toHaveBeenCalledOnce();
  });
});

describe('on a standalone page', () => {
  beforeEach(() => {
    useModalSize.mockReturnValue(undefined);
    useModalClose.mockReturnValue(null);
  });

  it('replaces rather than pushes, keeping the submitted form off the back stack', () => {
    renderNavigate().current('/core/ns/hosts');

    expect(router.replace).toHaveBeenCalledWith('/core/ns/hosts');
    expect(router.back).not.toHaveBeenCalled();
  });

  it('does not refresh after replace', () => {
    // replace() already fetches a fresh RSC payload for the target. A trailing
    // refresh() re-fetches the route being left, which after a rename 404s —
    // and that 404 can win the race.
    renderNavigate().current('/core/ns/hosts');

    expect(router.refresh).not.toHaveBeenCalled();
  });

  it('refreshes in place when no redirect target is given', () => {
    renderNavigate().current();

    expect(router.refresh).toHaveBeenCalledOnce();
    expect(router.replace).not.toHaveBeenCalled();
  });
});

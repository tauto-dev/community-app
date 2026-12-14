'use client';

import Link from 'next/link';
import { Alert, Button, Group } from '@mantine/core';
import type { ReactNode } from 'react';
import { HiOutlineCheck, HiOutlineExclamationCircle } from 'react-icons/hi';
import { SubmitButton } from '@/components/ui/buttons/SubmitButton';
import { useModalClose, useModalSize } from '@/components/ui/layout/Modal';
import { cn } from '@/lib/theme/utils';

export interface FormActionsProps {
  /** Primary action label, e.g. "Create Host" / "Update Host" */
  submitLabel?: ReactNode;
  /** Label shown while the server action is pending, e.g. "Creating…" */
  pendingText?: string;
  /** Icon for the default submit button. @default <HiOutlineCheck size={18} /> */
  submitIcon?: ReactNode;
  /** Cancel destination when rendered outside a modal (usually the list route). */
  cancelHref?: string;
  /** Server error to surface inside the sticky bar so it is always visible. */
  error?: string | null;
  /** Left-aligned secondary action slot, e.g. a "Test Connection" button. */
  secondary?: ReactNode;
  /** Replaces the default SubmitButton for forms that submit via onClick. */
  children?: ReactNode;
  /** Disable the default SubmitButton, e.g. while a field has a blocking validation error. */
  submitDisabled?: boolean;
}

/**
 * Sticky form action bar — must be the LAST direct child of the `<form>`,
 * outside any `<Stack>`. Sticks to the bottom of the nearest scroll container
 * (modal body or the AppShell content area); on short forms it rests in flow.
 *
 * In a modal it bleeds edge-to-edge over the modal body padding and its
 * Cancel button reuses the modal close behavior; on full pages Cancel renders
 * only when `cancelHref` is provided.
 */
export function FormActions({
  submitLabel,
  pendingText,
  submitIcon,
  cancelHref,
  error,
  secondary,
  children,
  submitDisabled,
}: FormActionsProps) {
  const inModal = useModalSize() !== null;
  const modalClose = useModalClose();

  const cancelButton =
    inModal && modalClose ? (
      <Button variant="default" size="md" onClick={modalClose}>
        Cancel
      </Button>
    ) : cancelHref ? (
      <Button variant="default" size="md" component={Link} href={cancelHref}>
        Cancel
      </Button>
    ) : null;

  return (
    <div
      className={cn(
        'sticky z-10 mt-2 px-4 py-3',
        inModal
          ? // Bleed over the modal body padding and stick flush to its bottom edge.
            cn(
              'border-t border-line bg-surface',
              'shadow-[0_-2px_8px_-4px_rgba(0,0,0,0.08)] dark:shadow-[0_-2px_8px_-4px_rgba(0,0,0,0.4)]',
              'bottom-[calc(-1*var(--mb-padding,var(--mantine-spacing-md)))] -mx-[var(--mb-padding,var(--mantine-spacing-md))] -mb-[var(--mb-padding,var(--mantine-spacing-md))] rounded-b-md'
            )
          : // The window scrolls (AppFrame): stay above the fixed footer.
            'bottom-[var(--app-shell-footer-offset,0px)]'
      )}
    >
      {error && (
        <Alert
          color="red"
          variant="light"
          className="mb-3"
          icon={<HiOutlineExclamationCircle />}
        >
          {error}
        </Alert>
      )}
      <Group justify={secondary ? 'space-between' : 'center'} gap="sm">
        {secondary}
        <Group gap="sm">
          {cancelButton}
          {children ?? (
            <SubmitButton
              leftSection={submitIcon ?? <HiOutlineCheck size={18} />}
              pendingText={pendingText}
              disabled={submitDisabled}
            >
              {submitLabel}
            </SubmitButton>
          )}
        </Group>
      </Group>
    </div>
  );
}

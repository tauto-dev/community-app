/**
 * Centralized notification utility
 *
 * Provides typed toast helpers and an ActionResult handler
 * so every consumer shares the same defaults (colors, autoClose, etc.)
 * without importing @mantine/notifications directly.
 *
 * Usage:
 *   import { toast, notifyActionResult } from '@/lib/notifications';
 *
 *   toast.success({ title: 'Done', message: 'Item created.' });
 *   toast.error({ title: 'Oops', message: 'Something broke.' });
 *
 *   const ok = notifyActionResult(result, {
 *     successTitle: 'Deleted',
 *     successMessage: `${name} removed.`,
 *     errorTitle: 'Delete failed',
 *   });
 *   if (ok) redirect();
 */

import { notifications } from '@mantine/notifications';
import type { ActionResult } from '@/types/api.types';
import { createElement, type ReactNode } from 'react';
import {
  HiOutlineCheckCircle,
  HiOutlineXCircle,
  HiOutlineInformationCircle,
  HiOutlineExclamation,
} from 'react-icons/hi';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface ToastOptions {
  title: string;
  message: ReactNode;
}

// ---------------------------------------------------------------------------
// Low-level toast helpers
// ---------------------------------------------------------------------------

const icon = (Icon: typeof HiOutlineCheckCircle) =>
  createElement(Icon, { size: 20 });

export const toast = {
  success({ title, message }: ToastOptions) {
    notifications.show({
      title,
      message,
      color: 'teal',
      icon: icon(HiOutlineCheckCircle),
      withBorder: true,
    });
  },

  error({ title, message }: ToastOptions) {
    notifications.show({
      title,
      message,
      color: 'red',
      icon: icon(HiOutlineXCircle),
      withBorder: true,
      autoClose: 8000,
    });
  },

  info({ title, message }: ToastOptions) {
    notifications.show({
      title,
      message,
      color: 'blue',
      icon: icon(HiOutlineInformationCircle),
      withBorder: true,
    });
  },

  warning({ title, message }: ToastOptions) {
    notifications.show({
      title,
      message,
      color: 'yellow',
      icon: icon(HiOutlineExclamation),
      withBorder: true,
      autoClose: 8000,
    });
  },
} as const;

// ---------------------------------------------------------------------------
// ActionResult helper
// ---------------------------------------------------------------------------

interface ActionResultNotifyOptions {
  /** Notification title shown on success */
  successTitle: string;
  /** Notification body shown on success */
  successMessage: ReactNode;
  /** Notification title shown on failure */
  errorTitle: string;
  /** Fallback body when `result.error` is undefined */
  errorMessage?: string;
}

/**
 * Show a success or error toast based on an `ActionResult`.
 *
 * @returns `result.success` so callers can branch on it:
 * ```ts
 * if (notifyActionResult(result, opts)) {
 *   redirect('/somewhere');
 * }
 * ```
 */
export function notifyActionResult(
  result: ActionResult,
  options: ActionResultNotifyOptions,
): boolean {
  if (result.success) {
    toast.success({
      title: options.successTitle,
      message: options.successMessage,
    });
  } else {
    toast.error({
      title: options.errorTitle,
      message:
        result.error ??
        options.errorMessage ??
        'An unexpected error occurred. Please try again or contact support if the problem persists.',
    });
  }
  return result.success;
}

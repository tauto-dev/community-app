'use client';

import { Button, ButtonProps } from '@mantine/core';
import { useFormStatus } from 'react-dom';
import { ReactNode } from 'react';

interface SubmitButtonProps extends Omit<ButtonProps, 'type' | 'loading' | 'disabled'> {
  children: ReactNode;
  pendingText?: string;
  /** Disable submit regardless of pending state, e.g. while form has a blocking validation error. */
  disabled?: boolean;
}

/**
 * Form submit button that automatically shows a spinner and disables
 * while the parent `<form action={…}>` server action is pending.
 * Must be rendered inside a `<form>` that uses a server action.
 *
 * Filled with the theme's signal colour (base-coloured label), like every primary button.
 */
export function SubmitButton({ children, pendingText, className, disabled, ...props }: SubmitButtonProps) {
  const { pending } = useFormStatus();

  return (
    <Button
      type="submit"
      loading={pending}
      disabled={pending || disabled}
      color="violet"
      size="md"
      className={className}
      {...props}
    >
      {pending && pendingText ? pendingText : children}
    </Button>
  );
}

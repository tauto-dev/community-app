import { Alert } from '@mantine/core';

/** Shown for a dead invite or reset link, and no form. */
export function LinkNoLongerValid({ message }: { message?: string }) {
  return (
    <Alert color="red" role="alert">
      {message ?? 'This link is no longer valid. Ask your administrator for a new one.'}
    </Alert>
  );
}

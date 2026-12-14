import { Alert, Button, Stack } from '@mantine/core';
import { HiOutlineArrowLeft } from 'react-icons/hi';

/** Community, registration closed: an email with no account cannot sign up here. */
export function RegistrationClosed({ onBack }: { onBack: () => void }) {
  return (
    <Stack gap="sm">
      <Alert color="yellow" role="alert">
        There is no account for this email, and registration is closed on this instance. Ask your administrator to
        invite you.
      </Alert>
      <Button variant="subtle" color="gray" size="xs" leftSection={<HiOutlineArrowLeft size={14} />} onClick={onBack}>
        Use a different email
      </Button>
    </Stack>
  );
}

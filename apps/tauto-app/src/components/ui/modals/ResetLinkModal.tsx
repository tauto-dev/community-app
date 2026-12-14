'use client';

import { useState } from 'react';
import { Alert, Button, Group, Modal, Stack, Text, TextInput } from '@mantine/core';
import { CopyLinkButton } from '@/components/ui/buttons/CopyLinkButton';
import { createPasswordResetLinkAction } from '@/server/actions/password-reset-link.actions';
import { formatDateTimeUTC } from '@/lib/utils/helpers';

type State =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'ready'; url: string; expiresAt: string }
  | { status: 'error'; error: string };

/**
 * Generating a link revokes the previous one, so nothing is created on open:
 * only the button calls the action. The link is shown, never logged or toasted.
 */
export default function ResetLinkModal({
  opened,
  onClose,
  userId,
  userName,
}: {
  opened: boolean;
  onClose: () => void;
  userId: number;
  userName: string;
}) {
  const [state, setState] = useState<State>({ status: 'idle' });
  const [confirmingClose, setConfirmingClose] = useState(false);

  const generate = async () => {
    setState({ status: 'loading' });
    try {
      const res = await createPasswordResetLinkAction(userId);
      setState(
        res.success
          ? { status: 'ready', url: res.resetUrl, expiresAt: res.expiresAt }
          : { status: 'error', error: res.error },
      );
    } catch {
      setState({ status: 'error', error: 'Could not generate the link. Please try again.' });
    }
  };

  const close = () => {
    setState({ status: 'idle' });
    setConfirmingClose(false);
    onClose();
  };

  // The link is shown once and a new one revokes it: an accidental close (Escape,
  // a click outside, the X) asks first instead of dropping it.
  const requestClose = () => (state.status === 'ready' ? setConfirmingClose(true) : close());

  return (
    <Modal opened={opened} onClose={requestClose} title="Password reset link" centered>
      <Stack gap="md">
        {state.status !== 'ready' && (
          <>
            <Text size="sm">Generating a new link cancels any previous link for this user.</Text>
            <Group justify="flex-end">
              <Button onClick={generate} loading={state.status === 'loading'}>
                Generate link
              </Button>
            </Group>
          </>
        )}
        {state.status === 'error' && (
          <Alert color="red" role="alert">
            {state.error}
          </Alert>
        )}
        {state.status === 'ready' && (
          <>
            <Text size="sm">
              Send this link to {userName}. It lets them choose a new password and works once.
            </Text>
            <TextInput label="Reset link" value={state.url} readOnly onFocus={(e) => e.currentTarget.select()} />
            <Text size="xs" c="dimmed">
              Expires {formatDateTimeUTC(state.expiresAt)}
            </Text>
            {confirmingClose && (
              <Alert color="yellow" role="alert" title="Close without keeping the link?">
                <Text size="sm">
                  It will not be shown again. Generating a new one cancels this one.
                </Text>
                <Group mt="xs" gap="xs">
                  <Button size="xs" variant="default" onClick={() => setConfirmingClose(false)}>
                    Keep it open
                  </Button>
                  <Button size="xs" color="red" onClick={close}>
                    Close anyway
                  </Button>
                </Group>
              </Alert>
            )}
            <Group justify="flex-end">
              <CopyLinkButton value={state.url} />
              <Button variant="default" onClick={close}>
                Done
              </Button>
            </Group>
          </>
        )}
      </Stack>
    </Modal>
  );
}

'use client';

import { useState, useTransition } from 'react';
import { Button, Card, Group, Stack, Text, TextInput } from '@mantine/core';
import { updateWorkspaceNameAction } from '@/server/actions/branding.actions';
import { DISPLAY_NAME_MAX, type Branding } from '@/lib/branding';
import LogoField from './LogoField';

interface Props {
  namespace: string;
  branding: Branding;
  canWrite: boolean;
  writeDisabledReason?: string;
}

/** Workspace settings: display name + company logo. The API validates; this only hints. */
export default function WorkspaceBrandingCard({ namespace, branding, canWrite, writeDisabledReason }: Props) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const saveName = (formData: FormData) =>
    startTransition(async () => {
      const res = await updateWorkspaceNameAction(namespace, { success: false, error: null }, formData);
      setError(res.success ? null : (res.error ?? 'Could not save the workspace name'));
    });

  return (
    <Card withBorder radius="md" p="md" className="ws-card">
      <Stack gap="lg">
        <form action={saveName}>
          <Group align="flex-end" wrap="nowrap">
            <TextInput
              name="display_name"
              label="Workspace name"
              description={`Shown instead of "${namespace}". Leave empty to use it.`}
              defaultValue={branding.displayName ?? ''}
              maxLength={DISPLAY_NAME_MAX}
              disabled={!canWrite}
              style={{ flex: 1 }}
            />
            <Button type="submit" loading={pending} disabled={!canWrite}>
              Save
            </Button>
          </Group>
          {error && (
            <Text size="xs" c="red" role="alert" mt={6}>
              {error}
            </Text>
          )}
        </form>

        <LogoField namespace={namespace} branding={branding} canWrite={canWrite} />

        {!canWrite && (
          <Text size="xs" c="dimmed">
            {writeDisabledReason ?? 'You need admin permissions to change this.'}
          </Text>
        )}
      </Stack>
    </Card>
  );
}

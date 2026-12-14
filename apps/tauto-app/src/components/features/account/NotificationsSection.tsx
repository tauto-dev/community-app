'use client';

/**
 * Account page → Notifications: email me when a run I started ends a given
 * way. Saved on change; a failed save restores the previous choice. Scheduled
 * runs and namespace-wide alerts stay with the namespace's notification targets.
 */
import { useState, useTransition } from 'react';
import { Checkbox, Group, Stack, Text } from '@mantine/core';
import { toast } from '@/lib/notifications';
import { saveRunNotificationsAction, type RunOutcome } from '@/server/actions/preferences.actions';

const OUTCOMES: { value: RunOutcome; label: string }[] = [
  { value: 'failed', label: 'Failed' },
  { value: 'succeeded', label: 'Succeeded' },
  { value: 'cancelled', label: 'Cancelled' },
];

export interface NotificationsSectionProps {
  /** The outcomes saved on the account (empty: no personal emails). */
  saved: RunOutcome[];
}

export function NotificationsSection({ saved }: NotificationsSectionProps) {
  const [outcomes, setOutcomes] = useState<RunOutcome[]>(saved);
  const [pending, startSaving] = useTransition();

  const change = (values: string[]) => {
    const previous = outcomes;
    const next = values as RunOutcome[];
    setOutcomes(next);
    startSaving(async () => {
      const result = await saveRunNotificationsAction(next);
      if (!result.success) {
        setOutcomes(previous);
        toast.error({ title: 'Notification settings not saved', message: result.error ?? 'Please try again.' });
      }
    });
  };

  return (
    <Stack gap="xs">
      <Checkbox.Group
        value={outcomes}
        onChange={change}
        label="Email me when a run I started"
        description="Sent to your account email. Runs started by a schedule are not included."
      >
        <Group gap="lg" mt="xs">
          {OUTCOMES.map((o) => (
            <Checkbox key={o.value} value={o.value} label={o.label} disabled={pending} />
          ))}
        </Group>
      </Checkbox.Group>
      {outcomes.length === 0 && (
        <Text size="xs" c="dimmed">
          No personal emails. Namespace notifications are set per namespace, under Workspace.
        </Text>
      )}
    </Stack>
  );
}

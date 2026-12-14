"use client";

import { LocalTime } from "@/components/ui/data-display/LocalTime";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ActionIcon, Badge, Button, Group, Modal, Paper, Stack, Text, Tooltip } from "@mantine/core";
import { HiOutlineBell, HiOutlinePaperAirplane, HiOutlinePencil, HiOutlinePlus, HiOutlineTrash } from "react-icons/hi";
import { deleteNotification, saveNotification, testNotification } from "@/server/actions/notification.actions";
import { notifyActionResult } from "@/lib/notifications";
import type { ActionResult } from "@/types/api.types";
import type { NotificationInput, NotificationTarget } from "@/types";
import NotificationForm from "./NotificationForm";

const EVENT_COLOR: Record<string, string> = {
  failed: "red",
  succeeded: "teal",
  cancelled: "gray",
  approval_pending: "grape",
  drift: "yellow",
};

export default function NotificationsPanel({
  namespace,
  targets,
  plays,
  community = false,
}: {
  namespace: string;
  targets: NotificationTarget[];
  plays: string[];
  community?: boolean;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  // undefined = closed, null = new target, otherwise the target being edited
  const [editing, setEditing] = useState<NotificationTarget | null | undefined>(undefined);

  const act = async (
    request: () => Promise<ActionResult<null>>,
    title: string,
    message: string,
    errorTitle = `${title} failed`,
  ) => {
    setPending(true);
    try {
      const result = await request();
      const ok = notifyActionResult(result, { successTitle: title, successMessage: message, errorTitle });
      // Also on failure: a failed test send updates the target's delivery status.
      router.refresh();
      return ok;
    } finally {
      setPending(false);
    }
  };

  const save = async (body: NotificationInput) => {
    const existing = editing?.name;
    if (await act(() => saveNotification(namespace, body, existing), "Notification saved", body.name)) {
      setEditing(undefined);
    }
  };

  return (
    <Stack gap="md">
      <Group justify="space-between">
        <div>
          <Group gap="xs">
            <HiOutlineBell size={20} />
            <Text fw={600} size="lg">Run notifications</Text>
          </Group>
          <Text size="sm" c="dimmed">Tell a webhook, Slack or people by email when runs finish.</Text>
        </div>
        <Button leftSection={<HiOutlinePlus size={16} />} onClick={() => setEditing(null)}>
          Add notification
        </Button>
      </Group>

      {targets.length === 0 && (
        <Paper withBorder radius="md" p="lg">
          <Text size="sm" c="dimmed">No notifications yet. Runs finish silently.</Text>
        </Paper>
      )}

      {targets.map((t) => (
        <Paper key={t.name} withBorder radius="md" p="md">
          <Group justify="space-between" wrap="nowrap" align="flex-start">
            <Stack gap={4} style={{ minWidth: 0 }}>
              <Group gap="xs">
                <Text fw={600}>{t.name}</Text>
                <Badge variant="light">{t.type}</Badge>
                {!t.enabled && <Badge variant="light" color="gray">off</Badge>}
              </Group>
              <Text size="sm" c="dimmed" truncate>
                {t.type === "email" ? t.emails.join(", ") : t.url_host}
                {t.type === "webhook" && (t.has_secret ? " · signed" : " · unsigned")}
              </Text>
              <Group gap={6}>
                {t.events.map((e) => (
                  <Badge key={e} size="sm" variant="dot" color={EVENT_COLOR[e]}>{e}</Badge>
                ))}
                <Text size="xs" c="dimmed">{t.plays.length ? t.plays.join(", ") : "all plays"}</Text>
              </Group>
              <DeliveryStatus target={t} />
            </Stack>
            <Group gap={4} wrap="nowrap">
              <Tooltip label="Send a test">
                <ActionIcon
                  variant="subtle"
                  disabled={pending}
                  aria-label={`Send a test to ${t.name}`}
                  onClick={() => act(() => testNotification(namespace, t.name), "Test sent", `Check ${t.name}.`, "Test failed")}
                >
                  <HiOutlinePaperAirplane size={16} />
                </ActionIcon>
              </Tooltip>
              <Tooltip label="Edit">
                <ActionIcon variant="subtle" disabled={pending} aria-label={`Edit ${t.name}`} onClick={() => setEditing(t)}>
                  <HiOutlinePencil size={16} />
                </ActionIcon>
              </Tooltip>
              <Tooltip label="Remove">
                <ActionIcon
                  variant="subtle"
                  color="red"
                  disabled={pending}
                  aria-label={`Remove ${t.name}`}
                  onClick={() => act(() => deleteNotification(namespace, t.name), "Notification removed", t.name)}
                >
                  <HiOutlineTrash size={16} />
                </ActionIcon>
              </Tooltip>
            </Group>
          </Group>
        </Paper>
      ))}

      <Modal
        opened={editing !== undefined}
        onClose={() => setEditing(undefined)}
        title={editing ? `Edit ${editing.name}` : "Add a notification"}
        size="lg"
      >
        {editing !== undefined && (
          <NotificationForm
            community={community}
            key={editing?.name ?? "new"}
            initial={editing ?? undefined}
            plays={plays}
            pending={pending}
            onSubmit={save}
            onCancel={() => setEditing(undefined)}
          />
        )}
      </Modal>
    </Stack>
  );
}

/** The latest delivery to a target, so a failing webhook shows here and not only in logs. */
function DeliveryStatus({ target }: { target: NotificationTarget }) {
  if (!target.last_status) {
    return <Text size="xs" c="dimmed">Nothing sent yet</Text>;
  }
  const when = target.last_attempt_at ? <LocalTime value={target.last_attempt_at} /> : null;
  if (target.last_status === "sent") {
    return (
      <Group gap={6}>
        <Badge size="xs" color="green" variant="light">delivered</Badge>
        <Text size="xs" c="dimmed">{when}</Text>
      </Group>
    );
  }
  return (
    <Group gap={6} align="flex-start">
      <Badge size="xs" color="red" variant="light">delivery failed</Badge>
      <Text size="xs" c="red">
        {when}
        {target.last_error ? ` · ${target.last_error}` : ""}
      </Text>
    </Group>
  );
}

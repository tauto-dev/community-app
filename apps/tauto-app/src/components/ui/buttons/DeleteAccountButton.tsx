"use client";

import { useState } from "react";
import { Button, Group, Modal, PasswordInput, Stack, Text, TextInput } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { HiOutlineExclamation, HiOutlineTrash } from "react-icons/hi";
import { useTransition } from "react";
import { deleteAccountAction } from "@/server/actions/account.actions";

/**
 * Button with a confirmation modal to permanently delete the user's account.
 */
export default function DeleteAccountButton({ community = false }: { community?: boolean }) {
  const [opened, { open, close }] = useDisclosure(false);
  const [isPending, startTransition] = useTransition();
  const [confirmText, setConfirmText] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const canConfirm = confirmText === "DELETE" && (!community || password !== "");

  const handleDelete = () => {
    setError(null);
    startTransition(async () => {
      const result = await deleteAccountAction(community ? password : undefined);
      if (!result.success) {
        setError(result.error || "Could not delete your account. Please try again.");
      }
    });
  };

  const handleClose = () => {
    setConfirmText("");
    setPassword("");
    setError(null);
    close();
  };

  return (
    <>
      <Button
        onClick={open}
        variant="light"
        color="red"
        size="xs"
        leftSection={<HiOutlineTrash size={14} />}
      >
        Delete account
      </Button>

      <Modal
        opened={opened}
        onClose={handleClose}
        title={
          <Group gap="xs">
            <HiOutlineExclamation size={20} className="text-red-500" />
            <Text fw={600}>Delete your account</Text>
          </Group>
        }
        centered
        radius="md"
      >
        <Stack gap="md">
          <Text size="sm" c="dimmed">
            This action is <strong>permanent and cannot be undone</strong>. Your
            account, namespace memberships, role assignments, and pending
            invitations will be deleted. Resources you created (credentials,
            projects, etc.) will remain accessible to other namespace members.
          </Text>

          <Text size="sm" c="dimmed">
            Workspaces where you are the only member who can manage roles will have
            that access transferred to another member, so they are not left without
            an administrator.
          </Text>

          <TextInput
            label="Type DELETE to confirm"
            placeholder="DELETE"
            value={confirmText}
            onChange={(e) => setConfirmText(e.currentTarget.value)}
            error={community ? undefined : error}
          />

          {community && (
            <PasswordInput
              label="Current password"
              value={password}
              onChange={(e) => setPassword(e.currentTarget.value)}
              autoComplete="current-password"
              error={error}
            />
          )}

          <Group justify="flex-end" gap="xs">
            <Button variant="default" onClick={handleClose} disabled={isPending}>
              Cancel
            </Button>
            <Button
              color="red"
              onClick={handleDelete}
              disabled={!canConfirm || isPending}
              loading={isPending}
              leftSection={<HiOutlineTrash size={14} />}
            >
              {isPending ? "Deleting…" : "Delete my account"}
            </Button>
          </Group>
        </Stack>
      </Modal>
    </>
  );
}

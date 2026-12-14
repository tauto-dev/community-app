'use client';

import { useEffect, useState, useTransition } from 'react';
import { Alert, Button, Group, Loader, Modal, Stack, Text } from '@mantine/core';
import { HiOutlineExclamationCircle } from 'react-icons/hi';
import PermissionMatrix from '@/components/ui/forms/PermissionMatrix';
import type { PermissionsMap } from '@/components/ui/forms/permissions/types';
import { toast } from '@/lib/notifications';
import type { McpGrant } from '@/types/mcp.types';
import { getMcpGrantAction, updateMcpGrantAction } from '@/server/actions/mcp-consent.actions';
import { PERMISSION_DISPLAY_NAMES, permissionsMapToGranular } from '@/components/features/api-tokens/constants';

interface McpGrantModalProps {
  /** MCP connection (API token id) to edit; null closes the modal. */
  tokenId: number | null;
  onClose: () => void;
}

/** "Edit access" for an MCP connection: the consent matrix, capped by your role. */
export function McpGrantModal({ tokenId, onClose }: McpGrantModalProps) {
  const [grant, setGrant] = useState<McpGrant | null>(null);
  const [permissions, setPermissions] = useState<PermissionsMap>({});
  const [error, setError] = useState<string | null>(null);
  const [isSaving, startSaving] = useTransition();

  useEffect(() => {
    if (tokenId === null) return;
    let cancelled = false;
    setGrant(null);
    setError(null);
    getMcpGrantAction(tokenId).then((result) => {
      if (cancelled) return;
      if (result.grant) {
        setGrant(result.grant);
        setPermissions(result.grant.permissions);
      } else {
        setError(result.error ?? 'Could not load this connection.');
      }
    });
    return () => {
      cancelled = true;
    };
  }, [tokenId]);

  const granular = permissionsMapToGranular(permissions);
  const save = () => {
    if (tokenId === null) return;
    startSaving(async () => {
      const result = await updateMcpGrantAction(tokenId, granular);
      if (result.success) {
        toast.success({ title: 'Access updated', message: 'Applies on the assistant’s next call.' });
        onClose();
      } else {
        setError(result.error ?? 'Could not save access.');
      }
    });
  };

  return (
    <Modal opened={tokenId !== null} onClose={onClose} title={grant ? `Edit access · ${grant.name}` : 'Edit access'} size="xl" centered>
      {!grant && !error && (
        <Group justify="center" py="xl">
          <Loader size="sm" />
        </Group>
      )}
      {error && (
        <Alert color="red" variant="light" icon={<HiOutlineExclamationCircle size={16} />} mb="md">
          {error}
        </Alert>
      )}
      {grant && (
        <Stack gap="lg">
          <Text size="sm" c="dimmed">
            Works in <Text span fw={600}>{grant.namespaceName}</Text>. Only resources your role covers
            there are listed; levels above your role are greyed out.
          </Text>
          <PermissionMatrix
            endpoints={Object.keys(grant.allowedFlags)}
            value={permissions}
            onChange={setPermissions}
            disabled={isSaving}
            displayNames={PERMISSION_DISPLAY_NAMES}
            allowedFlags={grant.allowedFlags}
          />
          <div className="flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
            <Text size="xs" c="dimmed">The assistant keeps working; new limits apply on its next call.</Text>
            <Group gap="xs" justify="flex-end" wrap="nowrap">
              <Button variant="default" onClick={onClose} disabled={isSaving}>Cancel</Button>
              <Button onClick={save} loading={isSaving} disabled={Object.keys(granular).length === 0}>
                Save access
              </Button>
            </Group>
          </div>
        </Stack>
      )}
    </Modal>
  );
}

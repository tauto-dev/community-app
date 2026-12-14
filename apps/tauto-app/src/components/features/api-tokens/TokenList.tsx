/**
 * API Token List Component
 * Displays user's API tokens using the EntityTable pattern
 */

'use client';

import { useState, useTransition, useCallback, memo } from 'react';
import {
  Badge,
  Text,
  Stack,
  Alert,
  Button,
  Modal,
  Loader,
  Center,
  Group,
  ActionIcon,
  Tooltip,
} from '@mantine/core';
import { HiOutlineAdjustments, HiOutlineExclamationCircle, HiOutlineTrash } from 'react-icons/hi';
import { revokeTokenAction } from '@/server/actions/token.actions';
import { McpGrantModal } from '@/components/features/mcp/McpGrantModal';
import { toast } from '@/lib/notifications';
import type { APIToken } from '@/types/api-token.types';
import TableLayout from '@/components/ui/layout/Table';
import TableHeader from '@/components/ui/tables/Header';
import { CELL_COMPONENTS, COLUMNS, COLUMN_NAMES } from './columns';

interface TokenListProps {
  tokens: APIToken[];
  onTokenRevoked?: (tokenId: number) => void;
  isLoading?: boolean;
}


/**
 * Token row component using the Entity pattern
 */
const TokenRow = memo(function TokenRow({
  token,
  onRevokeClick,
  onEditAccessClick,
}: {
  token: APIToken;
  onRevokeClick: (token: APIToken) => void;
  /** MCP connections only: opens the per-namespace access editor. */
  onEditAccessClick: (token: APIToken) => void;
}) {
  const handleRevokeClick = useCallback(() => onRevokeClick(token), [onRevokeClick, token]);

  return (
    <tbody>
      <tr
        className="group border-b border-line hover:bg-brand-50/70 dark:hover:bg-brand-950/20 transition-colors duration-150"
      >
        {COLUMNS.map((key) => {
          const CellComponent = CELL_COMPONENTS[key];
          if (!CellComponent) return null;
          const value = token[key as keyof APIToken];
          return (
            <td key={key} className="px-6 py-4 text-sm font-normal text-content-primary">
              <CellComponent value={value} entity={token} />
            </td>
          );
        })}
        <td className="px-4 py-2 w-px whitespace-nowrap">
          <div className="relative flex justify-end items-center h-full w-[100px]">
            {/* Always in the page, so the keyboard reaches them (the row has
                nothing else to focus); shown on row hover or when focused. */}
            {token.is_active && (
              <Group
                gap="xs"
                wrap="nowrap"
                className="absolute right-0 bg-[color-mix(in_srgb,var(--bg-surface)_95%,transparent)] backdrop-blur-sm px-2 py-1 rounded-md shadow-sm border border-line/50 opacity-0 translate-x-2 transition duration-150 ease-out group-hover:opacity-100 group-hover:translate-x-0 focus-within:opacity-100 focus-within:translate-x-0"
              >
                {token.is_mcp && (
                  <Tooltip label="Edit access" withArrow position="top" openDelay={300}>
                    <ActionIcon
                      variant="subtle"
                      size="sm"
                      radius="sm"
                      onClick={() => onEditAccessClick(token)}
                      aria-label={`Edit access for ${token.name}`}
                    >
                      <HiOutlineAdjustments size={16} />
                    </ActionIcon>
                  </Tooltip>
                )}
                <Tooltip label="Revoke token" withArrow position="top" openDelay={300}>
                  <ActionIcon
                    variant="subtle"
                    color="red"
                    size="sm"
                    radius="sm"
                    onClick={handleRevokeClick}
                    aria-label="Revoke token"
                    className="transition-transform duration-150 hover:scale-110"
                  >
                    <HiOutlineTrash size={16} />
                  </ActionIcon>
                </Tooltip>
              </Group>
            )}
          </div>
        </td>
      </tr>
    </tbody>
  );
});

/**
 * Revoke confirmation modal
 */
function RevokeConfirmModal({
  token,
  isOpen,
  onClose,
  onConfirm,
  isPending,
}: {
  token: APIToken | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (tokenId: number) => void;
  isPending: boolean;
}) {
  if (!token) return null;

  return (
    <Modal opened={isOpen} onClose={onClose} title="Revoke API Token" centered>
      <Stack gap="md">
        <Alert icon={<HiOutlineExclamationCircle size={16} />} title={`Revoke "${token.name}"?`} color="red">
          Revoking this token will immediately stop it from working. Any applications or
          scripts using this token will no longer be able to access the API.
        </Alert>

        <div>
          <Text size="sm" fw={500}>
            Token: <Badge>{token.name}</Badge>
          </Text>
          <Text size="xs" c="dimmed" mt="xs">
            Last 8 characters: <code>{token.token_last_chars}</code>
          </Text>
        </div>

        <Group justify="flex-end">
          <Button variant="default" onClick={onClose} disabled={isPending}>
            Cancel
          </Button>
          <Button
            color="red"
            loading={isPending}
            onClick={() => onConfirm(token.id)}
          >
            Revoke Token
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}

/**
 * API Token List Component
 */
export function APITokenList({
  tokens,
  onTokenRevoked,
  isLoading = false,
}: TokenListProps) {
  const [selectedToken, setSelectedToken] = useState<APIToken | null>(null);
  const [showRevokeModal, setShowRevokeModal] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleRevokeClick = useCallback((token: APIToken) => {
    setSelectedToken(token);
    setShowRevokeModal(true);
  }, []);

  // MCP connections: per-namespace "Edit access" modal.
  const [editTokenId, setEditTokenId] = useState<number | null>(null);
  const handleEditAccessClick = useCallback((token: APIToken) => setEditTokenId(token.id), []);

  const handleRevokeConfirm = useCallback((tokenId: number) => {
    startTransition(async () => {
      try {
        const result = await revokeTokenAction(tokenId);
        if (result.success) {
          toast.success({
            title: 'Token revoked',
            message: 'The API token has been revoked successfully.',
          });
          onTokenRevoked?.(tokenId);
          setShowRevokeModal(false);
          setSelectedToken(null);
        } else {
          toast.error({
            title: 'Revoke failed',
            message: result.error ?? 'Could not revoke the token. Please try again.',
          });
        }
      } catch (error) {
        toast.error({
          title: 'Revoke failed',
          message: error instanceof Error ? error.message : 'Something went wrong while revoking the token. Please try again.',
        });
      }
    });
  }, [onTokenRevoked]);

  if (isLoading) {
    return (
      <Center py="xl">
        <Loader />
      </Center>
    );
  }

  if (tokens.length === 0) {
    return (
      <Alert icon={<HiOutlineExclamationCircle size={16} />} title="No API Tokens">
        You haven&apos;t created any API tokens yet.
      </Alert>
    );
  }

  return (
    <>
      <TableLayout>
        <TableHeader columns={[...COLUMN_NAMES, '']} columnsAltNames={[...COLUMN_NAMES, '']}>
          {tokens.map((token) => (
            <TokenRow
              key={token.id}
              token={token}
              onRevokeClick={handleRevokeClick}
              onEditAccessClick={handleEditAccessClick}
            />
          ))}
        </TableHeader>
      </TableLayout>

      <McpGrantModal tokenId={editTokenId} onClose={() => setEditTokenId(null)} />

      <RevokeConfirmModal
        token={selectedToken}
        isOpen={showRevokeModal}
        onClose={() => setShowRevokeModal(false)}
        onConfirm={handleRevokeConfirm}
        isPending={isPending}
      />
    </>
  );
}

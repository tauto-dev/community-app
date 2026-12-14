/**
 * API Tokens Section Component
 * Embeddable section for managing API tokens within the account page
 */

'use client';

import { useState } from 'react';
import { Stack, Text, Button, Paper } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { HiOutlinePlus } from 'react-icons/hi';
import { APITokenCreationForm, APITokenList } from '@/components/features/api-tokens';
import { TokenSafetyTips } from './TokenSafetyTips';
import type {
  APIToken,
  APITokenCreateResponse,
  NamespaceOption,
} from '@/types/api-token.types';
import { NewTokenModal } from './NewTokenModal';

interface APITokensSectionProps {
  initialTokens: APIToken[];
  namespaces: NamespaceOption[];
}

/**
 * API Tokens section for the account page
 */
export function APITokensSection({
  initialTokens,
  namespaces,
}: APITokensSectionProps) {
  const [tokens, setTokens] = useState<APIToken[]>(initialTokens);
  const [showCreateForm, { toggle: toggleCreateForm, close: closeCreateForm }] = useDisclosure(false);
  
  // State for the newly created token (shown in modal)
  const [newToken, setNewToken] = useState<APITokenCreateResponse | null>(null);
  const [showTokenModal, setShowTokenModal] = useState(false);

  const handleTokenCreated = (createdToken: APITokenCreateResponse) => {
    // Add the token to the list (without the secret token value)
    const { token: _, ...tokenData } = createdToken;
    setTokens((prev) => [tokenData as APIToken, ...prev]);
    
    // Show the token in the modal
    setNewToken(createdToken);
    setShowTokenModal(true);
    
    // Close the form
    closeCreateForm();
  };

  const handleTokenModalClose = () => {
    setShowTokenModal(false);
    // Clear the token from memory after modal closes
    setNewToken(null);
  };

  const handleTokenRevoked = (tokenId: number) => {
    setTokens((prev) => prev.filter((t) => t.id !== tokenId));
  };

  return (
    <Stack gap="md">
      <TokenSafetyTips />

      {/* Token List */}
      {tokens.length > 0 ? (
        <APITokenList
          tokens={tokens}
          onTokenRevoked={handleTokenRevoked}
        />
      ) : (
        <Paper p="md" radius="md" withBorder ta="center" bg="var(--bg-surface-2)">
          <Text c="dimmed" size="sm">No API tokens created yet.</Text>
        </Paper>
      )}

      {/* Create Token Button / Form */}
      {!showCreateForm ? (
        <Button
          variant="light"
          leftSection={<HiOutlinePlus size={16} />}
          onClick={toggleCreateForm}
          size="sm"
        >
          Create New Token
        </Button>
      ) : (
        <Paper withBorder p="md" radius="md">
          <APITokenCreationForm
            namespaces={namespaces}
            onSuccess={handleTokenCreated}
            onCancel={closeCreateForm}
          />
        </Paper>
      )}

      {/* New Token Modal - GitHub-style one-time reveal */}
      <NewTokenModal
        token={newToken}
        isOpen={showTokenModal}
        onClose={handleTokenModalClose}
      />
    </Stack>
  );
}

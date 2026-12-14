'use client';

import {
  Stack,
  Text,
  Button,
  Alert,
  Paper,
  Group,
  Modal,
  Box,
  Code,
  Badge,
  SimpleGrid,
  ThemeIcon,
  rem,
} from '@mantine/core';
import {
  HiOutlineExclamationCircle,
  HiOutlineCheck,
} from 'react-icons/hi';
import { OneTimeSecretReveal } from '@/components/ui/feedback/OneTimeSecretReveal';
import type { APITokenCreateResponse } from '@/types/api-token.types';
import { HIDDEN_PERMISSIONS } from './constants';

/**
 * Token display modal - GitHub-style one-time token reveal
 * This is shown at the section level to persist after form closes
 */
export function NewTokenModal({
  token,
  isOpen,
  onClose,
}: {
  token: APITokenCreateResponse | null;
  isOpen: boolean;
  onClose: () => void;
}) {
  if (!token) return null;

  const visiblePermissions = Object.entries(token.permissions).filter(
    ([key]) => !HIDDEN_PERMISSIONS.includes(key)
  );

  return (
    <Modal
      opened={isOpen}
      onClose={onClose}
      title={
        <Group gap="xs">
          <ThemeIcon color="green" variant="light" size="sm" radius="xl">
            <HiOutlineCheck size={14} />
          </ThemeIcon>
          <Text fw={600}>Token Created Successfully</Text>
        </Group>
      }
      centered
      size="lg"
      radius="md"
      closeOnClickOutside={false}
      closeOnEscape={false}
    >
      <Stack gap="md">
        <Alert
          icon={<HiOutlineExclamationCircle size={16} />}
          color="yellow"
          variant="light"
          radius="sm"
        >
          <Text size="sm" fw={500}>
            Make sure to copy your personal access token now.
          </Text>
          <Text size="xs" mt={4}>
            You won&apos;t be able to see it again! If you lose it, you&apos;ll need to generate a new one.
          </Text>
        </Alert>

        <OneTimeSecretReveal
          label="Your new API token"
          value={token.token}
          copyIdleLabel="Copy token"
          color="blue"
        />

        <Paper withBorder p="sm" radius="sm">
          <SimpleGrid cols={2} spacing="sm">
            <Box>
              <Text size="xs" c="dimmed" mb={2}>Name</Text>
              <Text size="sm" fw={500}>{token.name}</Text>
            </Box>
            <Box>
              <Text size="xs" c="dimmed" mb={2}>Namespace</Text>
              <Badge size="sm" variant="light">{token.namespace_name}</Badge>
            </Box>
            {token.expires_at && (
              <Box>
                <Text size="xs" c="dimmed" mb={2}>Expires</Text>
                <Text size="sm">{new Date(token.expires_at).toLocaleDateString('en-US', { timeZone: 'UTC' })}</Text>
              </Box>
            )}
            <Box>
              <Text size="xs" c="dimmed" mb={2}>Last characters</Text>
              <Code style={{ fontSize: rem(11) }}>...{token.token_last_chars}</Code>
            </Box>
          </SimpleGrid>
        </Paper>

        {visiblePermissions.length > 0 && (
          <Box>
            <Text size="xs" c="dimmed" mb={6}>Permissions</Text>
            <Group gap={6}>
              {visiblePermissions.map(([resource, actions]) => (
                <Badge key={resource} size="sm" variant="light">
                  {resource.replace(/_/g, ' ')}
                  <Text component="span" size="xs" ml={4} c="dimmed">
                    ({(actions as string[]).map(a => a[0]).join('/')})
                  </Text>
                </Badge>
              ))}
            </Group>
          </Box>
        )}

        <Button onClick={onClose} fullWidth mt="sm">
          I&apos;ve copied my token
        </Button>
      </Stack>
    </Modal>
  );
}

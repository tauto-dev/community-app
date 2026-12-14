'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Anchor, CloseButton, Group, Paper, Text } from '@mantine/core';
import { HiOutlineSparkles } from 'react-icons/hi';
import { config } from '@/config/app.config';
import { ROUTES } from '@/config/constants';

const ONE_YEAR = 60 * 60 * 24 * 365;

/**
 * Dashboard hint: this workspace can be driven from an AI assistant over MCP.
 * The page only renders it while the dismiss cookie is unset, so it starts
 * visible and only ever goes one way — no hydration mismatch.
 */
export function McpHint() {
  const [visible, setVisible] = useState(true);
  if (!visible) return null;

  const dismiss = () => {
    document.cookie = `${config.auth.cookieNames.mcpHintDismissed}=1; path=/; max-age=${ONE_YEAR}; SameSite=Lax`;
    setVisible(false);
  };

  return (
    <Paper withBorder radius="md" px="md" py="sm" role="status">
      <Group gap="sm" wrap="nowrap">
        <span
          aria-hidden="true"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-100 text-brand-700 dark:bg-brand-900/60 dark:text-brand-200"
        >
          <HiOutlineSparkles size={18} />
        </span>
        <Text size="sm" className="flex-1">
          <Text span fw={600}>Use this workspace from your AI assistant.</Text>{' '}
          <Text span c="dimmed">
            Claude, Cursor or Copilot can list, inspect and run your playbooks through MCP.
          </Text>{' '}
          <Anchor component={Link} href={ROUTES.ACCOUNT_MCP} fw={600} size="sm">
            Connect an assistant
          </Anchor>
        </Text>
        <CloseButton size="sm" aria-label="Dismiss MCP hint" onClick={dismiss} />
      </Group>
    </Paper>
  );
}

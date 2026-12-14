'use client';

import { Box, Button, Code, CopyButton, Group, Text, rem } from '@mantine/core';
import { HiOutlineCheck, HiOutlineClipboardCopy } from 'react-icons/hi';

interface OneTimeSecretRevealProps {
  /** Label above the secret, e.g. "Your new API token" / "SCIM bearer token". */
  label: string;
  value: string;
  copyIdleLabel?: string;
  copyDoneLabel?: string;
  /** Copy button color before it's clicked (flips to teal once copied). */
  color?: string;
}

/**
 * A secret shown exactly once, with a copy button — the shared shape behind
 * both the API-token and SCIM-token "generated" modals (dark code block,
 * green monospace text, copy-to-clipboard). Only the label/color/copy text
 * vary per caller; the layout and styling don't.
 */
export function OneTimeSecretReveal({
  label,
  value,
  copyIdleLabel = 'Copy',
  copyDoneLabel = 'Copied!',
  color = 'blue',
}: OneTimeSecretRevealProps) {
  return (
    <Box>
      <Group justify="space-between" mb={6}>
        <Text size="sm" fw={500}>{label}</Text>
        <CopyButton value={value}>
          {({ copied, copy }) => (
            <Button
              color={copied ? 'teal' : color}
              variant={copied ? 'filled' : 'light'}
              size="xs"
              leftSection={copied ? <HiOutlineCheck size={14} /> : <HiOutlineClipboardCopy size={14} />}
              onClick={copy}
            >
              {copied ? copyDoneLabel : copyIdleLabel}
            </Button>
          )}
        </CopyButton>
      </Group>
      <Code
        block
        style={{
          fontSize: rem(13),
          wordBreak: 'break-all',
          padding: rem(12),
          backgroundColor: 'var(--mantine-color-dark-7)',
          color: 'var(--mantine-color-green-4)',
          fontFamily: 'monospace',
        }}
      >
        {value}
      </Code>
    </Box>
  );
}

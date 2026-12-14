'use client';

import { Anchor, Box, Code, CopyButton, Group, Text, UnstyledButton } from '@mantine/core';
import { HiOutlineCheck, HiOutlineClipboardCopy, HiOutlineExternalLink } from 'react-icons/hi';
import { HiOutlineExclamationTriangle, HiOutlineInformationCircle } from 'react-icons/hi2';
import type { SetupGuideBlock } from '@/types';

/**
 * Renders one guide block. Deliberately uses Mantine's `Code` + `CopyButton`
 * rather than `@mantine/code-highlight`: the latter needs a highlighter adapter
 * (shiki/highlight.js) in the client bundle, and its built-in copy button
 * cannot feed the drawer's shared aria-live region.
 */
export function SetupGuideBody({
  block,
  onCopied,
}: {
  block: SetupGuideBlock;
  /** Announces "<label> copied" in the drawer's live region. */
  onCopied: (label: string) => void;
}) {
  switch (block.kind) {
    case 'text':
      return (
        <Text size="sm" c="var(--text-secondary)" lh={1.6}>
          {block.body}
        </Text>
      );

    case 'code':
      return (
        <Box>
          {/* The copy control sits above the box, never over it: a long
              single line would otherwise run underneath a floating button. */}
          <Group justify="space-between" align="center" mb={4} wrap="nowrap">
            <Text size="xs" fw={500} c="dimmed" truncate>
              {block.label ?? 'Command'}
            </Text>
            <CopyBadge
              value={block.code}
              label={block.label ?? 'Command'}
              onCopied={onCopied}
            />
          </Group>
          <Code
            block
            style={{
              fontSize: 12,
              lineHeight: 1.6,
              overflowX: 'auto',
              background: 'var(--bg-surface-2)',
              border: '1px solid var(--border-default)',
            }}
          >
            {block.code}
          </Code>
        </Box>
      );

    case 'copy':
      return (
        <Box>
          <Group justify="space-between" mb={4} wrap="nowrap">
            <Text size="xs" fw={500} c="dimmed">
              {block.label}
            </Text>
            <CopyBadge value={block.value} label={block.label} onCopied={onCopied} />
          </Group>
          <Code
            block
            style={{
              fontSize: 12,
              wordBreak: 'break-all',
              background: 'var(--bg-surface-2)',
              border: '1px solid var(--border-default)',
            }}
          >
            {block.value}
          </Code>
        </Box>
      );

    case 'note': {
      const warning = block.tone === 'warning';
      const Icon = warning ? HiOutlineExclamationTriangle : HiOutlineInformationCircle;
      return (
        <Group
          gap={8}
          wrap="nowrap"
          align="flex-start"
          p="xs"
          style={{
            borderRadius: 6,
            background: warning ? 'var(--color-status-pending-bg)' : 'var(--bg-surface-2)',
            border: `1px solid ${warning ? 'var(--color-status-pending-border)' : 'var(--border-default)'}`,
          }}
        >
          <Icon
            size={15}
            aria-hidden
            style={{
              flexShrink: 0,
              marginTop: 2,
              color: warning ? 'var(--color-status-pending)' : 'var(--text-muted)',
            }}
          />
          <Text size="xs" c="var(--text-secondary)" lh={1.55}>
            {block.body}
          </Text>
        </Group>
      );
    }

    case 'link':
      return (
        <Anchor
          href={block.href}
          target="_blank"
          rel="noreferrer noopener"
          size="sm"
          c="var(--text-brand)"
        >
          <Group gap={5} wrap="nowrap" component="span">
            <HiOutlineExternalLink size={14} aria-hidden />
            {block.label}
            <span className="sr-only"> (opens in a new tab)</span>
          </Group>
        </Anchor>
      );
  }
}

/** Copy control shared by the `code` and `copy` blocks. */
function CopyBadge({
  value,
  label,
  onCopied,
}: {
  value: string;
  label: string;
  onCopied: (label: string) => void;
}) {
  return (
    <CopyButton value={value} timeout={2000}>
      {({ copied, copy }) => (
        <UnstyledButton
          onClick={() => {
            copy();
            onCopied(label);
          }}
          aria-label={`Copy ${label}`}
          style={{
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            padding: '3px 7px',
            borderRadius: 5,
            fontSize: 11,
            fontWeight: 500,
            color: copied ? 'var(--color-status-success)' : 'var(--text-muted)',
            background: 'var(--bg-surface)',
            border: '1px solid var(--border-default)',
          }}
        >
          {copied ? <HiOutlineCheck size={12} /> : <HiOutlineClipboardCopy size={12} />}
          {copied ? 'Copied' : 'Copy'}
        </UnstyledButton>
      )}
    </CopyButton>
  );
}

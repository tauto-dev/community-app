'use client';

import { Box, Group, Stack, Text } from '@mantine/core';
import type { SetupGuideStep as Step } from '@/types';
import { SetupGuideBody } from './SetupGuideBody';

const MARKER_SIZE = 26;

/**
 * One step of a guide: numbered marker, the connector rail, title, blocks and
 * an optional "you should now have…" result. Rendered as a real `<li>` so the
 * ordinal is native to the document, not painted on.
 */
export function SetupGuideStep({
  step,
  index,
  isActive,
  isLast,
  onCopied,
}: {
  step: Step;
  /** Zero-based position among the steps that survived the `when` filter. */
  index: number;
  isActive: boolean;
  isLast: boolean;
  onCopied: (label: string) => void;
}) {
  const warning = step.tone === 'warning';

  return (
    <li
      className="sg-step"
      data-step-index={index}
      style={{
        position: 'relative',
        listStyle: 'none',
        paddingLeft: 40,
        paddingBottom: isLast ? 0 : 28,
        // Entry stagger, defined in SetupGuideChrome's stylesheet so that
        // `prefers-reduced-motion` can switch it off in one place.
        animationDelay: `${index * 40}ms`,
      }}
    >
      {/* Connector rail — decorative, and absent under the final marker. */}
      {!isLast && (
        <Box
          aria-hidden
          style={{
            position: 'absolute',
            left: MARKER_SIZE / 2 - 1,
            top: MARKER_SIZE + 4,
            bottom: 4,
            width: 1,
            background: 'var(--border-default)',
          }}
        />
      )}

      <Box
        aria-hidden
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: MARKER_SIZE,
          height: MARKER_SIZE,
          borderRadius: '50%',
          display: 'grid',
          placeItems: 'center',
          fontSize: 12,
          fontWeight: 600,
          color: warning ? 'var(--color-status-pending)' : 'var(--color-brand-600)',
          background: warning ? 'var(--color-status-pending-bg)' : 'var(--color-brand-50)',
          boxShadow: isActive
            ? `0 0 0 4px ${warning ? 'var(--color-status-pending-border)' : 'var(--color-brand-100)'}`
            : undefined,
          transition: 'box-shadow 220ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {index + 1}
      </Box>

      <Stack gap={10}>
        <Text component="h3" fw={600} size="sm" c="var(--text-primary)" mt={3}>
          {step.title}
        </Text>

        {step.blocks.map((block, i) => (
          <SetupGuideBody key={`${step.id}-${block.kind}-${i}`} block={block} onCopied={onCopied} />
        ))}

        {step.result && (
          <Group gap={6} wrap="nowrap" align="flex-start">
            <Box
              aria-hidden
              style={{
                width: 3,
                alignSelf: 'stretch',
                borderRadius: 2,
                background: 'var(--color-brand-200)',
                flexShrink: 0,
              }}
            />
            <Text size="xs" c="dimmed" lh={1.55}>
              {step.result}
            </Text>
          </Group>
        )}
      </Stack>
    </li>
  );
}

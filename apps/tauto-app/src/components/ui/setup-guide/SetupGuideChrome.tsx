'use client';

import Link from 'next/link';
import { Badge, Box, Button, Group, List, Text, ThemeIcon, Tooltip, UnstyledButton } from '@mantine/core';
import { HiArrowRight, HiOutlineLightBulb, HiOutlineStatusOnline } from 'react-icons/hi';
import type { SetupGuide, SetupGuideStep, SetupGuideTest } from '@/types';

/**
 * Header, progress rail, prerequisites and footer for the guide drawer —
 * split out so the drawer itself is just composition and state.
 */

/** Entry stagger for the steps. One place so reduced motion switches it off. */
export function SetupGuideStyles() {
  return (
    <style>{`
      .sg-step {
        opacity: 0;
        animation: sg-step-in 220ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
      @keyframes sg-step-in {
        from { opacity: 0; transform: translateY(12px); }
        to   { opacity: 1; transform: none; }
      }
      @media (prefers-reduced-motion: reduce) {
        .sg-step { opacity: 1; animation: none; }
        .sg-dot  { transition: none; }
      }
    `}</style>
  );
}

export function SetupGuideTitle({ guide }: { guide: SetupGuide }) {
  return (
    <Group gap="sm" wrap="nowrap">
      <ThemeIcon size={30} radius="md" variant="light" color="violet">
        <HiOutlineLightBulb size={17} />
      </ThemeIcon>
      <Box style={{ minWidth: 0 }}>
        <Text fw={600} size="sm">{guide.title}</Text>
        {guide.subtitle && <Text size="xs" c="dimmed">{guide.subtitle}</Text>}
      </Box>
      {guide.estimate && (
        <Badge size="sm" variant="light" color="gray" style={{ flexShrink: 0 }}>
          {guide.estimate}
        </Badge>
      )}
    </Group>
  );
}

export function SetupGuideProgress({
  steps,
  activeIndex,
  onJump,
}: {
  steps: SetupGuideStep[];
  activeIndex: number;
  onJump: (index: number) => void;
}) {
  return (
    <Box
      px="md"
      py={10}
      style={{ borderBottom: '1px solid var(--border-default)', background: 'var(--bg-surface)' }}
    >
      <Group gap={6} component="nav" aria-label="Setup steps" wrap="nowrap">
        {steps.map((step, index) => (
          <UnstyledButton
            key={step.id}
            className="sg-dot"
            onClick={() => onJump(index)}
            aria-label={`Go to step ${index + 1}: ${step.title}`}
            aria-current={index === activeIndex ? 'step' : undefined}
            style={{
              height: 6,
              width: index === activeIndex ? 20 : 6,
              borderRadius: 3,
              background: index <= activeIndex ? 'var(--color-brand-500)' : 'var(--border-default)',
              transition: 'width 220ms cubic-bezier(0.22, 1, 0.36, 1), background-color 220ms ease',
            }}
          />
        ))}
        <Text size="xs" c="dimmed" ml={6} style={{ whiteSpace: 'nowrap' }}>
          Step {activeIndex + 1} of {steps.length}
        </Text>
      </Group>
    </Box>
  );
}

export function SetupGuidePrerequisites({ items }: { items: string[] }) {
  return (
    <Box
      p="sm"
      style={{
        borderRadius: 8,
        background: 'var(--bg-surface-2)',
        border: '1px solid var(--border-default)',
      }}
    >
      <Text size="xs" fw={600} mb={6} c="var(--text-primary)">Before you start</Text>
      <List size="xs" spacing={4} c="var(--text-secondary)">
        {items.map((item) => (
          <List.Item key={item}>{item}</List.Item>
        ))}
      </List>
    </Box>
  );
}

export function SetupGuideFooter({
  cta,
  test,
  testRunning,
  testResult,
  onRunTest,
  onClose,
}: {
  cta: SetupGuide['cta'];
  test?: SetupGuideTest;
  testRunning: boolean;
  testResult: { success: boolean; message: string } | null;
  onRunTest: () => void;
  onClose: () => void;
}) {
  const disabled = cta.disabled === true;

  return (
    <Box p="md" style={{ borderTop: '1px solid var(--border-default)', background: 'var(--bg-surface)' }}>
      {testResult && (
        <Text
          size="xs"
          mb="xs"
          role="status"
          aria-live="polite"
          c={testResult.success ? 'var(--color-status-success)' : 'var(--color-status-error)'}
        >
          {testResult.message}
        </Text>
      )}
      <Group justify="flex-end" gap="xs">
        {test && (
          <Tooltip label={test.unavailableReason} disabled={!test.unavailableReason} multiline w={240}>
            <Button
              variant="default"
              size="sm"
              onClick={onRunTest}
              loading={testRunning}
              aria-busy={testRunning}
              data-disabled={test.unavailableReason ? true : undefined}
              leftSection={<HiOutlineStatusOnline size={15} />}
              style={test.unavailableReason ? { pointerEvents: 'none', opacity: 0.6 } : undefined}
            >
              {test.label}
            </Button>
          </Tooltip>
        )}
        {disabled ? (
          <Tooltip label={cta.disabledReason ?? 'Read-only access'} multiline w={240}>
            <Button size="sm" color="violet" data-disabled style={{ pointerEvents: 'none', opacity: 0.6 }}>
              {cta.label}
            </Button>
          </Tooltip>
        ) : (
          <Button
            component={Link}
            href={cta.href}
            size="sm"
            color="violet"
            onClick={onClose}
            rightSection={<HiArrowRight size={15} />}
          >
            {cta.label}
          </Button>
        )}
      </Group>
    </Box>
  );
}

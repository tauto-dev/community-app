'use client';

import { Paper, Group, Text, ThemeIcon, Tooltip, UnstyledButton } from '@mantine/core';
import Link from 'next/link';
import { FadeUp } from '../motion/FadeUp';
import { AnimatedCounter } from '../motion/AnimatedCounter';
import type { ReactNode } from 'react';

interface StatCardProps {
  /** Card label / title */
  label: string;
  /** Primary value to display */
  value: string | number;
  /** Icon element or component; omit for a denser tile */
  icon?: ReactNode;
  /** Mantine color for the icon (default: the primary color) */
  color?: string;
  /** Optional subtitle / hint below the value */
  hint?: ReactNode;
  /** Optional line under the hint (e.g. a change against a previous period) */
  footer?: ReactNode;
  /** Navigation link — makes the card clickable */
  href?: string;
  /** Click handler (alternative to href) */
  onClick?: () => void;
  /** Disable interaction (shown with reduced opacity) */
  disabled?: boolean;
  /** Tooltip shown when disabled */
  disabledReason?: string;
  /** Stagger animation index */
  index?: number;
  /** Animate the value with a count-up effect */
  animateValue?: boolean;
  /** Allow the value to wrap instead of truncating */
  wrapValue?: boolean;
}

/** Hover / disabled treatment for the card surface. */
function surfaceStateClass(disabled: boolean, clickable: boolean): string {
  if (disabled) return 'opacity-60 cursor-not-allowed';
  if (clickable) {
    return 'cursor-pointer hover:shadow-lg hover:shadow-brand-500/10 hover:border-brand-300 dark:hover:border-brand-700 hover:-translate-y-0.5';
  }
  return 'hover:shadow-md';
}

/** Link / button / tooltip / stagger wrappers around the card body. */
function StatCardShell({
  href,
  onClick,
  disabled,
  disabledReason,
  index,
  children,
}: {
  href?: string;
  onClick?: () => void;
  disabled: boolean;
  disabledReason?: string;
  index: number;
  children: ReactNode;
}) {
  let node: ReactNode = children;
  if (href && !disabled) {
    node = (
      <UnstyledButton component={Link} href={href} className="block no-underline w-full">
        {children}
      </UnstyledButton>
    );
  } else if (onClick && !disabled) {
    node = (
      <UnstyledButton onClick={onClick} className="block no-underline w-full">
        {children}
      </UnstyledButton>
    );
  }

  if (disabled && disabledReason) {
    node = (
      <Tooltip label={disabledReason}>
        <span>{node}</span>
      </Tooltip>
    );
  }

  return index > 0 ? <FadeUp index={index}>{node}</FadeUp> : <>{node}</>;
}

/**
 * Unified metric card used across run details, namespace statistics,
 * and workspace dashboards. Supports linking, click handlers, animation,
 * and modern SaaS-style glow hover effects.
 */
export function StatCard({
  label,
  value,
  icon,
  color,
  hint,
  footer,
  href,
  onClick,
  disabled = false,
  disabledReason,
  index = 0,
  animateValue = false,
  wrapValue = false,
}: StatCardProps) {
  const numericValue = typeof value === 'number' ? value : undefined;

  return (
    <StatCardShell
      href={href}
      onClick={onClick}
      disabled={disabled}
      disabledReason={disabledReason}
      index={index}
    >
      <Paper
        withBorder
        radius="md"
        p="md"
        className={`relative overflow-hidden h-full transition-all duration-250 ${surfaceStateClass(
          disabled,
          Boolean(href || onClick),
        )}`}
      >
        <Group gap="sm" wrap="nowrap" justify="space-between" align="flex-start">
          <div className="min-w-0 flex-1">
            <Text size="xs" c="dimmed" tt="uppercase" fw={600} className="tracking-wider">
              {label}
            </Text>
            <Text
              fw={700}
              size="lg"
              truncate={wrapValue ? undefined : 'end'}
              mt={4}
              className={wrapValue ? 'whitespace-pre-wrap break-words leading-snug' : undefined}
            >
              {animateValue && numericValue !== undefined ? (
                <AnimatedCounter value={numericValue} duration={900} />
              ) : (
                value
              )}
            </Text>
            {hint && (
              <Text size="xs" c="dimmed" mt={2}>
                {hint}
              </Text>
            )}
            {footer && <div className="mt-1">{footer}</div>}
          </div>
          {icon && (
            <ThemeIcon size={38} radius="md" variant="light" color={color} className="flex-shrink-0">
              {icon}
            </ThemeIcon>
          )}
        </Group>
      </Paper>
    </StatCardShell>
  );
}

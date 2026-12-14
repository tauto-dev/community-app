'use client';

import { type ReactNode, useEffect, useState } from 'react';
import {
  Box,
  Collapse,
  Group,
  Paper,
  Text,
  ThemeIcon,
  UnstyledButton,
} from '@mantine/core';
import { HiOutlineChevronDown, HiOutlineChevronUp } from 'react-icons/hi';
import type { IconType } from 'react-icons';

interface CollapsibleSectionProps {
  id: string;
  /** Section heading text. Accepts either `title` or `label` for flexibility. */
  title?: string;
  label?: string;
  description?: string;
  icon: IconType;
  children: ReactNode;
  defaultOpen?: boolean;
  /** Paper padding — defaults to "lg". */
  padding?: 'md' | 'lg' | 'xl';
  /** Mantine color for the header icon tile — defaults to the primary color. */
  iconColor?: string;
}

export function CollapsibleSection({
  id,
  title,
  label,
  description,
  icon: Icon,
  children,
  defaultOpen = false,
  padding = 'lg',
  iconColor,
}: CollapsibleSectionProps) {
  const [open, setOpen] = useState(defaultOpen);
  // Lazy-mount: children are not rendered until the section is first opened.
  // This prevents Recharts charts from measuring a 0×0 hidden container.
  const [hasOpened, setHasOpened] = useState(defaultOpen);
  const heading = title ?? label ?? '';

  const toggle = () => {
    const next = !open;
    setOpen(next);
    if (next) setHasOpened(true);
  };

  const openSection = () => {
    setOpen(true);
    setHasOpened(true);
  };

  // Listen for programmatic expand requests (e.g. from WorkspaceSectionNav)
  useEffect(() => {
    const el = document.getElementById(id);
    if (!el) return;
    const handler = () => openSection();
    el.addEventListener('expand-section', handler);
    return () => el.removeEventListener('expand-section', handler);
  }, [id]);

  return (
    <Paper id={id} withBorder radius="lg" p={padding} style={{ scrollMarginTop: "calc(var(--app-frame-top, 0px) + 16px)" }}>
      <UnstyledButton
        onClick={toggle}
        aria-expanded={open}
        aria-controls={`${id}-content`}
        style={{ width: '100%' }}
      >
        <Group justify="space-between" align="flex-start" gap="md">
          <Group gap="sm" wrap="nowrap" align="flex-start">
            <ThemeIcon variant="light" color={iconColor} size="md" radius="md">
              <Icon size={16} />
            </ThemeIcon>
            <Box>
              <Text fw={600} size="sm">
                {heading}
              </Text>
              {description && (
                <Text size="xs" c="dimmed" mt={2}>
                  {description}
                </Text>
              )}
            </Box>
          </Group>
          {open ? <HiOutlineChevronUp size={16} /> : <HiOutlineChevronDown size={16} />}
        </Group>
      </UnstyledButton>
      <Collapse expanded={open} id={`${id}-content`} mt={open ? 'md' : 0}>
        {hasOpened && children}
      </Collapse>
    </Paper>
  );
}

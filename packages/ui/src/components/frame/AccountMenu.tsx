'use client';

import {
  Avatar,
  Box,
  Group,
  Indicator,
  Menu,
  Switch,
  Text,
  UnstyledButton,
  useMantineTheme,
} from '@mantine/core';
import type { ReactNode } from 'react';
import { HiChevronDown, HiOutlineMoon, HiOutlineSun } from 'react-icons/hi';

/** Compact count for badges/labels. */
export const countLabel = (count: number) => (count > 99 ? '99+' : String(count));

export interface AccountMenuProps {
  /** Shown beside the avatar (its first letter is the avatar). */
  name: string;
  /** Second line under the name, e.g. "Account" or "2 pending invites". */
  subtitle: ReactNode;
  /** A red count on the avatar when above zero. */
  count?: number;
  /** `Menu.Label`, `Menu.Item`... of the dropdown. */
  children: ReactNode;
}

/** The header's account button and its dropdown. */
export function AccountMenu({ name, subtitle, count = 0, children }: AccountMenuProps) {
  const { primaryColor } = useMantineTheme();
  return (
    <Menu width={260} position="bottom-end" shadow="md" withArrow offset={8}>
      <Menu.Target>
        <Indicator inline disabled={count < 1} label={countLabel(count)} size={18} color="red" offset={4}>
          <UnstyledButton
            aria-label="Open account menu"
            className="rounded-md px-1 py-1 transition-colors hover:bg-surface-2"
          >
            <Group gap="xs" align="center" wrap="nowrap">
              <Avatar radius="xl" size="md" variant="gradient" gradient={{ from: primaryColor, to: 'indigo' }}>
                {name.charAt(0).toUpperCase()}
              </Avatar>
              <div className="hidden sm:flex flex-col items-start leading-tight">
                <Text size="sm" fw={600} truncate maw={200}>
                  {name}
                </Text>
                <Text size="xs" c="dimmed">
                  {subtitle}
                </Text>
              </div>
              <HiChevronDown size={16} aria-hidden className="text-content-muted" />
            </Group>
          </UnstyledButton>
        </Indicator>
      </Menu.Target>
      <Menu.Dropdown>{children}</Menu.Dropdown>
    </Menu>
  );
}

/** Dark-mode row for the account menu. `isMounted` avoids a hydration flash. */
export function AppearanceToggle({
  isDark,
  isMounted = true,
  onToggle,
}: {
  isDark: boolean;
  isMounted?: boolean;
  onToggle: () => void;
}) {
  const dark = isMounted && isDark;
  return (
    <Box px="sm" py="xs" className="rounded-md">
      <Group justify="space-between" wrap="nowrap">
        <Group gap="xs" wrap="nowrap">
          <Box
            className={`p-1.5 rounded-md transition-colors ${
              dark ? 'bg-brand-500/20 text-brand-400' : 'bg-yellow-500/20 text-yellow-500'
            }`}
          >
            {dark ? <HiOutlineMoon size={16} /> : <HiOutlineSun size={16} />}
          </Box>
          <div>
            <Text size="sm" fw={500}>
              Dark mode
            </Text>
            <Text size="xs" c="dimmed">
              {dark ? 'Enabled' : 'Disabled'}
            </Text>
          </div>
        </Group>
        <Switch
          checked={dark}
          onChange={onToggle}
          size="md"
          onLabel={<HiOutlineMoon size={12} />}
          offLabel={<HiOutlineSun size={12} />}
          aria-label="Toggle dark mode"
        />
      </Group>
    </Box>
  );
}

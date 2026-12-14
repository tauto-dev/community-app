'use client';

import { Box, Group, Paper, Select, Text, ThemeIcon } from '@mantine/core';
import { SiAnsible } from 'react-icons/si';
import type { UseFormReturnType } from '@mantine/form';

interface AnsibleVersionPickerProps {
  form: UseFormReturnType<any>;
  /** Runner version labels from ANSIBLE_IMAGES; first entry is the default */
  versions: string[];
  /** Compact rendering for canvas nodes */
  size?: 'sm' | 'xs';
}

/**
 * Ansible version selector shared by the play form and the visual builder
 * canvas. Stores "" for the default (first configured) version so plays
 * follow the workspace default until a version is explicitly pinned.
 */
export function AnsibleVersionPicker({ form, versions, size = 'sm' }: AnsibleVersionPickerProps) {
  if (!versions.length) return null;

  const compact = size === 'xs';
  const value = form.values.ansible_version || versions[0];
  const onChange = (v: string | null) =>
    form.setFieldValue('ansible_version', !v || v === versions[0] ? '' : v);

  return (
    <Paper
      p={compact ? 'xs' : 'sm'}
      radius="md"
      withBorder
      className="bg-gradient-to-br from-brand-50/60 to-transparent dark:from-brand-950/30 border-brand-100 dark:border-brand-900/40"
    >
      <Group justify="space-between" wrap="nowrap" gap="sm">
        <Group gap="sm" wrap="nowrap">
          <ThemeIcon variant="light" color="violet" size={compact ? 'md' : 'lg'} radius="md">
            <SiAnsible size={compact ? 14 : 18} />
          </ThemeIcon>
          {!compact && (
            <Box>
              <Text size="sm" fw={600} lh={1.2}>
                Ansible version
              </Text>
              <Text size="xs" c="dimmed" lh={1.2}>
                Runner image for this play
              </Text>
            </Box>
          )}
        </Group>
        <Select
          value={value}
          onChange={onChange}
          allowDeselect={false}
          size={compact ? 'xs' : 'sm'}
          variant="filled"
          comboboxProps={{ withinPortal: true, zIndex: 10000 }}
          classNames={{ input: 'nodrag nopan' }}
          data={versions.map((v, i) => ({
            value: v,
            label: i === 0 ? `${v} (default)` : v,
          }))}
          w={compact ? 130 : 170}
        />
      </Group>
    </Paper>
  );
}

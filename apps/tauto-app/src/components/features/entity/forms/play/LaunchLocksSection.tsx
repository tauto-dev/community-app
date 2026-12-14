'use client';

import { Checkbox, Group, SimpleGrid, Stack, Text, ThemeIcon } from '@mantine/core';
import { HiOutlineLockClosed } from 'react-icons/hi';
import type { UseFormReturnType } from '@mantine/form';
import { FormSection } from '@/components/ui/forms/FormSection';
import { LAUNCH_OPTIONS, LAUNCH_OPTION_LABELS } from '@/config/launch-options';

/**
 * Launch options a run may not change, like AWX's "prompt on launch" turned
 * off. Only people who can edit the play (plays: write) change this list;
 * people who can only run it (runs: write) are held to it.
 */
export function LaunchLocksSection({ form }: { form: UseFormReturnType<any> }) {
  return (
    <FormSection
      title="Locked at launch"
      icon={
        <ThemeIcon variant="light" color="grape" size="sm" radius="xl">
          <HiOutlineLockClosed size={13} />
        </ThemeIcon>
      }
      p="lg"
      radius="lg"
    >
      <Stack gap="sm">
        <Text size="xs" c="dimmed" className="[text-wrap:pretty]">
          A run, a rerun or a schedule cannot change these from the play&apos;s saved values.
        </Text>
        <Checkbox.Group {...form.getInputProps('locked_launch_options')}>
          <SimpleGrid cols={{ base: 2, sm: 4 }} spacing="sm">
            {LAUNCH_OPTIONS.map((option) => (
              <Group key={option} gap={0}>
                <Checkbox value={option} label={LAUNCH_OPTION_LABELS[option]} />
              </Group>
            ))}
          </SimpleGrid>
        </Checkbox.Group>
      </Stack>
    </FormSection>
  );
}

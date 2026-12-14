'use client';

import {
  Text,
  TextInput,
  Stack,
  Group,
  SegmentedControl,
  Chip,
  TagsInput,
  NumberInput,
  SimpleGrid,
  Tooltip,
  ThemeIcon,
  Box,
  Tabs,
  Paper,
  RingProgress,
} from '@mantine/core';
import {
  HiOutlineCog6Tooth,
  HiOutlineServerStack,
  HiOutlineSignal,
  HiOutlineFunnel,
  HiOutlineBolt,
} from 'react-icons/hi2';
import type { UseFormReturnType } from '@mantine/form';
import { VERBOSITY_LEVELS } from '@/config/verbosity';
import { AnsibleVersionPicker } from './AnsibleVersionPicker';

interface AnsibleExecutionOptionsProps {
  form: UseFormReturnType<any>;
  tagsList: string[];
  setTagsList: (tags: string[]) => void;
  skipTagsList: string[];
  setSkipTagsList: (tags: string[]) => void;
  /** Runner version labels from ANSIBLE_IMAGES; first entry is the default */
  ansibleVersions?: string[];
}

function VerbosityControl({ form }: { form: UseFormReturnType<any> }) {
  const currentLevel = VERBOSITY_LEVELS[form.values.verbosity];
  if (!currentLevel) return null;

  return (
    <Stack gap={8} className="flex-1">
      <Group gap="sm" align="center">
        <RingProgress
          size={44}
          thickness={5}
          roundCaps
          transitionDuration={300}
          sections={[{ value: currentLevel.ring || 1, color: currentLevel.color }]}
          label={
            <Text size="sm" fw={800} style={{ color: currentLevel.color }} ta="center" lh={1}>
              {currentLevel.value}
            </Text>
          }
        />
        <Box>
          <Text size="sm" fw={700} style={{ color: currentLevel.color }} lh={1.2}>
            {currentLevel.label}
          </Text>
          <Text size="xs" c="dimmed" lh={1.2}>
            {currentLevel.description}
          </Text>
        </Box>
      </Group>
      <SegmentedControl
        value={String(form.values.verbosity)}
        onChange={(v) => form.setFieldValue('verbosity', Number(v))}
        size="xs"
        data={VERBOSITY_LEVELS.map((l) => ({
          value: String(l.value),
          label: l.label,
        }))}
        className="transition-colors duration-200"
        color={currentLevel.color}
      />
    </Stack>
  );
}

export function AnsibleExecutionOptions({
  form,
  tagsList,
  setTagsList,
  skipTagsList,
  setSkipTagsList,
  ansibleVersions,
}: AnsibleExecutionOptionsProps) {
  return (
    <Paper
      p="lg"
      radius="lg"
      withBorder
      className="border-line/60 bg-[color-mix(in_srgb,var(--bg-surface)_70%,transparent)] backdrop-blur-sm"
    >
      <Group gap="xs" mb="lg">
        <ThemeIcon
          variant="gradient"
          gradient={{ from: 'violet', to: 'grape', deg: 135 }}
          size="md"
          radius="xl"
        >
          <HiOutlineCog6Tooth size={16} />
        </ThemeIcon>
        <Text size="sm" fw={700} className="text-content-secondary">
          Ansible Execution Options
        </Text>
      </Group>

      <Tabs defaultValue="behavior" variant="pills" radius="xl">
        <Tabs.List className="gap-1">
          <Tabs.Tab value="behavior" leftSection={<HiOutlineSignal size={15} />} color="violet" className="font-medium">
            Behavior
          </Tabs.Tab>
          <Tabs.Tab value="filters" leftSection={<HiOutlineFunnel size={15} />} color="blue" className="font-medium">
            Filters
          </Tabs.Tab>
          <Tabs.Tab value="performance" leftSection={<HiOutlineBolt size={15} />} color="orange" className="font-medium">
            Performance
          </Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="behavior" pt="lg">
          <Paper
            p="md"
            radius="md"
            className="bg-gradient-to-br from-brand-50/50 to-grape-50/30 dark:from-brand-950/20 dark:to-grape-950/10 border border-brand-100 dark:border-brand-900/30"
          >
            <Group gap="xl" align="flex-start" wrap="nowrap">
              <VerbosityControl form={form} />
              <Stack gap={6} className="flex-shrink-0">
                <Text size="xs" fw={600} tt="uppercase" c="dimmed">
                  Execution Mode
                </Text>
                <Tooltip label="Dry run — no changes made">
                  <Chip checked={form.values.check_mode} onChange={(v) => form.setFieldValue('check_mode', v)} color="teal" variant="filled" radius="md" size="sm">Check</Chip>
                </Tooltip>
                <Tooltip label="Show file change details">
                  <Chip checked={form.values.diff_mode} onChange={(v) => form.setFieldValue('diff_mode', v)} color="teal" variant="filled" radius="md" size="sm">Diff</Chip>
                </Tooltip>
                <Tooltip label="Privilege escalation (sudo)">
                  <Chip checked={form.values.become} onChange={(v) => form.setFieldValue('become', v)} color="teal" variant="filled" radius="md" size="sm">Become</Chip>
                </Tooltip>
              </Stack>
            </Group>
            {ansibleVersions && ansibleVersions.length > 0 && (
              <Box mt="md" pt="md" className="border-t border-line/60">
                <AnsibleVersionPicker form={form} versions={ansibleVersions} />
              </Box>
            )}
          </Paper>
        </Tabs.Panel>

        <Tabs.Panel value="filters" pt="lg">
          <Paper
            p="md"
            radius="md"
            className="bg-gradient-to-br from-blue-50/50 to-brand-50/30 dark:from-blue-950/20 dark:to-brand-950/10 border border-blue-100 dark:border-blue-900/30"
          >
            <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
              <TagsInput
                label="Tags"
                placeholder="Press Enter to add"
                description="Only run matching tasks"
                value={tagsList}
                onChange={setTagsList}
                clearable
                maxTags={20}
                classNames={{ input: 'focus-within:border-blue-500 dark:focus-within:border-blue-400' }}
              />
              <TagsInput
                label="Skip Tags"
                placeholder="Press Enter to add"
                description="Exclude matching tasks"
                value={skipTagsList}
                onChange={setSkipTagsList}
                clearable
                maxTags={20}
                classNames={{ input: 'focus-within:border-blue-500 dark:focus-within:border-blue-400' }}
              />
              <TextInput
                name="limit"
                label="Limit"
                placeholder="host or group pattern"
                description="Restrict execution to specific hosts or groups"
                leftSection={<HiOutlineServerStack size={16} />}
                {...form.getInputProps('limit')}
                classNames={{ input: 'focus:border-blue-500 dark:focus:border-blue-400' }}
              />
            </SimpleGrid>
          </Paper>
        </Tabs.Panel>

        <Tabs.Panel value="performance" pt="lg">
          <Paper
            p="md"
            radius="md"
            className="bg-gradient-to-br from-orange-50/50 to-amber-50/30 dark:from-orange-950/20 dark:to-amber-950/10 border border-orange-100 dark:border-orange-900/30"
          >
            <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
              <NumberInput
                label="Forks"
                description="Parallel execution processes"
                min={1}
                max={100}
                {...form.getInputProps('forks')}
                classNames={{ input: 'focus:border-orange-500 dark:focus:border-orange-400' }}
              />
              <NumberInput
                label="Connection Timeout"
                description="Max seconds to wait for connection"
                min={1}
                max={3600}
                suffix="s"
                {...form.getInputProps('connection_timeout')}
                classNames={{ input: 'focus:border-orange-500 dark:focus:border-orange-400' }}
              />
            </SimpleGrid>
          </Paper>
        </Tabs.Panel>
      </Tabs>
    </Paper>
  );
}

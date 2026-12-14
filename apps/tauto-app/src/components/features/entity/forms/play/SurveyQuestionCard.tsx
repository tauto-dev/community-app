'use client';

import {
  ActionIcon,
  Badge,
  Group,
  NumberInput,
  Paper,
  Select,
  SimpleGrid,
  Stack,
  Switch,
  TagsInput,
  Text,
  TextInput,
  ThemeIcon,
  Tooltip,
} from '@mantine/core';
import { HiOutlineTrash } from 'react-icons/hi';
import type { SurveyQuestion } from '@/types';

const TYPES: { value: SurveyQuestion['type']; label: string }[] = [
  { value: 'text', label: 'Text' },
  { value: 'number', label: 'Number' },
  { value: 'choice', label: 'Choice' },
  { value: 'secret', label: 'Secret' },
];

/** Number field value: Mantine gives '' when cleared. */
const num = (value: string | number) => (value === '' ? null : Number(value));

const RULES_TITLE: Record<SurveyQuestion['type'], string> = {
  text: 'Default and length',
  secret: 'Length',
  number: 'Default and range',
  choice: 'Default',
};

const VARIABLE = /^[A-Za-z_][A-Za-z0-9_]*$/;

type Patch = (patch: Partial<SurveyQuestion>) => void;

/** What "Required" means for this question, given its default. */
function requiredHelp(q: SurveyQuestion) {
  if (!q.required) return 'Optional: left blank, the playbook’s own default for this variable applies.';
  const hasDefault = q.default !== null && q.default !== undefined && q.default !== '';
  return hasDefault
    ? 'Required: left blank, the default below is used.'
    : 'Required: a run can’t start without an answer. Workflow steps and schedules keep theirs.';
}

/** Header: the question as a whole (its name, type, required, remove). */
function QuestionHeader({ q, index, update, remove }: { q: SurveyQuestion; index: number; update: (patch: Partial<SurveyQuestion>) => void; remove: () => void }) {
  const name = q.label.trim() || 'New question';
  return (
    <Group
      justify="space-between"
      wrap="nowrap"
      gap="sm"
      px="sm"
      py={8}
      className="border-b border-line bg-[var(--bg-table-header)]"
    >
      <Group gap={8} wrap="nowrap" className="min-w-0">
        <ThemeIcon variant="light" color="grape" size={22} radius="xl" aria-hidden>
          <Text size="xs" fw={700}>
            {index + 1}
          </Text>
        </ThemeIcon>
        <Text size="sm" fw={600} truncate>
          {name}
        </Text>
        <Badge size="xs" variant="light" color="gray">
          {TYPES.find((t) => t.value === q.type)?.label}
        </Badge>
      </Group>
      <Group gap="xs" wrap="nowrap">
        <Switch
          size="sm"
          label="Required answer"
          checked={!!q.required}
          onChange={(e) => update({ required: e.currentTarget.checked })}
          aria-describedby={`survey-q${index}-required-help`}
        />
        <Tooltip label="Remove question">
          <ActionIcon
            variant="subtle"
            color="red"
            aria-label={`Remove question ${q.label || q.variable}`}
            onClick={remove}
          >
            <HiOutlineTrash size={16} />
          </ActionIcon>
        </Tooltip>
      </Group>
    </Group>
  );
}

/** Answer rules: grouped so none of them reads as part of "Required". */
function AnswerRules({ q, update }: { q: SurveyQuestion; update: Patch }) {
  return (
    <fieldset className="m-0 rounded-md border border-dashed border-line px-3 pb-3 pt-1">
      <legend className="px-1 text-xs font-medium text-content-secondary">
        {RULES_TITLE[q.type]}
      </legend>
      <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="sm">
        {q.type === 'number' && (
          <>
            <NumberInput
              label="Default"
              value={q.default ?? ''}
              onChange={(value) => update({ default: num(value) })}
            />
            <NumberInput label="Min" value={q.min ?? ''} onChange={(value) => update({ min: num(value) })} />
            <NumberInput label="Max" value={q.max ?? ''} onChange={(value) => update({ max: num(value) })} />
          </>
        )}
        {q.type === 'choice' && (
          <Select
            label="Default"
            data={q.choices ?? []}
            value={q.default == null ? null : String(q.default)}
            onChange={(value) => update({ default: value })}
            placeholder={q.choices?.length ? 'None' : 'Add choices first'}
            clearable
          />
        )}
        {(q.type === 'text' || q.type === 'secret') && (
          <>
            {q.type === 'text' && (
              <TextInput
                label="Default"
                value={q.default == null ? '' : String(q.default)}
                onChange={(e) => update({ default: e.currentTarget.value || null })}
              />
            )}
            <NumberInput
              label="Min length"
              min={0}
              value={q.min ?? ''}
              onChange={(value) => update({ min: num(value) })}
            />
            <NumberInput
              label="Max length"
              min={0}
              value={q.max ?? ''}
              onChange={(value) => update({ max: num(value) })}
            />
          </>
        )}
      </SimpleGrid>
    </fieldset>
  );
}

/** One question: what it asks, then its answer rules, then whether it must be answered. */
export function QuestionCard({
  q,
  index,
  update,
  remove,
}: {
  q: SurveyQuestion;
  index: number;
  update: (patch: Partial<SurveyQuestion>) => void;
  remove: () => void;
}) {
  return (
    <Paper withBorder radius="md" className="overflow-hidden">
      <QuestionHeader q={q} index={index} update={update} remove={remove} />

      <Stack gap="sm" p="sm">
        <Text id={`survey-q${index}-required-help`} size="xs" c="dimmed">
          {requiredHelp(q)}
        </Text>
        <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="sm">
          <TextInput
            label="Question"
            required
            value={q.label}
            onChange={(e) => update({ label: e.currentTarget.value })}
            maxLength={128}
          />
          <TextInput
            label="Variable"
            required
            value={q.variable}
            onChange={(e) => update({ variable: e.currentTarget.value })}
            styles={{ input: { fontFamily: 'monospace' } }}
            maxLength={64}
            error={VARIABLE.test(q.variable) ? undefined : 'Letters, digits and _, not starting with a digit'}
          />
          <Select
            label="Type"
            data={TYPES}
            value={q.type}
            allowDeselect={false}
            onChange={(value) =>
              value &&
              update({
                type: value as SurveyQuestion['type'],
                // What the new type can't keep goes.
                default: null,
                choices: value === 'choice' ? (q.choices ?? []) : undefined,
              })
            }
          />
        </SimpleGrid>
        <TextInput
          label="Help text"
          description="Shown under the question when someone answers it"
          value={q.description ?? ''}
          onChange={(e) => update({ description: e.currentTarget.value })}
          maxLength={512}
        />
        {q.type === 'choice' && (
          <TagsInput
            label="Choices"
            description="Press Enter after each one"
            value={q.choices ?? []}
            onChange={(choices) => update({ choices })}
          />
        )}

        <AnswerRules q={q} update={update} />
      </Stack>
    </Paper>
  );
}

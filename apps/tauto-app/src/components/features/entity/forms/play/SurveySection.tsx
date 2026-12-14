'use client';

import {
  Button,
  Group,
  Stack,
  Text,
  ThemeIcon,
} from '@mantine/core';
import type { UseFormReturnType } from '@mantine/form';
import { HiOutlineClipboardList, HiOutlinePlus } from 'react-icons/hi';
import { FormSection } from '@/components/ui/forms/FormSection';
import type { SurveyQuestion } from '@/types';
import { useListKeys } from '@/hooks/useListKeys';
import { QuestionCard } from './SurveyQuestionCard';

const blank = (index: number): SurveyQuestion => ({
  variable: `answer_${index + 1}`,
  label: '',
  type: 'text',
  required: false,
});

/**
 * The play's survey: questions asked at launch, each one an extra variable.
 * The API checks it again on save (variable names, choices, bounds).
 */
export function SurveySection({ form }: { form: UseFormReturnType<any> }) {
  const survey: SurveyQuestion[] = form.values.survey ?? [];
  const rowKeys = useListKeys(survey.length);
  const update = (index: number, patch: Partial<SurveyQuestion>) =>
    form.setFieldValue(
      'survey',
      survey.map((q, i) => (i === index ? { ...q, ...patch } : q))
    );
  const remove = (index: number) => {
    rowKeys.remove(index);
    form.setFieldValue(
      'survey',
      survey.filter((_, i) => i !== index)
    );
  };

  return (
    <FormSection
      title="Survey"
      icon={
        <ThemeIcon variant="light" color="grape" size="sm" radius="xl">
          <HiOutlineClipboardList size={13} />
        </ThemeIcon>
      }
      p="lg"
      radius="lg"
    >
      <Stack gap="sm">
        <Text size="xs" c="dimmed" className="[text-wrap:pretty]">
          Questions asked when someone runs this play. Each answer becomes an extra variable and
          wins over every other variable. Secret answers are stored encrypted and never shown again.
        </Text>
        {survey.map((q, index) => (
          <QuestionCard
            key={rowKeys.keys[index]}
            q={q}
            index={index}
            update={(patch) => update(index, patch)}
            remove={() => remove(index)}
          />
        ))}
        <Group>
          <Button
            variant="light"
            size="xs"
            leftSection={<HiOutlinePlus size={14} />}
            onClick={() => {
              rowKeys.add();
              form.setFieldValue('survey', [...survey, blank(survey.length)]);
            }}
            disabled={survey.length >= 50}
          >
            Add question
          </Button>
        </Group>
      </Stack>
    </FormSection>
  );
}


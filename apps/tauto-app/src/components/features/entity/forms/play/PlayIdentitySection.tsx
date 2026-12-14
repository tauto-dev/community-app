'use client';

import { TextInput, Select, ThemeIcon, SimpleGrid } from '@mantine/core';
import {
  HiOutlinePlay,
  HiOutlineDocumentText,
  HiOutlineCube,
  HiOutlineCollection,
} from 'react-icons/hi';
import type { UseFormReturnType } from '@mantine/form';
import { FormSection } from '@/components/ui/forms/FormSection';
import { FIELD_LIMITS, charCount, INPUT_WRAPPER_ORDER } from '@/lib/validation/field-limits';

export function PlayIdentitySection({
  form,
  projectsName,
  inventoriesName,
}: {
  form: UseFormReturnType<any>;
  projectsName: string[];
  inventoriesName: string[];
}) {
  return (
    <SimpleGrid cols={{ base: 1, md: 2 }} spacing="lg">
      <FormSection
        title="Identity"
        icon={
          <ThemeIcon variant="gradient" gradient={{ from: "violet", to: "grape", deg: 135 }} size="sm" radius="xl">
            <HiOutlinePlay size={13} />
          </ThemeIcon>
        }
        gradient="bg-gradient-to-br from-brand-50/70 to-fuchsia-50/40 dark:from-brand-900/25 dark:to-fuchsia-950/15"
        className="border-brand-200/60 dark:border-brand-800/40"
        p="lg"
        radius="lg"
      >
        <TextInput
          name="name"
          label="Name"
          placeholder="e.g. deploy-staging"
          leftSection={<HiOutlineDocumentText size={16} />}
          {...form.getInputProps("name")}
          required
          maxLength={FIELD_LIMITS.NAME}
          description={charCount(form.values.name, FIELD_LIMITS.NAME)}
          inputWrapperOrder={INPUT_WRAPPER_ORDER}
          classNames={{ input: "focus:border-brand-500 dark:focus:border-brand-400", description: "text-right" }}
        />
        <TextInput
          name="description"
          label="Description"
          placeholder="What this play does"
          leftSection={<HiOutlineDocumentText size={16} />}
          {...form.getInputProps("description")}
          maxLength={FIELD_LIMITS.DESCRIPTION}
          description={charCount(form.values.description, FIELD_LIMITS.DESCRIPTION)}
          inputWrapperOrder={INPUT_WRAPPER_ORDER}
          classNames={{ input: "focus:border-brand-500 dark:focus:border-brand-400", description: "text-right" }}
        />
      </FormSection>

      <FormSection
        title="Resources"
        icon={
          <ThemeIcon variant="gradient" gradient={{ from: "blue", to: "indigo", deg: 135 }} size="sm" radius="xl">
            <HiOutlineCube size={13} />
          </ThemeIcon>
        }
        gradient="bg-gradient-to-br from-blue-50/70 to-brand-50/40 dark:from-blue-950/25 dark:to-brand-900/15"
        className="border-blue-200/60 dark:border-blue-800/40"
        p="lg"
        radius="lg"
      >
        <Select
          label="Project"
          placeholder="Select a project"
          leftSection={<HiOutlineCube size={16} />}
          data={projectsName || []}
          searchable
          nothingFoundMessage="No matching project found..."
          {...form.getInputProps("project")}
          classNames={{ input: "focus:border-blue-500 dark:focus:border-blue-400" }}
        />
        <Select
          label="Inventory"
          placeholder="Select an inventory"
          leftSection={<HiOutlineCollection size={16} />}
          data={inventoriesName || []}
          searchable
          nothingFoundMessage="No matching inventory found..."
          {...form.getInputProps("inventory")}
          classNames={{ input: "focus:border-blue-500 dark:focus:border-blue-400" }}
        />
      </FormSection>
    </SimpleGrid>
  );
}

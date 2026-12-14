/**
 * Project Form Component
 * Handles create and update operations for projects
 */

'use client';

import { Select, Stack, TextInput } from '@mantine/core';
import {
  HiOutlineCube,
  HiOutlineDocumentText,
  HiOutlineGlobeAlt,
} from 'react-icons/hi';
import { FormActions } from '@/components/ui/forms/FormActions';
import { FormSection } from '@/components/ui/forms/FormSection';
import { useEntityForm } from '@/hooks/useEntityForm';
import {
  GIT_REPOSITORY_URL_MESSAGE,
  GIT_REPOSITORY_URL_PATTERN_HTML,
} from '@/lib/validation/git-url';
import { projectSchema } from '@/lib/validation/schemas';
import { zodResolver } from '@/lib/validation/schemas/resolver';
import { FIELD_LIMITS, charCount, INPUT_WRAPPER_ORDER } from '@/lib/validation/field-limits';
import type { Credential, Project } from '@/types/entities';

interface ProjectFormProps {
  namespace: string;
  initialData?: Project;
  credentials?: Credential[];
  projectName?: string;
}

export default function ProjectForm({
  namespace,
  initialData,
  credentials = [],
  projectName,
}: ProjectFormProps) {
  const credentialOptions = credentials.filter((c) => c.type !== 'galaxy').map((c) => c.name);
  const galaxyOptions = credentials.filter((c) => c.type === 'galaxy').map((c) => c.name);

  const { form, formAction, formState, isUpdateForm } = useEntityForm({
    formConfig: {
      initialValues: {
        name: initialData?.name ?? '',
        description: initialData?.description ?? '',
        url: initialData?.url ?? '',
        branch: initialData?.branch ?? '',
        path: initialData?.path ?? '',
        credential: initialData?.credential ?? '',
        galaxy_credential: initialData?.galaxy_credential ?? '',
      },
      validate: zodResolver(projectSchema),
    },
    group: 'projects',
    namespace,
    entityName: projectName,
    initialData,
    entityLabel: 'Project',
    redirectTo: `/core/${namespace}/projects`,
  });

  return (
    <form action={formAction}>
      <Stack gap="lg">
        <FormSection
          title="Project Information"
          icon={<HiOutlineCube size={20} />}
        >
          <TextInput
            name="name"
            label="Name"
            placeholder="e.g. deploy-backend"
            leftSection={<HiOutlineDocumentText size={16} />}
            key={form.key('name')}
            {...form.getInputProps('name')}
            required
            maxLength={FIELD_LIMITS.NAME}
            description={charCount(form.values.name, FIELD_LIMITS.NAME)}
            inputWrapperOrder={INPUT_WRAPPER_ORDER}
            classNames={{
              input: 'focus:border-brand-500 dark:focus:border-brand-400',
              description: 'text-right',
            }}
          />
          <TextInput
            name="description"
            label="Description"
            placeholder="What this project is used for"
            leftSection={<HiOutlineDocumentText size={16} />}
            key={form.key('description')}
            {...form.getInputProps('description')}
            maxLength={FIELD_LIMITS.DESCRIPTION}
            description={charCount(form.values.description, FIELD_LIMITS.DESCRIPTION)}
            inputWrapperOrder={INPUT_WRAPPER_ORDER}
            classNames={{
              input: 'focus:border-brand-500 dark:focus:border-brand-400',
              description: 'text-right',
            }}
          />
        </FormSection>

        <FormSection
          title="Repository Details"
          icon={<HiOutlineGlobeAlt size={20} />}
          iconClassName="text-blue-600 dark:text-blue-400"
          gradient={FormSection.SECONDARY_GRADIENT}
        >
          <TextInput
            name="url"
            label="URL"
            placeholder="https://github.com/org/repo.git"
            type="url"
            required
            pattern={GIT_REPOSITORY_URL_PATTERN_HTML}
            title={GIT_REPOSITORY_URL_MESSAGE}
            leftSection={<HiOutlineGlobeAlt size={16} />}
            key={form.key('url')}
            {...form.getInputProps('url')}
            maxLength={FIELD_LIMITS.PROJECT_URL}
            description={charCount(form.values.url, FIELD_LIMITS.PROJECT_URL)}
            inputWrapperOrder={INPUT_WRAPPER_ORDER}
            classNames={{
              input: 'focus:border-blue-500 dark:focus:border-blue-400',
              description: 'text-right',
            }}
          />
          <TextInput
            name="branch"
            label="Branch"
            placeholder="main"
            leftSection={<HiOutlineDocumentText size={16} />}
            key={form.key('branch')}
            {...form.getInputProps('branch')}
            maxLength={FIELD_LIMITS.PROJECT_BRANCH}
            description={charCount(form.values.branch, FIELD_LIMITS.PROJECT_BRANCH)}
            inputWrapperOrder={INPUT_WRAPPER_ORDER}
            classNames={{
              input: 'focus:border-blue-500 dark:focus:border-blue-400',
              description: 'text-right',
            }}
          />
          <TextInput
            name="path"
            label="Playbook Path"
            placeholder="e.g. ansible/playbooks"
            leftSection={<HiOutlineDocumentText size={16} />}
            key={form.key('path')}
            {...form.getInputProps('path')}
            maxLength={FIELD_LIMITS.PROJECT_PATH}
            description={charCount(form.values.path, FIELD_LIMITS.PROJECT_PATH)}
            inputWrapperOrder={INPUT_WRAPPER_ORDER}
            classNames={{
              input: 'focus:border-blue-500 dark:focus:border-blue-400',
              description: 'text-right',
            }}
          />
          <Select
            name="credential"
            label="Credential"
            placeholder="Select a credential"
            data={credentialOptions}
            searchable
            nothingFoundMessage="No matching credential found..."
            key={form.key('credential')}
            {...form.getInputProps('credential')}
            classNames={{
              input: 'focus:border-blue-500 dark:focus:border-blue-400',
            }}
          />
          <Select
            name="galaxy_credential"
            label="Galaxy server"
            placeholder={galaxyOptions.length ? 'Public Galaxy' : 'Public Galaxy (no Galaxy credentials yet)'}
            description="Where requirements.yml installs collections from. Create one under Credentials (type Galaxy) for a Private Automation Hub."
            data={galaxyOptions}
            clearable
            searchable
            key={form.key('galaxy_credential')}
            {...form.getInputProps('galaxy_credential')}
            classNames={{
              input: 'focus:border-blue-500 dark:focus:border-blue-400',
            }}
          />
        </FormSection>

      </Stack>

      <FormActions
        error={formState?.error}
        cancelHref={`/core/${namespace}/projects`}
        submitLabel={isUpdateForm ? 'Update Project' : 'Create Project'}
        pendingText={isUpdateForm ? 'Updating…' : 'Creating…'}
      />
    </form>
  );
}

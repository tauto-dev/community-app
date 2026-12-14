"use client";

import dynamic from "next/dynamic";
import { TextInput, Select, Stack, Skeleton } from "@mantine/core";
import { useState } from "react";
import { HostFormProps, Credential } from "@/types";
import { HiOutlineServer, HiOutlineDocumentText, HiOutlineGlobeAlt } from "react-icons/hi";
import { hostSchema } from "@/lib/validation/schemas";
import { zodResolver } from "@/lib/validation/schemas/resolver";
import { FIELD_LIMITS, charCount, INPUT_WRAPPER_ORDER } from "@/lib/validation/field-limits";
import { FormActions } from "@/components/ui/forms/FormActions";
import { FormSection } from "@/components/ui/forms/FormSection";
import { useEntityForm } from "@/hooks/useEntityForm";

// Dynamic import for heavy @uiw/react-codemirror library
const YamlCodeWindow = dynamic(() => import("@/components/ui/inputs/YamlCodeWindow"), {
  ssr: false,
  loading: () => <Skeleton height={300} radius="md" />,
});

export default function HostForm({
  initialData,
  credentials,
  entityName,
  namespace,
}: HostFormProps) {
  const [yamlError, setYamlError] = useState<string | null>(null);
  const credentialsName = credentials
    ? credentials.map((credential: Credential) => credential.name)
    : [];

  const { form, formAction, formState, isUpdateForm } = useEntityForm({
    formConfig: {
      initialValues: {
        name: initialData?.name ?? "",
        description: initialData?.description ?? "",
        hostname: initialData?.hostname ?? "",
        ip: initialData?.ip ?? "",
        credential: initialData?.credential ?? "",
        environment: initialData?.environment ?? "",
      },
      validate: zodResolver(hostSchema),
    },
    group: "hosts",
    namespace,
    entityName,
    initialData,
    entityLabel: "Host",
    redirectTo: `/core/${namespace}/hosts`,
  });

  return (
    <form action={formAction}>
      <Stack gap="lg">
        <FormSection
          title="Host Information"
          icon={<HiOutlineServer size={20} />}
        >
          <TextInput
            name="name"
            label="Name"
            placeholder="e.g. web-server-01"
            leftSection={<HiOutlineDocumentText size={16} />}
            {...form.getInputProps("name")}
            required
            maxLength={FIELD_LIMITS.NAME}
            description={charCount(form.values.name, FIELD_LIMITS.NAME)}
            inputWrapperOrder={INPUT_WRAPPER_ORDER}
            classNames={{
              input: "focus:border-brand-500 dark:focus:border-brand-400",
              description: "text-right",
            }}
          />
          <TextInput
            name="description"
            label="Description"
            placeholder="Brief purpose or location of this host"
            leftSection={<HiOutlineDocumentText size={16} />}
            {...form.getInputProps("description")}
            maxLength={FIELD_LIMITS.DESCRIPTION}
            description={charCount(form.values.description, FIELD_LIMITS.DESCRIPTION)}
            inputWrapperOrder={INPUT_WRAPPER_ORDER}
            classNames={{
              input: "focus:border-brand-500 dark:focus:border-brand-400",
              description: "text-right",
            }}
          />
        </FormSection>

        <FormSection
          title="Connection Details"
          icon={<HiOutlineGlobeAlt size={20} />}
          iconClassName="text-blue-600 dark:text-blue-400"
          gradient={FormSection.SECONDARY_GRADIENT}
        >
          <TextInput
            name="hostname"
            label="Hostname"
            placeholder="e.g. server.example.com"
            leftSection={<HiOutlineServer size={16} />}
            {...form.getInputProps("hostname")}
            maxLength={FIELD_LIMITS.HOSTNAME}
            description={charCount(form.values.hostname, FIELD_LIMITS.HOSTNAME)}
            inputWrapperOrder={INPUT_WRAPPER_ORDER}
            classNames={{
              input: "focus:border-blue-500 dark:focus:border-blue-400",
              description: "text-right",
            }}
          />
          <TextInput
            name="ip"
            label="IP Address"
            placeholder="192.168.1.1 or 2001:db8::1"
            leftSection={<HiOutlineGlobeAlt size={16} />}
            {...form.getInputProps("ip")}
            maxLength={FIELD_LIMITS.IP}
            description={charCount(form.values.ip, FIELD_LIMITS.IP)}
            inputWrapperOrder={INPUT_WRAPPER_ORDER}
            classNames={{
              input: "focus:border-blue-500 dark:focus:border-blue-400",
              description: "text-right",
            }}
          />
          <Select
            name="credential"
            label="Credential"
            placeholder="Select a credential"
            data={credentialsName}
            searchable
            nothingFoundMessage="No matching credential found..."
            {...form.getInputProps("credential")}
            required
            classNames={{
              input: "focus:border-blue-500 dark:focus:border-blue-400",
            }}
          />
        </FormSection>

        <YamlCodeWindow form={form} yamlError={yamlError} setYamlError={setYamlError} />
      </Stack>

      <FormActions
        error={formState?.error}
        cancelHref={`/core/${namespace}/hosts`}
        submitLabel={isUpdateForm ? "Update Host" : "Create Host"}
        pendingText={isUpdateForm ? "Updating…" : "Creating…"}
        submitDisabled={Boolean(yamlError)}
      />
    </form>
  );
}

"use client";

import { useState } from "react";
import {
  TextInput,
  Stack,
  Group,
  SegmentedControl,
  Box,
} from "@mantine/core";
import { CredentialFormProps, CredentialType } from "@/types";
import { FormActions } from "@/components/ui/forms/FormActions";
import {
  HiOutlineDocumentText,
  HiOutlineLockClosed,
  HiOutlineServer,
  HiOutlineCode,
  HiOutlineCube,
  HiOutlineCloud,
} from "react-icons/hi";
import {
  credentialServerSchema,
  credentialGitSchema,
  credentialVaultSchema,
  credentialGalaxySchema,
  credentialCloudSchema,
} from "@/lib/validation/schemas";
import { zodResolver } from "@/lib/validation/schemas/resolver";
import { FIELD_LIMITS, charCount, INPUT_WRAPPER_ORDER } from "@/lib/validation/field-limits";
import { useEntityForm } from "@/hooks/useEntityForm";
import VaultCredentialFields from "./VaultCredentialFields";
import GitCredentialFields from "./GitCredentialFields";
import GalaxyCredentialFields from "./GalaxyCredentialFields";
import CloudCredentialFields from "./CloudCredentialFields";
import { SECRET_STORE_TYPES, isCloudType } from "./cloudTypes";
import ExternalSecretsSection, { type InputSource } from "./ExternalSecretsSection";
import ServerCredentialFields from "./ServerCredentialFields";

const MASKED_VALUE = "••••••••";

type CredentialData = CredentialFormProps["initialData"];

const TYPE_SEGMENTS = [
  {
    label: (
      <Group gap="xs" justify="center">
        <HiOutlineServer size={16} />
        <span>Server (SSH)</span>
      </Group>
    ),
    value: "server",
  },
  {
    label: (
      <Group gap="xs" justify="center">
        <HiOutlineCode size={16} />
        <span>Git</span>
      </Group>
    ),
    value: "git",
  },
  {
    label: (
      <Group gap="xs" justify="center">
        <HiOutlineLockClosed size={16} />
        <span>Vault</span>
      </Group>
    ),
    value: "vault",
  },
  {
    label: (
      <Group gap="xs" justify="center">
        <HiOutlineCube size={16} />
        <span>Galaxy</span>
      </Group>
    ),
    value: "galaxy",
  },
  {
    label: (
      <Group gap="xs" justify="center">
        <HiOutlineCloud size={16} />
        <span>Cloud</span>
      </Group>
    ),
    value: "cloud",
  },
];

const SEGMENT_COLOR: Partial<Record<CredentialType, string>> = { server: "blue", git: "teal", galaxy: "orange" };

const SCHEMAS = {
  server: credentialServerSchema,
  git: credentialGitSchema,
  vault: credentialVaultSchema,
  galaxy: credentialGalaxySchema,
};

const credentialSchema = (type: CredentialType) =>
  isCloudType(type) ? credentialCloudSchema : SCHEMAS[type as keyof typeof SCHEMAS];

/** The form's first values: the saved credential's, or empty. Cloud and store fields come from `inputs`. */
function credentialInitialValues(initialData: CredentialData) {
  return {
    name: initialData?.name ?? "",
    type: initialData?.type ?? "server",
    description: initialData?.description ?? "",
    username: initialData?.username ?? "",
    password: initialData?.password ?? "",
    root_password: initialData?.root_password ?? "",
    key: initialData?.key ?? "",
    token: initialData?.token ?? "",
    url: initialData?.url ?? "",
    auth_url: initialData?.auth_url ?? "",
    tenant: String(initialData?.inputs?.tenant ?? ""),
    subscription: String(initialData?.inputs?.subscription ?? ""),
    project: String(initialData?.inputs?.project ?? ""),
    host: String(initialData?.inputs?.host ?? ""),
    validate_certs: initialData?.inputs?.validate_certs !== false,
    namespace: String(initialData?.inputs?.namespace ?? ""),
    kv_mount: String(initialData?.inputs?.kv_mount ?? ""),
    auth_mount: String(initialData?.inputs?.auth_mount ?? ""),
    region: String(initialData?.inputs?.region ?? ""),
  };
}

/** The external secrets the credential already reads from. */
function savedSources(initialData: CredentialData) {
  const sources = (initialData as { input_sources?: InputSource[] } | undefined)?.input_sources ?? [];
  return sources.map((s) => ({ ...s, key: s.key ?? "", version: s.version ?? "" }));
}

const CredentialForm = ({
  initialData,
  entityName,
  namespace,
  secretStores = [],
}: CredentialFormProps & { secretStores?: string[] }) => {
  const [credentialType, setCredentialType] = useState<CredentialType>(() => initialData?.type ?? "server");

  const { form, formAction, formState, isUpdateForm } = useEntityForm({
    formConfig: {
      initialValues: credentialInitialValues(initialData),
      validate: zodResolver(credentialSchema(credentialType)),
    },
    group: "credentials",
    namespace,
    entityName,
    initialData,
    entityLabel: "Credential",
    redirectTo: `/core/${namespace}/credentials`,
  });

  const handleTypeChange = (value: string) => {
    // "cloud" is one segment for four providers; AWS until one is picked.
    const newType = (value === "cloud" ? "aws" : value) as CredentialType;
    setCredentialType(newType);
    form.setFieldValue("type", newType);
  };

  const isServer = credentialType === "server";
  const isGit = credentialType === "git";
  const isVault = credentialType === "vault";
  const isGalaxy = credentialType === "galaxy";
  const isCloud = isCloudType(credentialType);

  return (
    <form action={formAction}>
      <Stack gap="sm">
        <SegmentedControl
          value={isCloud ? "cloud" : credentialType}
          onChange={handleTypeChange}
          data={TYPE_SEGMENTS}
          fullWidth
          color={isCloud ? "cyan" : SEGMENT_COLOR[credentialType] ?? "grape"}
        />
        <input type="hidden" name="type" value={credentialType} />

        <TextInput
          name="name"
          label="Name"
          placeholder="Credential name"
          leftSection={<HiOutlineDocumentText size={16} />}
          {...form.getInputProps("name")}
          required
          maxLength={FIELD_LIMITS.NAME}
          description={charCount(form.values.name, FIELD_LIMITS.NAME)}
          inputWrapperOrder={INPUT_WRAPPER_ORDER}
          classNames={{ description: "text-right" }}
        />

        <TextInput
          name="description"
          label="Description"
          placeholder="Brief description"
          leftSection={<HiOutlineDocumentText size={16} />}
          {...form.getInputProps("description")}
          maxLength={FIELD_LIMITS.DESCRIPTION}
          description={charCount(form.values.description, FIELD_LIMITS.DESCRIPTION)}
          inputWrapperOrder={INPUT_WRAPPER_ORDER}
          classNames={{ description: "text-right" }}
        />

        <Box style={{ display: 'grid' }}>
          <ServerCredentialFields
            form={form}
            isVisible={isServer}
            maskedValue={MASKED_VALUE}
          />
          <GitCredentialFields
            form={form}
            isVisible={isGit}
            isGit={isGit}
            maskedValue={MASKED_VALUE}
          />
          <VaultCredentialFields form={form} isVisible={isVault} maskedValue={MASKED_VALUE} />
          <GalaxyCredentialFields form={form} isVisible={isGalaxy} maskedValue={MASKED_VALUE} />
          <CloudCredentialFields
            form={form}
            provider={isCloud ? credentialType : null}
            onProviderChange={handleTypeChange}
            maskedValue={MASKED_VALUE}
          />
        </Box>

        {!SECRET_STORE_TYPES.includes(credentialType as never) && (
          <ExternalSecretsSection
            key={credentialType}
            credentialType={credentialType}
            stores={secretStores.filter((name) => name !== initialData?.name)}
            initial={savedSources(initialData)}
            send={(initialData as { input_sources?: unknown } | undefined)?.input_sources !== undefined}
          />
        )}
      </Stack>

      <FormActions
        error={formState?.error}
        cancelHref={`/core/${namespace}/credentials`}
        submitLabel={isUpdateForm ? "Update Credential" : "Create Credential"}
        pendingText={isUpdateForm ? "Updating…" : "Creating…"}
      />
    </form>
  );
};

export default CredentialForm;

"use client";

import { useResourceView } from "@/contexts/ResourceViewContext";
import dynamic from "next/dynamic";
import {
  TextInput,
  MultiSelect,
  Stack,
  SegmentedControl,
  Group,
  Text,
  Skeleton,
  Textarea,
} from "@mantine/core";
import { useEffect, useState } from "react";
import { InventoryFormProps, Host } from "@/types";
import { HiOutlineCollection, HiOutlineDocumentText, HiOutlineKey, HiOutlineServer } from "react-icons/hi";

const GROUPS_PLACEHOLDER = `# Ansible groups: host names from this inventory
web:
  hosts: [web-1, web-2]
  vars:
    http_port: 80
  children: [canary]
canary:
  hosts: [web-1]`;
import { useModalSize } from "@/components/ui/layout/Modal";
import { inventorySchema } from "@/lib/validation/schemas";
import { zodResolver } from "@/lib/validation/schemas/resolver";
import { FIELD_LIMITS, charCount, INPUT_WRAPPER_ORDER } from "@/lib/validation/field-limits";
import { FormActions } from "@/components/ui/forms/FormActions";
import { FormSection } from "@/components/ui/forms/FormSection";
import { useEntityForm } from "@/hooks/useEntityForm";

// Dynamic imports for heavy libraries
const InventoryVisualBuilder = dynamic(
  () => import("@/components/features/canvas/builder").then((mod) => ({ default: mod.InventoryVisualBuilder })),
  {
    ssr: false,
    loading: () => <Skeleton height={400} radius="md" />,
  }
);

const YamlCodeWindow = dynamic(() => import("@/components/ui/inputs/YamlCodeWindow"), {
  ssr: false,
  loading: () => <Skeleton height={300} radius="md" />,
});

/** The form's starting values: the inventory being edited, or a blank one. */
function inventoryInitialValues(initialData: InventoryFormProps["initialData"]) {
  return {
    name: initialData?.name ?? "",
    description: initialData?.description ?? "",
    environment: initialData?.environment ?? "",
    groups: initialData?.groups ?? "",
    known_hosts: initialData?.known_hosts ?? "",
    hosts: initialData?.hosts ?? [],
  };
}

export default function InventoryForm({
  initialData,
  hosts,
  entityName,
  namespace,
}: InventoryFormProps) {
  const hostsName = hosts ? hosts.map((host: Host) => host.name) : [];
  const [view, setView] = useState<"form" | "visual">(useResourceView().view);
  const [yamlError, setYamlError] = useState<string | null>(null);
  const [groupsError, setGroupsError] = useState<string | null>(null);
  const modalSize = useModalSize();

  const { form, formAction, formState, isUpdateForm } = useEntityForm({
    formConfig: {
      initialValues: inventoryInitialValues(initialData),
      validate: zodResolver(inventorySchema),
    },
    group: "inventories",
    namespace,
    entityName,
    initialData,
    entityLabel: "Inventory",
    redirectTo: `/core/${namespace}/inventories`,
  });

  useEffect(() => {
    if (!modalSize) return;
    if (view === "visual") modalSize.requestAtLeast("xl");
    else modalSize.reset();
  }, [modalSize, view]);

  return (
    <form action={formAction}>
      <Stack gap="lg">
        <Group justify="space-between" align="center">
          <Text size="sm" fw={600} c="dimmed">
            Editor mode
          </Text>
          <SegmentedControl
            value={view}
            onChange={(next) => setView(next as "form" | "visual")}
            data={[
              { label: "Form", value: "form" },
              { label: "Visual", value: "visual" },
            ]}
          />
        </Group>

        {view === "visual" && (
          <InventoryVisualBuilder
            form={form}
            hosts={hostsName}
            namespace={namespace}
            isUpdateForm={isUpdateForm}
          />
        )}

        <div style={{ display: view === "form" ? "block" : "none" }}>
          <fieldset disabled={view !== "form"} className="m-0 p-0 border-0">
            <Stack gap="md">
              <FormSection
                title="Inventory Information"
                icon={<HiOutlineCollection size={20} />}
              >
                <TextInput
                  name="name"
                  label="Name"
                  placeholder="e.g. production-hosts"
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
                  placeholder="What this inventory groups together"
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
                title="Select Hosts"
                icon={<HiOutlineServer size={20} />}
                iconClassName="text-blue-600 dark:text-blue-400"
                gradient={FormSection.SECONDARY_GRADIENT}
              >
                <MultiSelect
                  name="hosts"
                  label="Hosts"
                  placeholder="Select hosts"
                  leftSection={<HiOutlineServer size={16} />}
                  data={hostsName || []}
                  searchable
                  nothingFoundMessage="No matching hosts found..."
                  {...form.getInputProps("hosts")}
                  classNames={{
                    input: "focus:border-blue-500 dark:focus:border-blue-400",
                  }}
                />
              </FormSection>

              <YamlCodeWindow form={form} yamlError={yamlError} setYamlError={setYamlError} />

              <YamlCodeWindow
                form={form}
                field="groups"
                title="Groups"
                placeholder={GROUPS_PLACEHOLDER}
                yamlError={groupsError}
                setYamlError={setGroupsError}
              />

              <FormSection title="Pinned SSH host keys" icon={<HiOutlineKey size={20} />}>
                <Textarea
                  name="known_hosts"
                  label="known_hosts"
                  description="Optional. One line per host, as printed by ssh-keyscan. When set, runs on this inventory refuse any host whose key is missing or has changed; when empty, keys are trusted on first use."
                  placeholder="web-1.example.com ssh-ed25519 AAAAC3Nza..."
                  autosize
                  minRows={2}
                  maxRows={8}
                  styles={{ input: { fontFamily: "var(--mantine-font-family-monospace)" } }}
                  {...form.getInputProps("known_hosts")}
                />
              </FormSection>
            </Stack>
          </fieldset>
        </div>

        {/* The visual builder's Groups node edits form.values.groups; send them from here. */}
        {view === "visual" && <input type="hidden" name="groups" value={form.values.groups} />}
        {view === "visual" && <input type="hidden" name="known_hosts" value={form.values.known_hosts} />}

      </Stack>

      <FormActions
        error={formState?.error}
        cancelHref={`/core/${namespace}/inventories`}
        submitLabel={isUpdateForm ? "Update Inventory" : "Create Inventory"}
        pendingText={isUpdateForm ? "Updating…" : "Creating…"}
        submitDisabled={Boolean(yamlError || groupsError)}
      />
    </form>
  );
}

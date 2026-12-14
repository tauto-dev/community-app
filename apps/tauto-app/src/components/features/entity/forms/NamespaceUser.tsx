"use client";

import { useMemo } from "react";
import { TextInput, MultiSelect, Stack, Text } from "@mantine/core";
import { NamespaceUserFormProps, IAMRole } from "@/types";
import { HiOutlineUser, HiOutlineUserGroup } from "react-icons/hi";
import { namespaceUserSchema } from "@/lib/validation/schemas";
import { zodResolver } from "@/lib/validation/schemas/resolver";
import { FIELD_LIMITS, charCount, INPUT_WRAPPER_ORDER } from "@/lib/validation/field-limits";
import { FormActions } from "@/components/ui/forms/FormActions";
import { FormSection } from "@/components/ui/forms/FormSection";
import { useEntityForm } from "@/hooks/useEntityForm";
import { SsoRoleLockBanner } from "@/edition";
import { missingGrants } from "@/components/ui/forms/permissions/utils";

const NamespaceUserForm = ({
  initialData,
  roles,
  entityName,
  namespace,
  ssoManagesRoles,
  ssoProviderName,
  grantable,
}: NamespaceUserFormProps) => {
  // A role that grants more than the editor has can't be added (the API
  // refuses it too); one the user already holds stays removable.
  const roleOptions = useMemo(() => {
    const held = new Set(initialData?.roles ?? []);
    return (roles ?? []).map((role: IAMRole) => {
      const missing = held.has(role.name) ? [] : missingGrants(role.endpoints, grantable);
      return { value: role.name, label: role.name, disabled: missing.length > 0, missing };
    });
  }, [roles, grantable, initialData?.roles]);
  const missingByRole = useMemo(
    () => Object.fromEntries(roleOptions.map((o) => [o.value, o.missing])),
    [roleOptions]
  );

  const { form, formAction, formState, isUpdateForm } = useEntityForm({
    formConfig: {
      initialValues: {
        name: initialData?.name ?? "",
        roles: initialData?.roles ?? [],
      },
      validate: zodResolver(namespaceUserSchema),
    },
    group: "users",
    namespace,
    entityName,
    initialData,
    entityLabel: "User",
    redirectTo: `/core/${namespace}/users`,
  });

  const syncHref = `/core/${namespace}/workspace#section-security`;

  return (
    <form action={formAction}>
      <Stack gap="lg">
        <FormSection
          title="User Information"
          icon={<HiOutlineUser size={20} />}
        >
          <TextInput
            name="name"
            label="Name"
            placeholder="e.g. jane.doe"
            leftSection={<HiOutlineUser size={16} />}
            disabled={isUpdateForm}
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
        </FormSection>

        <FormSection
          title="Assign IAM Roles"
          icon={<HiOutlineUserGroup size={20} />}
          iconClassName="text-blue-600 dark:text-blue-400"
          gradient={FormSection.SECONDARY_GRADIENT}
        >
          {ssoManagesRoles && (
            <SsoRoleLockBanner
              providerName={ssoProviderName}
              syncHref={syncHref}
            />
          )}
          <MultiSelect
            name="roles"
            label="IAM Roles"
            placeholder={ssoManagesRoles ? "Managed by identity provider" : "Select IAM roles"}
            leftSection={<HiOutlineUserGroup size={16} />}
            data={roleOptions}
            renderOption={({ option }) => (
              <div>
                <Text size="sm">{option.label}</Text>
                {(missingByRole[option.value]?.length ?? 0) > 0 && (
                  <Text size="xs" c="dimmed">
                    Grants {missingByRole[option.value]?.join(", ")}, which you don&apos;t have
                  </Text>
                )}
              </div>
            )}
            description={
              ssoManagesRoles ? undefined : "Roles that grant more than your own access are greyed out."
            }
            searchable={!ssoManagesRoles}
            readOnly={ssoManagesRoles}
            nothingFoundMessage="No matching IAM roles found..."
            {...form.getInputProps("roles")}
            aria-disabled={ssoManagesRoles ? "true" : undefined}
            aria-describedby={ssoManagesRoles ? "sso-roles-lock-note" : undefined}
            classNames={{
              input: ssoManagesRoles
                ? "opacity-60 cursor-not-allowed"
                : "focus:border-blue-500 dark:focus:border-blue-400",
            }}
          />
          {ssoManagesRoles && (
            <span id="sso-roles-lock-note" className="sr-only">
              Role assignment is managed by your identity provider. Changes are not saved.
            </span>
          )}
        </FormSection>

      </Stack>

      <FormActions
        error={formState?.error}
        cancelHref={`/core/${namespace}/users`}
        submitLabel={isUpdateForm ? "Update User" : "Add User"}
        pendingText={isUpdateForm ? "Updating…" : "Adding…"}
      />
    </form>
  );
};

export default NamespaceUserForm;

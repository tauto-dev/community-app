"use client";

import { TextInput, Stack, Alert, Text } from "@mantine/core";
import { useState, useMemo } from "react";
import { IAMRole, IAMRoleFormProps } from "@/types";
import PermissionMatrix from "@/components/ui/forms/PermissionMatrix";
import { PermissionsMap } from "@/components/ui/forms/permissions/types";
import { grantCeiling } from "@/components/ui/forms/permissions/utils";
import { HiOutlineTag, HiOutlineIdentification, HiOutlineDocumentText, HiOutlineShieldCheck, HiOutlineLockClosed } from "react-icons/hi";
import { roleSchema } from "@/lib/validation/schemas";
import { zodResolver } from "@/lib/validation/schemas/resolver";
import { FIELD_LIMITS, charCount, INPUT_WRAPPER_ORDER } from "@/lib/validation/field-limits";
import { FormActions } from "@/components/ui/forms/FormActions";
import { FormSection } from "@/components/ui/forms/FormSection";
import { useEntityForm } from "@/hooks/useEntityForm";

interface ExtendedFormProps extends IAMRoleFormProps {
  availableEndpoints?: string[];
  endpointDisplayNames?: Record<string, string>;
  /** The editor's own flags in this namespace: a role can't be given more. */
  grantable: PermissionsMap;
  namespace: string;
  initialData?: IAMRole;
  entityName?: string;
}

const EMPTY_ENDPOINTS: string[] = [];
const EMPTY_ENDPOINT_DISPLAY_NAMES: Record<string, string> = {};

// Mirrors api/tenant/routes/v1/roles.py PROTECTED_ROLE_FLOORS — keep in sync.
// The admin role's roles:rw can never be removed here; the backend enforces
// this authoritatively regardless of what the UI allows.
const ADMIN_ROLE_FLOOR: PermissionsMap = { roles: 'rw' };

const IAMRoleForm = ({
  initialData,
  entityName,
  namespace,
  availableEndpoints = EMPTY_ENDPOINTS,
  endpointDisplayNames = EMPTY_ENDPOINT_DISPLAY_NAMES,
  grantable,
}: ExtendedFormProps) => {
  const [permissions, setPermissions] = useState<PermissionsMap>(() => {
    try {
      return initialData?.endpoints ? (typeof initialData.endpoints === "string" ? JSON.parse(initialData.endpoints) : (initialData.endpoints as any)) : {};
    } catch {
      return {};
    }
  });

  const { form, formAction, formState, isUpdateForm } = useEntityForm({
    formConfig: {
      initialValues: {
        name: initialData?.name ?? "",
        description: initialData?.description ?? "",
        endpoints: JSON.stringify(permissions),
      },
      validate: zodResolver(roleSchema),
    },
    group: "roles",
    namespace,
    entityName,
    initialData,
    entityLabel: "IAM Role",
    redirectTo: `/core/${namespace}/workspace/iam`,
  });

  const isBuiltInAdminRole = isUpdateForm && initialData?.name?.toLowerCase() === 'admin';

  // Ceiling from the role as opened (not as edited): lowering a flag you don't
  // have must not let you raise it back.
  const [initialPermissions] = useState(permissions);
  const allowedFlags = useMemo(() => grantCeiling(grantable, initialPermissions), [grantable, initialPermissions]);
  const endpoints = useMemo(() => availableEndpoints.filter((ep) => ep in allowedFlags), [availableEndpoints, allowedFlags]);

  // The form value feeds the zod validation and the submitted hidden input.
  const changePermissions = (next: PermissionsMap) => {
    setPermissions(next);
    form.setFieldValue("endpoints", JSON.stringify(next));
  };

  return (
    <form action={formAction}>
      <Stack gap="lg">
        <FormSection
          title="General Information"
          icon={<HiOutlineTag size={20} />}
        >
          <TextInput
            name="name"
            label="Name"
            placeholder="e.g. deployer"
            leftSection={<HiOutlineIdentification size={16} />}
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
          <TextInput
            name="description"
            label="Description"
            placeholder="What this IAM role can access"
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
          title="IAM Permissions"
          icon={<HiOutlineShieldCheck size={20} />}
          iconClassName="text-blue-600 dark:text-blue-400"
          gradient={FormSection.SECONDARY_GRADIENT}
        >
          {isBuiltInAdminRole && (
            <Alert
              icon={<HiOutlineLockClosed size={16} />}
              color="blue"
              variant="light"
              mb="sm"
            >
              This is the built-in admin role. Role management access (read + write) can&apos;t
              be removed, to avoid locking everyone out.
            </Alert>
          )}
          <Text size="sm" c="dimmed" mb="xs">
            Only resources you have access to are listed. Levels above your own roles are greyed
            out: a role can&apos;t grant more than you have.
          </Text>
          <PermissionMatrix
            endpoints={endpoints}
            value={permissions}
            onChange={changePermissions}
            displayNames={endpointDisplayNames}
            lockedFlags={isBuiltInAdminRole ? ADMIN_ROLE_FLOOR : undefined}
            allowedFlags={allowedFlags}
          />
          <input type="hidden" name="endpoints" value={form.values.endpoints} />
        </FormSection>

      </Stack>

      <FormActions
        error={formState?.error}
        cancelHref={`/core/${namespace}/workspace/iam`}
        submitLabel={isUpdateForm ? "Update IAM Role" : "Create IAM Role"}
        pendingText={isUpdateForm ? "Updating…" : "Creating…"}
      />
    </form>
  );
};

export default IAMRoleForm;


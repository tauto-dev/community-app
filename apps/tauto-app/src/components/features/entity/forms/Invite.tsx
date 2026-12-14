"use client";

import { TextInput, Text, Stack, Badge, Checkbox, Paper, Group, Button } from "@mantine/core";
import { CopyLinkButton } from "@/components/ui/buttons/CopyLinkButton";
import { useSuccessNavigation } from "@/hooks/useSuccessNavigation";
import { createInvitationAction } from "@/server/actions/invitation.actions";
import { IAMRole } from "@/types";
import { useActionState, useMemo, useState } from "react";
import { HiOutlineLink, HiOutlineMail, HiOutlineUser, HiOutlineUserGroup } from "react-icons/hi";
import { useFormNotification } from "@/hooks/useFormNotification";
import { FIELD_LIMITS, charCount, INPUT_WRAPPER_ORDER } from "@/lib/validation/field-limits";
import { FormActions } from "@/components/ui/forms/FormActions";
import { FormSection } from "@/components/ui/forms/FormSection";
import { missingGrants } from "@/components/ui/forms/permissions/utils";

const initialState: { error: string; success?: boolean; inviteUrl?: string } = {
  error: "",
};

interface InviteFormProps {
  namespace: string;
  availableRoles: IAMRole[];
  /** The inviter's own flags here: roles granting more can't be offered. */
  grantable: Record<string, string>;
  /** Community: no email goes out, the inviter copies a link. */
  isCommunity?: boolean;
}

export default function InviteForm({
  namespace,
  availableRoles,
  grantable,
  isCommunity = false,
}: InviteFormProps) {
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
  const selectedRolesSet = useMemo(() => new Set(selectedRoles), [selectedRoles]);
  const [identifierValue, setIdentifierValue] = useState('');
  const [formState, formAction] = useActionState<{ success?: boolean; error: string; inviteUrl?: string }, FormData>(
    (prevState, form: FormData) => createInvitationAction(form, namespace),
    initialState
  );

  const navigate = useSuccessNavigation();
  const redirectTo = `/core/${namespace}/workspace`;
  const inviteUrl = formState?.success ? formState.inviteUrl : undefined;

  // With a link to hand over the form stays open; closing is the user's call.
  useFormNotification(inviteUrl ? null : formState, {
    entity: 'Invitation',
    action: 'created',
    redirectTo,
  });

  const handleRoleToggle = (roleName: string) => {
    setSelectedRoles((prev) =>
      prev.includes(roleName)
        ? prev.filter((r) => r !== roleName)
        : [...prev, roleName]
    );
  };

  if (inviteUrl) {
    return (
      <Stack gap="md">
        <Text size="sm">Invitation created. Share this link with the invitee; it works once.</Text>
        <TextInput label="Invite link" value={inviteUrl} readOnly onFocus={(e) => e.currentTarget.select()} />
        <Group justify="flex-end">
          <CopyLinkButton value={inviteUrl} />
          <Button onClick={() => navigate(redirectTo)}>Done</Button>
        </Group>
      </Stack>
    );
  }

  return (
    <form action={formAction}>
      <Stack gap="lg">
        <FormSection
          title="User Information"
          icon={<HiOutlineUser size={20} />}
        >
          <TextInput
            name="identifier"
            label="Username or Email"
            placeholder="Enter username or email address"
            leftSection={<HiOutlineMail size={16} />}
            required
            value={identifierValue}
            onChange={(e) => setIdentifierValue(e.target.value)}
            maxLength={FIELD_LIMITS.INVITE_IDENTIFIER}
            description={charCount(identifierValue, FIELD_LIMITS.INVITE_IDENTIFIER)}
            inputWrapperOrder={INPUT_WRAPPER_ORDER}
            classNames={{
              input: "focus:border-brand-500 dark:focus:border-brand-400",
              description: "text-right",
            }}
          />
          <Text size="xs" c="dimmed" className="italic">
            The user must have an account to receive the invitation
          </Text>
        </FormSection>

        <FormSection
          title="Assign IAM Roles"
          icon={<HiOutlineUserGroup size={20} />}
          iconClassName="text-blue-600 dark:text-blue-400"
          gradient={FormSection.SECONDARY_GRADIENT}
        >
          {availableRoles.length === 0 ? (
            <Text size="sm" c="dimmed" className="italic">
              No roles available in this namespace
            </Text>
          ) : (
            <Stack gap="xs">
              {availableRoles.map((role) => {
                const isSelected = selectedRolesSet.has(role.name);
                // Inviting with a role is assigning it: no more than you hold (the API checks too).
                const missing = missingGrants(role.endpoints, grantable);
                const isLocked = missing.length > 0;
                const roleClassName = isLocked
                  ? "bg-surface-2 opacity-60 cursor-not-allowed"
                  : isSelected
                    ? "cursor-pointer bg-brand-100 border-brand-400 dark:bg-brand-900/20 dark:border-brand-500 hover:shadow-md"
                    : "cursor-pointer bg-surface hover:bg-surface-hover hover:shadow-md";

                return (
                  <Paper
                    key={role.id}
                    p="sm"
                    radius="sm"
                    withBorder
                    className={`transition-all duration-200 ${roleClassName}`}
                    onClick={isLocked ? undefined : () => handleRoleToggle(role.name)}
                    aria-disabled={isLocked || undefined}
                  >
                    <Group justify="space-between" wrap="nowrap">
                      <Group gap="sm" wrap="nowrap">
                        <Checkbox
                          checked={isSelected}
                          onChange={() => handleRoleToggle(role.name)}
                          disabled={isLocked}
                          aria-label={role.name}
                          color="violet"
                          size="md"
                        />
                        <div>
                          <Group gap="xs">
                            <Text size="sm" fw={600}>
                              {role.name}
                            </Text>
                            {role.name === "admin" && (
                              <Badge size="xs" color="red" variant="filled">
                                Admin
                              </Badge>
                            )}
                          </Group>
                          {isLocked ? (
                            <Text size="xs" c="dimmed" lineClamp={2}>
                              Grants {missing.join(", ")}, which you don&apos;t have
                            </Text>
                          ) : (
                            role.description && (
                              <Text size="xs" c="dimmed" lineClamp={1}>
                                {role.description}
                              </Text>
                            )
                          )}
                        </div>
                      </Group>
                    </Group>
                  </Paper>
                );
              })}
            </Stack>
          )}
          <input
            type="hidden"
            name="roles"
            value={JSON.stringify(selectedRoles)}
          />
          <Text size="xs" c="dimmed" className="italic">
            Select one or more roles to assign to the invited user. Roles that grant more than your
            own access are greyed out.
          </Text>
        </FormSection>

      </Stack>

      <FormActions
        error={formState?.error}
        cancelHref={redirectTo}
        submitLabel={isCommunity ? "Create invite link" : "Send Invitation"}
        pendingText={isCommunity ? "Creating…" : "Sending…"}
        submitIcon={isCommunity ? <HiOutlineLink size={18} /> : <HiOutlineMail size={18} />}
      />
    </form>
  );
}

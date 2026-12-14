'use client';

import { useState, useTransition, useMemo } from 'react';
import { Alert, Button, Group, Select, Text, TextInput, Textarea } from '@mantine/core';
import { HiOutlineCheckCircle, HiOutlineExclamationCircle, HiOutlineShieldCheck } from 'react-icons/hi';
import { createTokenAction } from '@/server/actions/token.actions';
import PermissionMatrix from '@/components/ui/forms/PermissionMatrix';
import type { PermissionsMap } from '@/components/ui/forms/permissions/types';
import type { APITokenCreateResponse, NamespaceOption } from '@/types/api-token.types';
import { FIELD_LIMITS, charCount, INPUT_WRAPPER_ORDER } from '@/lib/validation/field-limits';
import { PERMISSION_DISPLAY_NAMES, permissionsMapToGranular } from './constants';
import { TokenExpiryField } from './TokenExpiryField';
import { useTokenPermissions } from './useTokenPermissions';

interface TokenCreationFormProps {
  namespaces: NamespaceOption[];
  onSuccess?: (token: APITokenCreateResponse) => void;
  onCancel?: () => void;
}

function hasAnyPermissions(map: PermissionsMap): boolean {
  return Object.values(map).some((flags) => flags && flags.length > 0);
}

/** Small group heading; groups are separated by space and a hairline, not cards. */
function GroupHeading({ id, title, hint }: { id: string; title: string; hint: string }) {
  return (
    <div>
      <h4 id={id} className="text-sm font-semibold text-content-primary">{title}</h4>
      <p className="mt-0.5 text-sm text-content-secondary">{hint}</p>
    </div>
  );
}

/** What still blocks submission, in the order the user fills the form. */
function missingStep(name: string, namespace: string | null, anyPermission: boolean): string | null {
  if (!name.trim()) return 'Name the token';
  if (!namespace) return 'Choose a namespace';
  if (!anyPermission) return 'Select at least one permission';
  return null;
}

/** The scope's permissions: a prompt, a loader or the load error until the matrix (children) can show. */
function ScopePermissions({
  selectedNamespace,
  loading,
  loadError,
  children,
}: {
  selectedNamespace: string | null;
  loading: boolean;
  loadError: string | null;
  children: React.ReactNode;
}) {
  if (!selectedNamespace) {
    return (
      <div className="flex items-center gap-3 rounded-lg border border-dashed border-line px-4 py-5 text-sm text-content-secondary">
        <HiOutlineShieldCheck size={18} aria-hidden className="shrink-0 text-content-muted" />
        Choose a namespace to see the permissions you can delegate there.
      </div>
    );
  }
  if (loading) return <div aria-busy="true" className="h-40 animate-pulse rounded-lg bg-surface-2" />;
  if (loadError) {
    return (
      <Alert color="red" variant="light" icon={<HiOutlineExclamationCircle size={16} />}>
        {loadError}
      </Alert>
    );
  }
  return children;
}

/** What the token will grant, once nothing is missing. */
function ReadySummary({
  grantedCount,
  namespaceName,
  expiresInDays,
}: {
  grantedCount: number;
  namespaceName?: string;
  expiresInDays: number | '';
}) {
  return (
    <>
      <HiOutlineCheckCircle size={18} aria-hidden className="mt-px shrink-0 text-green-600 dark:text-green-400" />
      <span className="text-content-primary">
        <span className="font-semibold">Ready:</span> {grantedCount} resource
        {grantedCount === 1 ? '' : 's'} in {namespaceName},{' '}
        {expiresInDays === '' ? 'no expiry' : `valid ${expiresInDays} days`}. Shown once after
        creation.
      </span>
    </>
  );
}

/**
 * Create an API token: details (name, expiry, note), then scope (namespace →
 * the permissions the user may delegate there). The footer states what the
 * token will grant, or what is still missing.
 */
export function APITokenCreationForm({ namespaces, onSuccess, onCancel }: TokenCreationFormProps) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [expiresInDays, setExpiresInDays] = useState<number | ''>(90);
  const {
    allowedFlags,
    isLoading: isLoadingPermissions,
    loadError,
    permissions,
    selectedNamespace,
    selectNamespace,
    setPermissions,
    visiblePermissions,
  } = useTokenPermissions();

  const hasAnyPermission = useMemo(() => hasAnyPermissions(permissions), [permissions]);
  const namespaceName = namespaces.find((ns) => ns.id.toString() === selectedNamespace)?.name;
  const grantedCount = Object.values(permissions).filter(Boolean).length;

  // What still blocks submission, in the order the user fills the form.
  const missing = missingStep(name, selectedNamespace, hasAnyPermission);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (missing || !selectedNamespace) return;
    setError(null);

    const formData = new FormData();
    formData.append('name', name);
    formData.append('description', description);
    formData.append('namespace_id', selectedNamespace);
    formData.append('permissions', JSON.stringify(permissionsMapToGranular(permissions)));
    if (expiresInDays !== '') formData.append('expires_in_days', expiresInDays.toString());

    startTransition(async () => {
      try {
        const result = await createTokenAction({ success: false, error: null }, formData);
        if (result.success && result.token) onSuccess?.(result.token);
        else if (result.error) setError(result.error);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to create token');
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} aria-labelledby="new-token-heading" className="space-y-6">
      <h3 id="new-token-heading" className="text-base font-semibold text-content-primary">
        New API token
      </h3>

      <section aria-labelledby="token-details" className="space-y-4">
        <GroupHeading id="token-details" title="Details" hint="How you will recognise it, and how long it lives." />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <TextInput
            label="Name"
            placeholder="e.g. CI/CD pipeline"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            disabled={isPending}
            maxLength={FIELD_LIMITS.TOKEN_NAME}
            description={charCount(name, FIELD_LIMITS.TOKEN_NAME)}
            inputWrapperOrder={INPUT_WRAPPER_ORDER}
            classNames={{ description: 'text-right' }}
          />
          <TokenExpiryField value={expiresInDays} onChange={setExpiresInDays} disabled={isPending} />
        </div>
        <Textarea
          label="Note"
          placeholder="Optional — what uses this token"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          autosize
          minRows={2}
          disabled={isPending}
          maxLength={FIELD_LIMITS.TOKEN_DESCRIPTION}
          description={charCount(description, FIELD_LIMITS.TOKEN_DESCRIPTION)}
          inputWrapperOrder={INPUT_WRAPPER_ORDER}
          classNames={{ description: 'text-right' }}
        />
      </section>

      <section aria-labelledby="token-scope" className="space-y-4 border-t border-line pt-6">
        <GroupHeading
          id="token-scope"
          title="Scope"
          hint="A token works in one namespace and can never exceed your own role there."
        />
        <Select
          label="Namespace"
          placeholder="Choose a namespace"
          data={namespaces.map((ns) => ({ value: ns.id.toString(), label: ns.name }))}
          value={selectedNamespace}
          onChange={(id) => {
            setError(null);
            selectNamespace(id);
          }}
          required
          disabled={isPending || isLoadingPermissions}
          className="md:max-w-sm"
        />

        <ScopePermissions
          selectedNamespace={selectedNamespace}
          loading={isLoadingPermissions}
          loadError={loadError}
        >
          <PermissionMatrix
            endpoints={visiblePermissions}
            value={permissions}
            onChange={setPermissions}
            disabled={isPending}
            displayNames={PERMISSION_DISPLAY_NAMES}
            allowedFlags={allowedFlags}
          />
        </ScopePermissions>
      </section>

      {error && (
        <Alert
          color="red"
          variant="light"
          icon={<HiOutlineExclamationCircle size={16} />}
          withCloseButton
          onClose={() => setError(null)}
        >
          {error}
        </Alert>
      )}

      <div className="flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Neutral while incomplete; green check once the token is ready to create. */}
        <p aria-live="polite" className="flex items-start gap-2 text-sm">
          {missing ? (
            <span className="text-content-secondary">{missing}</span>
          ) : (
            <ReadySummary grantedCount={grantedCount} namespaceName={namespaceName} expiresInDays={expiresInDays} />
          )}
        </p>
        <Group gap="xs" justify="flex-end" wrap="nowrap">
          <Button variant="default" onClick={onCancel} disabled={isPending}>
            Cancel
          </Button>
          <Button type="submit" loading={isPending} disabled={!!missing || isLoadingPermissions}>
            Create token
          </Button>
        </Group>
      </div>
    </form>
  );
}

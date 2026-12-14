'use client';

import { useEffect, useRef, useState, useTransition, type DragEvent } from 'react';
import { Button, FileButton, Group, Stack, Text } from '@mantine/core';
import { BrandImage } from '@tauto/ui';
import { HiOutlinePhotograph, HiOutlineTrash, HiOutlineUpload } from 'react-icons/hi';
import { removeWorkspaceLogoAction, uploadWorkspaceLogoAction } from '@/server/actions/branding.actions';
import { checkLogoFile, LOGO_TYPES, workspaceLogoUrl, type Branding } from '@/lib/branding';

interface Props {
  namespace: string;
  branding: Branding;
  canWrite: boolean;
}

/** What the drop zone says: the logo it shows, and what can be done with it. */
function logoCaption({
  draft,
  dragging,
  hasLogo,
  canWrite,
}: {
  draft: File | null;
  dragging: boolean;
  hasLogo: boolean;
  canWrite: boolean;
}) {
  let title = hasLogo ? 'Current logo' : 'No logo yet';
  let detail = hasLogo ? 'Drop an image to replace it.' : 'Drop an image here or choose a file.';
  if (!canWrite) detail = '';
  if (draft) {
    title = draft.name;
    detail = `${Math.ceil(draft.size / 1024)} KB, not saved yet`;
  }
  if (dragging) title = 'Drop to preview';
  return { title, detail };
}

/**
 * Company logo: choose or drop an image, see it as the header will show it, then
 * save. Saving is a separate step because every member sees the result.
 */
export default function LogoField({ namespace, branding, canWrite }: Props) {
  const [draft, setDraft] = useState<{ file: File; url: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [saving, startSave] = useTransition();
  const [removing, startRemove] = useTransition();
  // Lets the same file be chosen again after Cancel.
  const resetInput = useRef<() => void>(null);
  const busy = saving || removing;

  useEffect(() => {
    if (draft) return () => URL.revokeObjectURL(draft.url);
  }, [draft]);

  const choose = (file: File | null | undefined) => {
    resetInput.current?.();
    if (!file) return;
    const hint = checkLogoFile(file);
    setError(hint);
    if (!hint) setDraft({ file, url: URL.createObjectURL(file) });
  };

  const cancel = () => {
    setDraft(null);
    setError(null);
  };

  const save = () =>
    startSave(async () => {
      if (!draft) return;
      const formData = new FormData();
      formData.set('file', draft.file);
      const res = await uploadWorkspaceLogoAction(namespace, { success: false, error: null }, formData);
      setError(res.success ? null : (res.error ?? 'Could not upload the logo'));
      if (res.success) setDraft(null);
    });

  const remove = () =>
    startRemove(async () => {
      const res = await removeWorkspaceLogoAction(namespace);
      setError(res.success ? null : (res.error ?? 'Could not remove the logo'));
    });

  const onDrop = (e: DragEvent) => {
    e.preventDefault(); // even when ignored: the browser would open the file
    setDragging(false);
    if (canWrite && !busy) choose(e.dataTransfer.files[0]);
  };

  const src = draft?.url ?? (branding.hasLogo ? workspaceLogoUrl(namespace, branding.logoVersion) : null);
  const { title, detail } = logoCaption({ draft: draft?.file ?? null, dragging, hasLogo: branding.hasLogo, canWrite });

  return (
    <Stack gap={6} role="group" aria-labelledby="logo-label" aria-describedby="logo-rules">
      <Text id="logo-label" size="sm" fw={500}>
        Company logo
      </Text>
      <div
        data-testid="logo-drop"
        onDragOver={(e) => {
          e.preventDefault();
          if (canWrite && !busy) setDragging(true);
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false);
        }}
        onDrop={onDrop}
        className={`flex flex-wrap items-center gap-3 rounded-lg border border-dashed p-4 transition-colors motion-reduce:transition-none ${
          dragging ? 'border-brand-500 bg-surface-2' : 'border-line-strong'
        }`}
      >
        <div className="flex h-16 min-w-16 items-center justify-center rounded-md border border-solid border-line bg-surface px-2">
          {src ? (
            <BrandImage src={src} alt={draft ? 'New logo preview' : 'Workspace logo'} height={32} />
          ) : (
            <HiOutlinePhotograph size={24} className="text-content-secondary" aria-hidden />
          )}
        </div>

        <div className="min-w-[120px] flex-1" aria-live="polite">
          <Text size="sm" fw={500} truncate maw={280}>
            {title}
          </Text>
          <Text size="xs" c="dimmed">
            {detail}
          </Text>
        </div>

        <Group gap="xs" wrap="nowrap">
          {draft ? (
            <>
              <Button px="sm" variant="default" onClick={cancel} disabled={busy}>
                Cancel
              </Button>
              <Button px="sm" onClick={save} loading={saving}>
                Save logo
              </Button>
            </>
          ) : (
            <>
              {branding.hasLogo && (
                <Button
                  px="sm"
                  variant="subtle"
                  color="red"
                  leftSection={<HiOutlineTrash size={16} aria-hidden />}
                  onClick={remove}
                  loading={removing}
                  disabled={!canWrite}
                >
                  Remove
                </Button>
              )}
              <FileButton
                resetRef={resetInput}
                onChange={choose}
                accept={LOGO_TYPES.join(',')}
                disabled={!canWrite || busy}
                inputProps={{ 'aria-label': 'Logo file' }}
              >
                {(props) => (
                  <Button
                    {...props}
                    px="sm"
                    variant="default"
                    leftSection={<HiOutlineUpload size={16} aria-hidden />}
                    disabled={!canWrite || busy}
                  >
                    {branding.hasLogo ? 'Replace' : 'Choose file'}
                  </Button>
                )}
              </FileButton>
            </>
          )}
        </Group>
      </div>
      {error && (
        <Text size="xs" c="red" role="alert">
          {error}
        </Text>
      )}
      <Text id="logo-rules" size="xs" c="dimmed">
        PNG or JPEG, up to 512 KB and 1024 x 1024 px.
      </Text>
    </Stack>
  );
}

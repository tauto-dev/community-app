'use client';

import { Button, CopyButton } from '@mantine/core';
import { HiOutlineClipboardCopy, HiOutlineCheck } from 'react-icons/hi';

/** Copies a link that carries a secret; the value is never logged or toasted. */
export function CopyLinkButton({ value }: { value: string }) {
  return (
    <CopyButton value={value}>
      {({ copied, copy }) => (
        <Button
          variant="light"
          onClick={copy}
          leftSection={copied ? <HiOutlineCheck size={16} /> : <HiOutlineClipboardCopy size={16} />}
        >
          {copied ? 'Copied' : 'Copy link'}
        </Button>
      )}
    </CopyButton>
  );
}

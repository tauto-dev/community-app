'use client';

import dynamic from 'next/dynamic';
import { Button } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { HiOutlineLightBulb } from 'react-icons/hi';
import type { SetupGuideContext, SetupGuideId, SetupGuideTest } from '@/types';
import { getSetupGuide } from './guides';

// Loaded on first open — guide copy never ships in the initial page chunk.
const SetupGuideDrawer = dynamic(() => import('./SetupGuideDrawer'), { ssr: false });

interface SetupGuideButtonProps {
  guideId: SetupGuideId;
  ctx: SetupGuideContext;
  test?: SetupGuideTest;
  label?: string;
  variant?: string;
  size?: string;
}

/**
 * The only thing a call site imports. It owns its own open state so no page
 * has to hoist drawer state — which matters, because several of the hosts
 * (NamespaceManagement, the billing panels) are already at the 300-line cap.
 */
export function SetupGuideButton({
  guideId,
  ctx,
  test,
  label = 'Setup guide',
  variant = 'subtle',
  size = 'compact-xs',
}: SetupGuideButtonProps) {
  const [opened, { open, close }] = useDisclosure(false);
  const guide = getSetupGuide(guideId, ctx);

  return (
    <>
      <Button
        onClick={open}
        variant={variant}
        size={size}
        color="violet"
        leftSection={<HiOutlineLightBulb size={13} />}
        style={{ alignSelf: 'flex-start' }}
      >
        {label}
      </Button>

      {/* Mounted only once opened, so the drawer chunk loads on demand. */}
      {opened && (
        <SetupGuideDrawer opened={opened} onClose={close} guide={guide} test={test} />
      )}
    </>
  );
}

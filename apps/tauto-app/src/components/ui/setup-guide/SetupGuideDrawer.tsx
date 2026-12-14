'use client';

import { useCallback, useEffect, useState } from 'react';
import { Drawer, ScrollArea, Stack } from '@mantine/core';
import { useReducedMotion } from '@mantine/hooks';
import type { SetupGuide, SetupGuideTest } from '@/types';
import { SetupGuideStep } from './SetupGuideStep';
import {
  SetupGuideFooter,
  SetupGuidePrerequisites,
  SetupGuideProgress,
  SetupGuideStyles,
  SetupGuideTitle,
} from './SetupGuideChrome';
import { useStepProgress } from './useStepProgress';

interface SetupGuideDrawerProps {
  opened: boolean;
  onClose: () => void;
  guide: SetupGuide;
  test?: SetupGuideTest;
  /** Storybook only — render inline instead of in a portal. */
  withinPortal?: boolean;
}

type TestResult = { success: boolean; message: string } | null;

/**
 * One continuous scroll column, not a wizard: copy-paste setup needs step 3
 * visible while the reader is doing step 2, and hiding steps behind Next/Back
 * is what makes these drawers worse than a plain docs page.
 */
export default function SetupGuideDrawer({
  opened,
  onClose,
  guide,
  test,
  withinPortal = true,
}: SetupGuideDrawerProps) {
  const reduceMotion = useReducedMotion();
  // State, not a ref: the effect that attaches the scroll listener has to
  // re-run once this drawer's viewport actually mounts.
  const [viewport, setViewport] = useState<HTMLDivElement | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const [testRunning, setTestRunning] = useState(false);
  const [testResult, setTestResult] = useState<TestResult>(null);

  const steps = guide.steps.filter((step) => step.when !== false);
  const activeIndex = useStepProgress(viewport, steps.length, opened);

  // Clear the live region so the same message announces again next time.
  useEffect(() => {
    if (!announcement) return undefined;
    const timer = setTimeout(() => setAnnouncement(''), 2000);
    return () => clearTimeout(timer);
  }, [announcement]);

  const jumpToStep = useCallback(
    (index: number) => {
      viewport
        ?.querySelector<HTMLElement>(`[data-step-index="${index}"]`)
        ?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    },
    [viewport, reduceMotion],
  );

  const runTest = useCallback(async () => {
    if (!test || test.unavailableReason) return;
    setTestRunning(true);
    setTestResult(null);
    try {
      setTestResult(await test.run());
    } catch {
      setTestResult({ success: false, message: 'The test could not be completed.' });
    } finally {
      setTestRunning(false);
    }
  }, [test]);

  return (
    <Drawer
      opened={opened}
      onClose={onClose}
      position="right"
      size={620}
      withinPortal={withinPortal}
      overlayProps={{ backgroundOpacity: 0.45, blur: 3 }}
      transitionProps={reduceMotion ? { duration: 0 } : undefined}
      styles={{
        body: { display: 'flex', flexDirection: 'column', overflow: 'hidden', padding: 0 },
        content: { display: 'flex', flexDirection: 'column' },
      }}
      title={<SetupGuideTitle guide={guide} />}
    >
      <SetupGuideStyles />

      {steps.length > 1 && (
        <SetupGuideProgress steps={steps} activeIndex={activeIndex} onJump={jumpToStep} />
      )}

      <ScrollArea viewportRef={setViewport} style={{ flex: 1 }} data-lenis-prevent px="md" pb="md">
        <Stack gap="md" pt="xs">
          {guide.prerequisites && guide.prerequisites.length > 0 && (
            <SetupGuidePrerequisites items={guide.prerequisites} />
          )}

          <ol style={{ margin: 0, padding: 0 }}>
            {steps.map((step, index) => (
              <SetupGuideStep
                key={step.id}
                step={step}
                index={index}
                isActive={index === activeIndex}
                isLast={index === steps.length - 1}
                onCopied={(label) => setAnnouncement(`${label} copied`)}
              />
            ))}
          </ol>
        </Stack>
      </ScrollArea>

      <SetupGuideFooter
        cta={guide.cta}
        test={test}
        testRunning={testRunning}
        testResult={testResult}
        onRunTest={runTest}
        onClose={onClose}
      />

      <span className="sr-only" aria-live="polite">{announcement}</span>
      <span className="sr-only" aria-live="polite">
        {opened && steps.length > 1 ? `Step ${activeIndex + 1} of ${steps.length}` : ''}
      </span>
    </Drawer>
  );
}

'use client';

/**
 * Account page → Appearance: colour mode (this device) and accent colour
 * (the account). The accent applies instantly (data-accent + cookie; every
 * brand colour is a CSS variable, so nothing re-renders) and is then saved so
 * other devices follow; a failed save reverts it.
 */
import { useEffect, useRef, useState, useTransition } from 'react';
import { applyAccent, currentAccent, isAccent } from '@tauto/ui/theme';
import { DEFAULT_ACCENT, type Accent } from '@tauto/ui/tokens';
import { useTheme } from '@/contexts/ThemeContext';
import { toast } from '@/lib/notifications';
import { saveAccentAction } from '@/server/actions/preferences.actions';
import { useResourceView } from '@/contexts/ResourceViewContext';
import { AppearanceView, type SaveState } from './AppearanceView';

export interface AppearanceSectionProps {
  /** The accent saved on the account, or null when none was saved yet. */
  savedAccent: Accent | null;
}

export function AppearanceSection({ savedAccent }: AppearanceSectionProps) {
  const { preference, setColorScheme, isMounted } = useTheme();
  const { view: resourceView, setView: setResourceView } = useResourceView();
  const [accent, setAccent] = useState<Accent>(savedAccent ?? DEFAULT_ACCENT);
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const [, startSaving] = useTransition();
  const savedTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Without a saved value, show what the page is painted with (cookie).
  useEffect(() => {
    if (!savedAccent) setAccent(currentAccent());
  }, [savedAccent]);
  useEffect(() => () => clearTimeout(savedTimer.current), []);

  const chooseAccent = (value: string) => {
    if (!isAccent(value) || value === accent) return;
    const previous = accent;
    setAccent(value);
    applyAccent(value);
    clearTimeout(savedTimer.current);
    setSaveState('saving');
    startSaving(async () => {
      const result = await saveAccentAction(value);
      if (result.success) {
        setSaveState('saved');
        savedTimer.current = setTimeout(() => setSaveState('idle'), 2500);
        return;
      }
      setSaveState('idle');
      setAccent(previous);
      applyAccent(previous);
      toast.error({ title: 'Accent colour not saved', message: result.error ?? 'Please try again.' });
    });
  };

  return (
    <AppearanceView
      mode={isMounted ? preference : 'light'}
      onModeChange={setColorScheme}
      accent={accent}
      onAccentChange={chooseAccent}
      saveState={saveState}
      resourceView={resourceView}
      onResourceViewChange={setResourceView}
    />
  );
}

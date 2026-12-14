'use client';

import {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  ReactNode,
} from 'react';
import {
  useMantineColorScheme,
  useComputedColorScheme,
  MantineColorScheme,
} from '@mantine/core';
import { LOCAL_STORAGE_KEYS } from '@/config/constants';

type ColorScheme = 'light' | 'dark';

interface ThemeContextValue {
  /** Current color scheme ('light' | 'dark') */
  colorScheme: ColorScheme;
  /** Whether the current scheme is dark */
  isDark: boolean;
  /** Whether the current scheme is light */
  isLight: boolean;
  /** Toggle between light and dark modes */
  toggleColorScheme: () => void;
  /** Set a specific color scheme */
  setColorScheme: (scheme: MantineColorScheme) => void;
  /** The stored choice: 'light', 'dark' or 'auto' (follow the system). */
  preference: MantineColorScheme;
  /** Check if component is mounted (for SSR hydration) */
  isMounted: boolean;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

interface ThemeProviderProps {
  children: ReactNode;
  /** Default color scheme to use */
  defaultColorScheme?: ColorScheme;
}

export function ThemeProvider({
  children,
  defaultColorScheme = 'light',
}: ThemeProviderProps) {
  const { colorScheme: preference, setColorScheme: setMantineColorScheme } = useMantineColorScheme({
    keepTransitions: true,
  });
  const computedColorScheme = useComputedColorScheme(defaultColorScheme);
  const [isMounted, setIsMounted] = useState(false);

  // Initialize from localStorage on mount
  useEffect(() => {
    setIsMounted(true);
    if (typeof window !== 'undefined') {
      const storedScheme = localStorage.getItem(LOCAL_STORAGE_KEYS.THEME);
      if (storedScheme === 'dark' || storedScheme === 'light' || storedScheme === 'auto') {
        setMantineColorScheme(storedScheme);
      }
    }
  }, [setMantineColorScheme]);

  const toggleColorScheme = useCallback(() => {
    const newScheme = computedColorScheme === 'light' ? 'dark' : 'light';
    setMantineColorScheme(newScheme);
    if (typeof window !== 'undefined') {
      localStorage.setItem(LOCAL_STORAGE_KEYS.THEME, newScheme);
    }
  }, [computedColorScheme, setMantineColorScheme]);

  const setColorScheme = useCallback(
    (scheme: MantineColorScheme) => {
      setMantineColorScheme(scheme);
      if (typeof window !== 'undefined') {
        localStorage.setItem(LOCAL_STORAGE_KEYS.THEME, scheme);
      }
    },
    [setMantineColorScheme]
  );

  const value: ThemeContextValue = useMemo(
    () => ({
      colorScheme: computedColorScheme as ColorScheme,
      isDark: computedColorScheme === 'dark',
      isLight: computedColorScheme === 'light',
      toggleColorScheme,
      setColorScheme,
      preference,
      isMounted,
    }),
    [computedColorScheme, toggleColorScheme, setColorScheme, preference, isMounted]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

/**
 * Hook to access theme context
 * Provides current color scheme and toggle functionality
 */
export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}


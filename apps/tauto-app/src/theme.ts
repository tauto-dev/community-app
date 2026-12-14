'use client';

// The Mantine theme and CSS variables resolver of the shared design system
// (packages/ui), whose colours all come from packages/ui/src/colors.config.ts.
import { createTautoTheme, tautoCssVariablesResolver } from '@tauto/ui/theme';

export const cssVariablesResolver = tautoCssVariablesResolver;

export const theme = createTautoTheme();

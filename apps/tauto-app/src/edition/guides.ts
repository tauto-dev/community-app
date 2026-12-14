/**
 * Community edition of `./guides`: the SaaS-only guides do not exist. Copied
 * over `guides.ts` in the community export.
 */
import type { SetupGuideBuilder, SetupGuideId } from '@/types';

export const cloudSetupGuides: Partial<Record<SetupGuideId, SetupGuideBuilder>> = {};

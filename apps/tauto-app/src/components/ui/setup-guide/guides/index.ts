import type { SetupGuide, SetupGuideBuilder, SetupGuideContext, SetupGuideId } from '@/types';
import { kubernetesGuide } from './kubernetes';
import { ssoGuide } from './sso';
import { ssoRoleMappingGuide } from './sso-role-mapping';
import { twoFactorGuide } from './two-factor';
import { cloudSetupGuides } from '@/edition/guides';
import { scimGuide } from './scim';

/**
 * Every guide the app can show (the SaaS adds its own through `@/edition`). Builders take runtime context (namespace,
 * capabilities, live values) and return pure data — no server actions, no
 * state.
 */
export const SETUP_GUIDES: Partial<Record<SetupGuideId, SetupGuideBuilder>> = {
  kubernetes: kubernetesGuide,
  sso: ssoGuide,
  'sso-role-mapping': ssoRoleMappingGuide,
  'two-factor': twoFactorGuide,
  scim: scimGuide,
  ...cloudSetupGuides,
};

export function getSetupGuide(id: SetupGuideId, ctx: SetupGuideContext): SetupGuide {
  const builder = SETUP_GUIDES[id];
  if (!builder) throw new Error(`No setup guide registered for "${id}" in this edition`);
  return builder(ctx);
}

'use client';

// Shared with the admin console through the design system (packages/ui).
import { SectionNavPage as SharedSectionNavPage, type SectionDef } from '@tauto/ui';
import { WORKSPACE_SECTIONS } from '@/components/features/namespace/workspace/workspaceSections';

/** Sections default to the workspace page's. */
export default function SectionNavPage({
  sections = WORKSPACE_SECTIONS,
  children,
}: {
  sections?: SectionDef[];
  children: React.ReactNode;
}) {
  return <SharedSectionNavPage sections={sections}>{children}</SharedSectionNavPage>;
}

"use client";

// Shared with the admin console through the design system (packages/ui).
import { SectionNav, type SectionDef } from "@tauto/ui";
import { WORKSPACE_SECTIONS } from "@/components/features/namespace/workspace/workspaceSections";

export type { SectionDef };

export default function WorkspaceSectionNav({ sections = WORKSPACE_SECTIONS }: { sections?: SectionDef[] }) {
  return <SectionNav sections={sections} />;
}

'use client';

import { Container, Stack } from '@mantine/core';
import { SectionNav, type SectionDef } from './SectionNav';

interface SectionNavPageProps {
  /** Sections for the sticky sub-nav. */
  sections: SectionDef[];
  /** The stacked section cards. */
  children: React.ReactNode;
}

/**
 * Page shell for the sticky sub-nav + stacked foldable cards layout shared by
 * Workspace, Billing, and Account.
 *
 * The container is fluid rather than a fixed Mantine size so the sub-nav sits
 * near the frame's left edge and the cards use the available width — a capped
 * `size` left ~140px of dead space on each side at common widths, which pushed
 * the nav visibly inward. `maxWidth` only kicks in on ultra-wide displays, where
 * unbounded cards would stretch past a comfortable scan length.
 */
export function SectionNavPage({ sections, children }: SectionNavPageProps) {
  return (
    <Container fluid py="xl" px="md" style={{ maxWidth: 1920, marginInline: 'auto' }}>
      <div className="flex items-start gap-6">
        <SectionNav sections={sections} />
        <Stack gap="lg" className="flex-1 min-w-0">
          {children}
        </Stack>
      </div>
    </Container>
  );
}

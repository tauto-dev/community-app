import { Container, Stack, Paper, Skeleton, Group, Text } from '@mantine/core';
import { WORKSPACE_SECTIONS } from '@/components/features/namespace/workspace/workspaceSections';


function SectionHeaderSkeleton() {
  return (
    <Paper withBorder radius="lg" p="md" aria-hidden>
      <Group justify="space-between" align="center" style={{ width: '100%' }}>
        <Group align="center" gap="sm">
          <Skeleton height={28} width={28} radius="md" />
          <Stack gap={4} style={{ minWidth: 0 }}>
            <Skeleton height={14} width={140} radius="sm" />
            <Skeleton height={10} width={220} radius="sm" />
          </Stack>
        </Group>
        <Skeleton height={20} width={20} radius="md" />
      </Group>
    </Paper>
  );
}

export default function CollapsedWorkspaceSkeleton() {
  // One nav icon per section; every section but the hero is a collapsed header.
  const navCount = WORKSPACE_SECTIONS.length;
  const sectionCount = WORKSPACE_SECTIONS.filter((s) => s.id !== 'section-hero').length;

  return (
    <Container size="xl" className="py-2" aria-live="polite">
      <div className="flex items-start gap-0">
        {/* Sidebar placeholder */}
        <Stack gap="xs" style={{ width: 44, flexShrink: 0, marginRight: 16, paddingTop: 8 }} aria-hidden>
          {Array.from({ length: navCount }).map((_, i) => (
            <Skeleton key={i} height={32} width={32} radius="md" />
          ))}
        </Stack>

        <Stack gap="lg" style={{ flex: 1, minWidth: 0 }}>
          {/* Compact hero */}
          <Paper withBorder radius="lg" p="lg" aria-hidden>
            <Stack gap="sm">
              <Text style={{ display: 'none' }}>Loading workspace</Text>
              <Skeleton height={14} width={220} radius="sm" />
              <Group justify="space-between" align="center">
                <Group align="center" gap="sm">
                  <Skeleton height={44} width={44} radius="lg" />
                  <Stack gap={6}>
                    <Skeleton height={20} width={260} radius="sm" />
                    <Skeleton height={10} width={160} radius="sm" />
                  </Stack>
                </Group>
                <Skeleton height={32} width={100} radius="md" />
              </Group>
            </Stack>
          </Paper>

          {/* Collapsed section headers */}
          <Stack gap="md">
            {Array.from({ length: sectionCount }).map((_, i) => (
              <SectionHeaderSkeleton key={i} />
            ))}
          </Stack>
        </Stack>
      </div>
    </Container>
  );
}

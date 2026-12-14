'use client';

import { Badge, Container, Paper, Stack, Text, Button, Group, ThemeIcon } from '@mantine/core';
import Link from 'next/link';
import { HiOutlineLockClosed, HiOutlineGlobeAlt, HiOutlineHome } from 'react-icons/hi';
import { useForbiddenVariant } from '@/contexts/ForbiddenVariantContext';

interface Props {
  /** The resource type that was denied (e.g. "credentials", "plays") */
  resource: string;
  namespace: string;
  /** Optional override for the resource display label */
  label?: string;
  /**
   * The IAM permission(s) required to access this resource.
   * Shown as a badge so the user knows exactly what to ask for.
   */
  requiredPermission?: string | string[];
  /**
   * Explicit variant override.  When omitted the component auto-detects its
   * context: if rendered inside a `<ForbiddenPanelScope>` (e.g. a workspace
   * section) it renders as a compact inline panel; otherwise it renders as a
   * full-page panel suitable for route-level 403 states.
   */
  compact?: boolean;
}

/**
 * Rendered when a user tries to access a resource they don't have permission
 * for.  Automatically picks the right visual variant:
 *
 * - **Full-page** (default): shown when the component is the only content of a
 *   page (entity list pages, core stats page).
 * - **Compact/inline**: shown when embedded inside a multi-section page
 *   (workspace sections).  Triggered automatically when inside a
 *   `<ForbiddenPanelScope>`, or explicitly via `compact`.
 */
export default function ForbiddenResource({ resource, namespace, label, requiredPermission, compact }: Props) {
  const contextVariant = useForbiddenVariant();
  // Explicit prop takes precedence; fall back to context-driven auto-detection.
  const isCompact = compact ?? contextVariant === 'panel';

  const displayName = label ?? resource.charAt(0).toUpperCase() + resource.slice(1);
  const dashboardHref = `/core/${namespace}`;
  const permissions = requiredPermission
    ? Array.isArray(requiredPermission) ? requiredPermission : [requiredPermission]
    : [];

  if (isCompact) {
    return (
      <Paper withBorder radius="md" p="lg">
        <Group gap="sm" align="flex-start" wrap="nowrap">
          <ThemeIcon size={36} radius="md" variant="light" color="orange" style={{ flexShrink: 0 }}>
            <HiOutlineLockClosed size={18} />
          </ThemeIcon>
          <Stack gap={6} style={{ flex: 1, minWidth: 0 }}>
            <Text size="sm" fw={600}>
              Access restricted
            </Text>
            <Text c="dimmed" size="xs">
              You don&apos;t have permission to view <strong>{displayName}</strong>.
              Contact your namespace administrator to request access.
            </Text>
            {permissions.length > 0 && (
              <Group gap={4} mt={2}>
                <Text size="xs" c="dimmed">Required:</Text>
                {permissions.map((p) => (
                  <Badge key={p} size="xs" variant="outline" color="orange" radius="sm"
                    style={{ fontFamily: 'var(--mantine-font-family-monospace, monospace)', textTransform: 'none' }}>
                    {p}
                  </Badge>
                ))}
              </Group>
            )}
          </Stack>
        </Group>
      </Paper>
    );
  }

  return (
    <Container size="sm" className="py-16">
      <Paper withBorder radius="lg" p="xl">
        <Stack align="center" gap="lg">
          <ThemeIcon size={56} radius="xl" variant="light" color="red">
            <HiOutlineLockClosed size={28} />
          </ThemeIcon>

          <Stack align="center" gap="xs">
            <Text size="xl" fw={700}>
              Access restricted
            </Text>
            <Text c="dimmed" ta="center" size="sm" maw={400}>
              You don&apos;t have permission to view <strong>{displayName}</strong> in this
              namespace. Contact your namespace administrator to request access.
            </Text>
            {permissions.length > 0 && (
              <Group gap={4} justify="center" mt={4}>
                <Text size="xs" c="dimmed">Required permission:</Text>
                {permissions.map((p) => (
                  <Badge key={p} size="sm" variant="outline" color="red" radius="sm"
                    style={{ fontFamily: 'var(--mantine-font-family-monospace, monospace)', textTransform: 'none' }}>
                    {p}
                  </Badge>
                ))}
              </Group>
            )}
          </Stack>

          <Group gap="sm" justify="center">
            <Button
              component={Link}
              href={dashboardHref}
              variant="light"
              leftSection={<HiOutlineHome size={16} />}
            >
              Dashboard
            </Button>
            <Button
              component={Link}
              href={`/core/${namespace}/overview`}
              variant="subtle"
              leftSection={<HiOutlineGlobeAlt size={16} />}
            >
              Overview
            </Button>
          </Group>
        </Stack>
      </Paper>
    </Container>
  );
}


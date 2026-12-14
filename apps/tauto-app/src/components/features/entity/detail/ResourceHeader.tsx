import { Group, Badge, Text, Title, Paper } from "@mantine/core";
import { ReactNode } from "react";

interface ResourceHeaderProps {
  name: string;
  entityDisplayName: string;
  namespace: string;
  actions?: ReactNode;
}

export default function ResourceHeader({
  name,
  entityDisplayName,
  namespace,
  actions,
}: ResourceHeaderProps) {
  return (
    <Paper
      p="lg"
      radius="md"
      mb="lg"
      className="relative overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, var(--mantine-color-violet-6) 0%, var(--mantine-color-indigo-6) 100%)',
      }}
    >
      <Group justify="space-between" align="flex-start" wrap="wrap" gap="md">
        <div className="flex-1 min-w-0">
          <Group gap="sm" align="center" wrap="nowrap" mb={4}>
            <Badge
              variant="white"
              color="violet"
              size="sm"
              radius="sm"
              style={{ flexShrink: 0, opacity: 0.9 }}
            >
              {entityDisplayName}
            </Badge>
            <Text size="xs" style={{ color: 'var(--text-on-gradient-muted)' }}>
              {namespace}
            </Text>
          </Group>
          <Title
            order={2}
            style={{
              fontFamily: 'var(--font-display-loaded, var(--font-display))',
              color: 'var(--text-on-gradient)',
              letterSpacing: '-0.02em',
            }}
            className="truncate"
          >
            {name}
          </Title>
        </div>

        {actions && (
          <Group gap="xs" wrap="nowrap" style={{ flexShrink: 0 }}>
            {actions}
          </Group>
        )}
      </Group>
    </Paper>
  );
}


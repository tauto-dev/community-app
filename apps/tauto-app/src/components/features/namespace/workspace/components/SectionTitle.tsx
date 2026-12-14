import { Badge, Group, Title } from '@mantine/core';

interface SectionTitleProps {
  title: string;
  count: number;
}

export default function SectionTitle({ title, count }: SectionTitleProps) {
  return (
    <Group gap="xs" align="baseline">
      <Title order={3}>{title}</Title>
      <Badge variant="light" color="gray" radius="xl">{count}</Badge>
    </Group>
  );
}

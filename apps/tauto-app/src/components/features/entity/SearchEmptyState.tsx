'use client';

import { Card, Stack, Text, ThemeIcon } from '@mantine/core';
import { LazyMotion, domAnimation, m } from 'framer-motion';
import type { ReactNode } from 'react';

interface SearchEmptyStateProps {
  searchTerm: string;
  resourceName: string;
  icon: ReactNode;
}

export function SearchEmptyState({
  searchTerm,
  resourceName,
  icon,
}: SearchEmptyStateProps) {
  return (
    <LazyMotion features={domAnimation} strict>
    <m.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.25, 1, 0.5, 1] }}
      style={{ width: '100%' }}
    >
      <Card
        withBorder
        padding="xl"
        radius="md"
        style={{
          backgroundColor: 'var(--bg-surface-2)',
          borderColor: 'var(--border-default)',
        }}
      >
        <Stack gap="md" align="center" py="xl">
          <m.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.3, delay: 0.1 }}
          >
            <ThemeIcon
              size={64}
              radius="xl"
              variant="light"
              color="gray"
            >
              {icon}
            </ThemeIcon>
          </m.div>

          <m.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.15 }}
            style={{ textAlign: 'center', maxWidth: 380 }}
          >
            <Text fw={700} size="lg" mb="xs">
              No {resourceName} match &quot;{searchTerm}&quot;
            </Text>
            <Text c="dimmed" size="sm">
              Try adjusting your search term or filter criteria.
            </Text>
          </m.div>
        </Stack>
      </Card>
    </m.div>
    </LazyMotion>
  );
}

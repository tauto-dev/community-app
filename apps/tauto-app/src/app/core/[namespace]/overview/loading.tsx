'use client';

import { Container, Stack, Box } from "@mantine/core";

const SkeletonShimmer = () => (
  <style>{`
    @keyframes shimmer {
      0% { background-position: -1000px 0; }
      100% { background-position: 1000px 0; }
    }
    .skeleton-shimmer {
      background: linear-gradient(
        90deg,
        var(--color-light) 0%,
        var(--color-mid) 50%,
        var(--color-light) 100%
      );
      background-size: 1000px 100%;
      animation: shimmer 2s infinite;
      --color-light: var(--bg-surface-2);
      --color-mid: var(--border-default);
    }
  `}</style>
);

export default function OverviewLoading() {
  return (
    <Container size="xl" py="md" style={{ height: 'calc(100dvh-80px)', display: 'flex', flexDirection: 'column' }}>
      <SkeletonShimmer />
      <Stack gap="md" style={{ flex: 1 }}>
        <Box className="skeleton-shimmer" style={{ height: 48, borderRadius: 8, width: '25%' }} />
        <Box
          className="skeleton-shimmer"
          style={{
            flex: 1,
            borderRadius: 8,
            border: '1px solid var(--border-default)',
            minHeight: 300,
          }}
        />
      </Stack>
    </Container>
  );
}


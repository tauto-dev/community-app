'use client';

import type { ReactNode } from 'react';
import { Box, Breadcrumbs, Group, Paper, Stack, Text, ThemeIcon, Title } from '@mantine/core';
import Link from 'next/link';

export interface PageBannerCrumb {
  label: string;
  href?: string;
}

interface PageBannerProps {
  /** Main heading. */
  title: ReactNode;
  /** Supporting line under the title. */
  subtitle?: ReactNode;
  /** Leading icon element. */
  icon: ReactNode;
  /** Mantine color for the icon tile; defaults to the primary color. */
  iconColor?: string;
  /** Breadcrumb trail; the last item is rendered emphasised. */
  breadcrumbs?: PageBannerCrumb[];
  /** Right-aligned actions (buttons, menus). */
  actions?: ReactNode;
  /** Optional content rendered below the header row (e.g. a stat strip). */
  children?: ReactNode;
  id?: string;
}

/**
 * Restrained, enterprise-grade page banner shared across the workspace command
 * center and the namespace statistics dashboard. Bordered surface, icon tile,
 * breadcrumbs, and an actions slot — deliberately free of decorative gradients
 * to match the app's status-first, information-dense brand.
 */
export function PageBanner({
  title,
  subtitle,
  icon,
  iconColor,
  breadcrumbs,
  actions,
  children,
  id,
}: PageBannerProps) {
  return (
    <Paper id={id} withBorder radius="lg" p="xl">
      <Stack gap="md">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <Breadcrumbs separator="›">
            {breadcrumbs.map((crumb, i) => {
              const isLast = i === breadcrumbs.length - 1;
              const key = crumb.href ?? crumb.label;
              if (crumb.href && !isLast) {
                return (
                  <Text
                    key={key}
                    component={Link}
                    href={crumb.href}
                    size="sm"
                    c="dimmed"
                    className="hover:underline"
                  >
                    {crumb.label}
                  </Text>
                );
              }
              return (
                <Text key={key} size="sm" c={isLast ? undefined : 'dimmed'} fw={isLast ? 600 : 400}>
                  {crumb.label}
                </Text>
              );
            })}
          </Breadcrumbs>
        )}

        <Group justify="space-between" align="flex-start" wrap="wrap">
          <Group gap="md" align="center" wrap="nowrap">
            <ThemeIcon size={52} radius="lg" variant="light" color={iconColor}>
              {icon}
            </ThemeIcon>
            <Box>
              <Title order={1}>{title}</Title>
              {subtitle && (
                <Text size="sm" c="dimmed" component="div">
                  {subtitle}
                </Text>
              )}
            </Box>
          </Group>
          {actions}
        </Group>

        {children}
      </Stack>
    </Paper>
  );
}

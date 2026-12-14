"use client";

import React, { useCallback, useMemo, useReducer } from "react";
import {
  Anchor,
  Button,
  Group,
  Menu,
  Paper,
  RingProgress,
  SimpleGrid,
  Stack,
  Text,
  Container,
} from "@mantine/core";
import Link from "next/link";
import { LazyMotion, domAnimation, m, useReducedMotion } from "framer-motion";
import {
  HiOutlineChartSquareBar,
  HiOutlineCheckCircle,
  HiOutlineCollection,
  HiOutlineDocumentDownload,
  HiOutlineExclamationCircle,
  HiOutlineFastForward,
  HiOutlineLockClosed,
  HiOutlineTerminal,
  HiOutlineUserGroup,
  HiOutlineUsers,
  HiOutlineXCircle,
} from "react-icons/hi";
import { TenantStatistics } from "@/types";
import { ROUTES } from "@/config/constants";
import RightTableDrawer from "@/components/ui/drawers/RightTableDrawer";
import {
  fetchDashboardDrawerItems,
  type DashboardDrawerCardType,
  type DashboardDrawerItem,
} from "@/server/actions/statistics.actions";
import { StatCard } from "@/components/ui/data-display/StatCard";
import { PageBanner } from "@/components/ui/layout";
import { EmptyState } from "@/components/ui/feedback/EmptyState";
import { RunStatusChart } from "./statistics/RunStatusChart";
import { normalizeStats } from "./statistics/utils";
import { StaggerContainer, staggerItemVariants } from "@/components/ui/motion";

interface Props {
  namespace: string;
  /** Shown instead of the slug when the workspace has one. */
  displayName?: string | null;
  stats?: TenantStatistics;
  /** Billing strip, rendered directly under the banner. Passed as a slot (not
   *  fetched here) so its Suspense boundary stays independent of statistics. */
  billingSlot?: React.ReactNode;
}

interface ResourceDef {
  label: string;
  value: number;
  icon: React.ReactNode;
  color: string;
  card: DashboardDrawerCardType;
}

interface DrawerState {
  opened: boolean;
  items: DashboardDrawerItem[];
  loading: boolean;
  title: string;
  emptyMessage: string;
  redirectHref: string;
}

type DrawerAction =
  | { type: "open" }
  | { type: "close" }
  | { type: "loaded"; title: string; emptyMessage: string; redirectHref: string; items: DashboardDrawerItem[] };

const INITIAL_DRAWER_STATE: DrawerState = {
  opened: false,
  items: [],
  loading: false,
  title: "",
  emptyMessage: "No items found.",
  redirectHref: "",
};

function drawerReducer(state: DrawerState, action: DrawerAction): DrawerState {
  switch (action.type) {
    case "open":
      return { ...state, opened: true, loading: true, items: [] };
    case "close":
      return { ...state, opened: false };
    case "loaded":
      return {
        ...state,
        loading: false,
        title: action.title,
        emptyMessage: action.emptyMessage,
        redirectHref: action.redirectHref,
        items: action.items,
      };
    default:
      return state;
  }
}

export default function StatisticsPanel({ namespace, displayName, stats, billingSlot }: Props) {
  const computed = useMemo(() => normalizeStats(stats), [stats]);
  const { seriesData: initialSeriesData, counts, totals } = computed;
  const reduceMotion = useReducedMotion();

  // ── Runs drawer state ─────────────────────────────────────────
  const [drawer, dispatchDrawer] = useReducer(drawerReducer, INITIAL_DRAWER_STATE);

  const openCardDrawer = useCallback(
    async (cardType: DashboardDrawerCardType) => {
      dispatchDrawer({ type: "open" });

      const payload = await fetchDashboardDrawerItems(namespace, cardType);
      dispatchDrawer({
        type: "loaded",
        title: payload.title,
        emptyMessage: payload.emptyMessage,
        redirectHref: payload.listHref,
        items: payload.items,
      });
    },
    [namespace]
  );

  const succeededCount = totals.succeed;
  const failedCount = totals.failed;
  const completedRuns = succeededCount + failedCount;
  const successRate = completedRuns > 0 ? Math.round((succeededCount / completedRuns) * 100) : 0;

  const resources: ResourceDef[] = [
    { label: "Projects", value: counts.projects ?? 0, icon: <HiOutlineDocumentDownload size={18} />, color: "blue", card: "projects" },
    { label: "Credentials", value: counts.credentials ?? 0, icon: <HiOutlineLockClosed size={18} />, color: "violet", card: "credentials" },
    { label: "Hosts", value: counts.hosts ?? 0, icon: <HiOutlineUserGroup size={18} />, color: "teal", card: "hosts" },
    { label: "Inventories", value: counts.inventories ?? 0, icon: <HiOutlineCollection size={18} />, color: "yellow", card: "inventories" },
    { label: "Plays", value: counts.plays ?? 0, icon: <HiOutlineFastForward size={18} />, color: "pink", card: "plays" },
    { label: "Users", value: counts.users ?? 0, icon: <HiOutlineUsers size={18} />, color: "cyan", card: "users" },
  ];

  const banner = (
    <PageBanner
      icon={<HiOutlineChartSquareBar size={26} />}
      title="Workspace Statistics"
      subtitle={`Run health and resource inventory for ${displayName || namespace}`}
      breadcrumbs={[{ label: "Workspaces" }, { label: displayName || namespace }]}
      actions={
        <Group gap="xs">
          <Menu shadow="md" width={220} position="bottom-end">
            <Menu.Target>
              <Button variant="subtle" color="gray">Quick links</Button>
            </Menu.Target>
            <Menu.Dropdown>
              <Menu.Label>Jump to</Menu.Label>
              <Menu.Item component={Link} href={ROUTES.analytics(namespace)}>Analytics</Menu.Item>
              <Menu.Item component={Link} href={ROUTES.entityList(namespace, "runs")}>Run activity</Menu.Item>
              <Menu.Item component={Link} href={ROUTES.entityList(namespace, "projects")}>Projects</Menu.Item>
              <Menu.Item component={Link} href={ROUTES.namespaceUsers(namespace)}>Operators</Menu.Item>
            </Menu.Dropdown>
          </Menu>
        </Group>
      }
    />
  );

  if (!stats) {
    return (
      <Container size="xl" className="py-6">
        <Stack gap="xl">
          {banner}
          {billingSlot}
          <Paper withBorder radius="lg" p="xl">
            <EmptyState
              icon={<HiOutlineExclamationCircle size={28} />}
              title="Statistics unavailable"
              description="You do not have permission to view these statistics, or no data was provided."
            />
          </Paper>
        </Stack>
      </Container>
    );
  }

  return (
    <LazyMotion features={domAnimation} strict>
    <Container size="xl" className="py-6">
      <Stack gap="xl">
        {banner}
        {billingSlot}

        {/* ── Run health ─────────────────────────────────────── */}
        <Stack gap="sm">
          <Text size="xs" fw={700} c="dimmed" tt="uppercase" className="tracking-wider">
            Run health · last 30 days
          </Text>
          <Paper withBorder radius="lg" p="lg">
            {completedRuns === 0 ? (
              <EmptyState
                compact
                icon={<HiOutlineTerminal size={24} />}
                title="No completed runs yet in the last 30 days"
                description="Trigger a play to start collecting run health data."
              />
            ) : (
              <Group align="center" gap="xl" wrap="wrap">
                <Group gap="md" wrap="nowrap">
                  <RingProgress
                    size={132}
                    thickness={12}
                    roundCaps
                    sections={[
                      { value: successRate, color: "teal" },
                      { value: 100 - successRate, color: "red" },
                    ]}
                    label={
                      <Stack gap={0} align="center">
                        <Text fw={700} size="xl" className="tabular-nums leading-none">
                          {successRate}%
                        </Text>
                        <Text size="xs" c="dimmed">success</Text>
                      </Stack>
                    }
                  />
                  <Stack gap={2}>
                    <Text size="sm" fw={600}>Success rate</Text>
                    <Text size="xs" c="dimmed" maw={200}>
                      {succeededCount.toLocaleString()} of {completedRuns.toLocaleString()} completed runs succeeded
                    </Text>
                  </Stack>
                </Group>

                <SimpleGrid cols={{ base: 1, xs: 3 }} spacing="sm" className="flex-1 min-w-[280px]">
                  <StatCard label="Succeeded" value={succeededCount} icon={<HiOutlineCheckCircle size={18} />} color="teal" onClick={() => openCardDrawer("succeeded-runs")} animateValue />
                  <StatCard label="Failed" value={failedCount} icon={<HiOutlineXCircle size={18} />} color="red" onClick={() => openCardDrawer("failed-runs")} animateValue />
                  <StatCard label="Completed" value={completedRuns} icon={<HiOutlineTerminal size={18} />} color="grape" onClick={() => openCardDrawer("runs")} animateValue />
                </SimpleGrid>
              </Group>
            )}
          </Paper>
        </Stack>

        {/* ── Resource inventory ─────────────────────────────── */}
        <Stack gap="sm">
          <Group justify="space-between" align="baseline">
            <Text size="xs" fw={700} c="dimmed" tt="uppercase" className="tracking-wider">
              Resources
            </Text>
            <Anchor component={Link} href={ROUTES.workspace(namespace)} size="xs" c="violet">
              Manage in workspace
            </Anchor>
          </Group>
          <StaggerContainer
            stagger={0.04}
            delayChildren={0.05}
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4"
          >
            {resources.map((r) => (
              <m.div key={r.label} variants={staggerItemVariants}>
                <StatCard
                  label={r.label}
                  value={r.value}
                  icon={r.icon}
                  color={r.color}
                  onClick={() => openCardDrawer(r.card)}
                  animateValue
                />
              </m.div>
            ))}
          </StaggerContainer>
        </Stack>

        {/* ── Daily run trend ────────────────────────────────── */}
        <m.div
          initial={reduceMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 280, damping: 26 }}
        >
          <RunStatusChart namespace={namespace} initialSeriesData={initialSeriesData} />
        </m.div>
      </Stack>

      <RightTableDrawer
        drawerOpened={drawer.opened}
        setDrawerOpened={(opened) => dispatchDrawer(opened ? { type: "open" } : { type: "close" })}
        items={drawer.items}
        loading={drawer.loading}
        title={drawer.title}
        emptyMessage={drawer.emptyMessage}
        enableRedirectButton={true}
        redirectLabel="Open full table"
        redirectHref={drawer.redirectHref}
      />
    </Container>
    </LazyMotion>
  );
}

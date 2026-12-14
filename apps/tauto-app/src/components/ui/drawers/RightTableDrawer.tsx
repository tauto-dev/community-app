"use client";

import { Fragment, useMemo, useState } from "react";
import {
  Drawer,
  Text,
  Stack,
  Paper,
  Group,
  Badge,
  ScrollArea,
  Space,
  Button,
  Select,
  TextInput,
  ActionIcon,
} from "@mantine/core";
import {
  HiEye,
  HiOutlineCollection,
  HiArrowRight,
  HiOutlineSearch,
  HiChevronLeft,
  HiChevronRight,
} from "react-icons/hi";
import Link from "next/link";

export interface RightDrawerItem {
  id: string;
  name: string;
  subtitle?: string;
  href: string;
  status?: string;
}

interface RightTableDrawerProps {
  drawerOpened: boolean;
  setDrawerOpened: (opened: boolean) => void;
  drawerData?: string[];
  dataEndpoint?: string;
  items?: RightDrawerItem[];
  title?: string;
  loading?: boolean;
  emptyMessage?: string;
  redirectLabel?: string;
  redirectHref?: string;
  enableRedirectButton?: boolean;
  pageSize?: number;
}

export default function RightTableDrawer({
  drawerOpened,
  setDrawerOpened,
  drawerData,
  dataEndpoint,
  items,
  title = "Attached Resources",
  loading = false,
  emptyMessage = "No resources found.",
  redirectLabel = "View all",
  redirectHref,
  enableRedirectButton = false,
  pageSize = 10,
}: RightTableDrawerProps) {
  const normalizedItems = useMemo<RightDrawerItem[]>(() => {
    if (Array.isArray(items)) return items;
    if (!Array.isArray(drawerData)) return [];

    return drawerData.map((item, index) => ({
      id: `${item}-${index}`,
      name: item,
      subtitle: "Click to view details",
      href: `${dataEndpoint}/${encodeURIComponent(item)}`,
    }));
  }, [items, drawerData, dataEndpoint]);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [currentPage, setCurrentPage] = useState(1);

  const statusOptions = useMemo(() => {
    const statuses = Array.from(
      new Set(normalizedItems.flatMap((item) => (item.status ? [item.status] : [])))
    ) as string[];

    if (statuses.length === 0) return [{ value: "all", label: "All" }];

    return [
      { value: "all", label: "All" },
      ...statuses.map((status) => ({ value: status, label: status })),
    ];
  }, [normalizedItems]);

  const filteredItems = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();

    const result = normalizedItems.filter((item) => {
      const matchesSearch =
        !term ||
        item.name.toLowerCase().includes(term) ||
        item.subtitle?.toLowerCase().includes(term);
      const matchesStatus = statusFilter === "all" || item.status === statusFilter;
      return matchesSearch && matchesStatus;
    });

    result.sort((a, b) =>
      sortOrder === "asc"
        ? a.name.localeCompare(b.name, undefined, { sensitivity: "base" })
        : b.name.localeCompare(a.name, undefined, { sensitivity: "base" })
    );

    return result;
  }, [normalizedItems, searchTerm, statusFilter, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const pagedItems = useMemo(() => {
    const start = (safeCurrentPage - 1) * pageSize;
    return filteredItems.slice(start, start + pageSize);
  }, [filteredItems, safeCurrentPage, pageSize]);

  const hasFilters = normalizedItems.length > 0;

  return (
    <Drawer
      opened={drawerOpened}
      onClose={() => setDrawerOpened(false)}
      position="right"
      size="md"
      closeButtonProps={{ "aria-label": "Close drawer" }}
      title={
        <Group gap="sm" className="w-full">
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 shadow-md">
            <HiOutlineCollection className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1">
            <Text size="lg" fw={700} className="text-content-primary dark:text-white">
              {title}
            </Text>
            <Group gap="xs" align="center">
              <Badge size="sm" variant="light" color="violet" className="font-mono">
                {filteredItems.length}
              </Badge>
              <Text size="xs" c="dimmed" className="text-content-secondary">
                {filteredItems.length === 1 ? "resource" : "resources"}
              </Text>
            </Group>
          </div>
          {enableRedirectButton && redirectHref ? (
            <Button
              component={Link}
              href={redirectHref}
              size="xs"
              variant="light"
              color="violet"
              rightSection={<HiArrowRight size={14} />}
              onClick={() => setDrawerOpened(false)}
            >
              {redirectLabel}
            </Button>
          ) : null}
        </Group>
      }
      classNames={{
        header: "border-b border-line pb-4",
        body: "bg-surface",
      }}
    >
      <Space h={20} />
      <Stack gap="sm" className="h-full">
        {hasFilters ? (
          <Group grow>
            <TextInput
              placeholder="Search items"
              leftSection={<HiOutlineSearch size={14} />}
              value={searchTerm}
              onChange={(event) => {
                setSearchTerm(event.currentTarget.value);
                setCurrentPage(1);
              }}
              size="xs"
            />
            <Select
              data={statusOptions}
              value={statusFilter}
              onChange={(value) => {
                setStatusFilter(value ?? "all");
                setCurrentPage(1);
              }}
              size="xs"
              allowDeselect={false}
            />
            <Select
              data={[
                { value: "asc", label: "A → Z" },
                { value: "desc", label: "Z → A" },
              ]}
              value={sortOrder}
              onChange={(value) => {
                setSortOrder((value as "asc" | "desc") ?? "asc");
                setCurrentPage(1);
              }}
              size="xs"
              allowDeselect={false}
            />
          </Group>
        ) : null}

        {loading ? (
          <Stack align="center" className="py-12">
            <Text size="sm" c="dimmed">
              Loading resources…
            </Text>
          </Stack>
        ) : filteredItems.length === 0 ? (
          <Stack align="center" className="py-12">
            <Text size="sm" c="dimmed">
              {emptyMessage}
            </Text>
          </Stack>
        ) : (
          <>
            <ScrollArea className="h-full -mx-4 px-4">
              <Stack gap="sm" className="pb-4">
                {pagedItems.map((item) => (
                  <Fragment key={item.id}>
                    <Link href={item.href} className="block group no-underline">
                      <Paper
                        p="md"
                        radius="md"
                        withBorder
                        className="
                          relative overflow-hidden
                          bg-surface
                          border-line
                          hover:border-brand-400 dark:hover:border-brand-500
                          hover:shadow-lg hover:shadow-brand-500/10
                          transition-[border-color,box-shadow] duration-200 ease-in-out
                          cursor-pointer
                        "
                      >
                        <div className="absolute inset-0 bg-gradient-to-r from-brand-500/5 to-brand-600/5 opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
                        <Group justify="space-between" wrap="nowrap" className="relative z-10">
                          <Group gap="sm" className="flex-1 min-w-0">
                            <div className="p-2.5 rounded-lg bg-brand-100 dark:bg-brand-900/30 group-hover:bg-gradient-to-br group-hover:from-brand-500 group-hover:to-brand-700 transition-colors duration-200">
                              <HiEye className="w-4 h-4 text-brand-600 dark:text-brand-400 group-hover:text-white transition-colors duration-200" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <Text
                                size="sm"
                                fw={600}
                                className="text-content-primary dark:text-white truncate group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors duration-200"
                              >
                                {item.name}
                              </Text>
                              <Text
                                size="xs"
                                c="dimmed"
                                className="text-content-muted mt-0.5"
                              >
                                {item.subtitle ?? "Click to view details"}
                              </Text>
                            </div>
                          </Group>

                          <HiArrowRight
                            className="
                              w-5 h-5 text-content-muted
                              group-hover:text-brand-600 dark:group-hover:text-brand-400
                              group-hover:translate-x-1
                              transition-[color,transform] duration-200 flex-shrink-0
                            "
                          />
                        </Group>
                        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-brand-600 to-brand-700 transform scale-x-[0.05] opacity-0 group-hover:scale-x-100 group-hover:opacity-100 transition-[transform,opacity] duration-300 origin-left" />
                      </Paper>
                    </Link>
                  </Fragment>
                ))}
              </Stack>
            </ScrollArea>

            <Group justify="space-between" className="px-1">
              <Text size="xs" c="dimmed">
                Page {safeCurrentPage} / {totalPages}
              </Text>
              <Group gap="xs">
                <ActionIcon
                  variant="light"
                  color="violet"
                  onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                  disabled={safeCurrentPage <= 1}
                >
                  <HiChevronLeft size={16} />
                </ActionIcon>
                <ActionIcon
                  variant="light"
                  color="violet"
                  onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                  disabled={safeCurrentPage >= totalPages}
                >
                  <HiChevronRight size={16} />
                </ActionIcon>
              </Group>
            </Group>
          </>
        )}
      </Stack>
    </Drawer>
  );
}

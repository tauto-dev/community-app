"use client";

import Link from "next/link";
import { TextInput, Select, Text, ActionIcon, Tooltip, Button } from "@mantine/core";
import {
  HiOutlineSearch,
  HiOutlineSortAscending,
  HiOutlineSortDescending,
  HiOutlineFilter,
  HiOutlinePlus,
  HiOutlineTrash,
} from "react-icons/hi";
import type { FilterConfig, SortOption } from "./EntityTable";
import { LiveRefreshIndicator } from "./LiveRefreshIndicator";

export function EntityTableToolbar({
  searchTerm,
  onSearchChange,
  filters,
  searchParams,
  onFilterChange,
  sortOptions,
  sortBy,
  sortOrder,
  onSortChange,
  onToggleSortOrder,
  someSelected,
  selectedCount,
  isBulkDeleting,
  onBulkDelete,
  createHref,
  createLabel,
  isLive = false,
  columnPicker,
}: {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  filters?: FilterConfig[];
  searchParams: URLSearchParams;
  onFilterChange: (key: string, value: string | null) => void;
  sortOptions?: SortOption[];
  sortBy: string;
  sortOrder: string;
  onSortChange: (value: string | null) => void;
  onToggleSortOrder: () => void;
  someSelected: boolean;
  selectedCount: number;
  isBulkDeleting: boolean;
  onBulkDelete: () => void;
  createHref?: string;
  createLabel?: string;
  /** True only while the table is actually polling — see useAutoRefreshTable. */
  isLive?: boolean;
  /** Column visibility menu, rendered next to the sort controls. */
  columnPicker?: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-2 mb-4 flex-none">
      <TextInput
        placeholder="Search..."
        aria-label="Search"
        size="sm"
        radius="md"
        leftSection={<HiOutlineSearch size={15} />}
        value={searchTerm}
        onChange={(e) => onSearchChange(e.target.value)}
        classNames={{
          input: "border-line focus:border-brand-400 dark:focus:border-brand-500",
        }}
        style={{ flex: 1, minWidth: 160 }}
      />

      {filters?.map((filter) => (
        <Select
          key={filter.key}
          placeholder={filter.label}
          // The placeholder is hidden once "All" is selected, so it can't be the name.
          aria-label={`Filter by ${filter.label.toLowerCase()}`}
          data={[{ label: 'All', value: 'all' }, ...filter.options]}
          value={searchParams.get(filter.key) || 'all'}
          onChange={(value) => onFilterChange(filter.key, value)}
          size="sm"
          radius="md"
          w={160}
          leftSection={<HiOutlineFilter size={14} className="text-content-muted" />}
          classNames={{
            input: "border-line focus:border-brand-400",
          }}
        />
      ))}

      {isLive && <LiveRefreshIndicator />}

      <div
        className="flex items-center gap-1.5 pl-2 border-l border-line"
        style={{ flexShrink: 0 }}
      >
        <Text size="xs" c="dimmed" style={{ whiteSpace: 'nowrap' }}>Sort:</Text>
        <Select
          aria-label="Sort by"
          data={sortOptions || [{ label: 'Created At', value: 'createdAt' }, { label: 'Name', value: 'name' }]}
          value={sortBy}
          onChange={onSortChange}
          size="sm"
          radius="md"
          w={148}
          allowDeselect={false}
          classNames={{
            input: "border-line focus:border-brand-400",
          }}
        />
        <Tooltip label={sortOrder === 'asc' ? 'Ascending' : 'Descending'} withArrow>
          <ActionIcon
            variant="subtle"
            color="violet"
            size={30}
            radius="md"
            onClick={onToggleSortOrder}
            aria-label={`Sort order: ${sortOrder === 'asc' ? 'ascending' : 'descending'} — click to toggle`}
          >
            {sortOrder === 'asc' ? <HiOutlineSortAscending size={17} /> : <HiOutlineSortDescending size={17} />}
          </ActionIcon>
        </Tooltip>
        {columnPicker}
      </div>

      {someSelected && (
        <Button
          leftSection={<HiOutlineTrash size={15} />}
          color="red"
          variant="light"
          size="sm"
          radius="md"
          loading={isBulkDeleting}
          onClick={onBulkDelete}
          style={{ flexShrink: 0 }}
        >
          Delete ({selectedCount})
        </Button>
      )}

      {createHref && (
        <Button
          component={Link}
          href={createHref}
          leftSection={<HiOutlinePlus size={15} />}
          color="violet"
          size="sm"
          radius="md"
          style={{ flexShrink: 0 }}
        >
          New {createLabel}
        </Button>
      )}
    </div>
  );
}

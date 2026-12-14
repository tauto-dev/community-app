"use client";

import { Pagination, Select, Group, Text } from "@mantine/core";

export function EntityTablePagination({
  page,
  pageSize,
  totalCount,
  totalPages,
  onPageChange,
  onPageSizeChange,
}: {
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (value: string | null) => void;
}) {
  return (
    <div className="flex items-center justify-between mt-3 px-1 flex-none">
      <div className="flex items-center gap-3">
        <Text size="xs" c="dimmed">
          {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, totalCount)} of {totalCount}
        </Text>
        <Group gap="xs">
          <Text size="xs" c="dimmed">Rows:</Text>
          <Select
            value={pageSize.toString()}
            onChange={onPageSizeChange}
            data={Array.from(new Set(['10', '20', '50', '100', pageSize.toString()])).sort((a, b) => Number(a) - Number(b))}
            allowDeselect={false}
            size="xs"
            w={64}
            classNames={{ input: "focus:border-brand-400 border-line" }}
          />
        </Group>
      </div>
      <Pagination
        total={totalPages}
        value={page}
        onChange={onPageChange}
        color="violet"
        radius="md"
        size="sm"
        withEdges
      />
    </div>
  );
}

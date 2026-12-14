"use client";

import { Text, Tooltip, Box } from "@mantine/core";

export default function DefaultCell({ value }: { value?: unknown }) {
  let label: string;

  if (value === null || value === undefined || value === "") {
    return (
      <Text size="sm" c="dimmed" fs="italic">
        Not set
      </Text>
    );
  }

  if (Array.isArray(value)) {
    label = value.join(", ");
  } else if (typeof value === "object") {
    try {
      label = JSON.stringify(value, null, 2);
    } catch {
      return (
        <Text size="sm" c="dimmed" fs="italic">
          Not set
        </Text>
      );
    }
  } else {
    label = String(value);
  }

  const isLong = label.length > 50;

  if (isLong) {
    return (
      <Tooltip
        label={label}
        withArrow
        position="top"
        multiline
        maw={400}
        transitionProps={{ transition: "pop", duration: 200 }}
      >
        <Box>
          <Text size="sm" lineClamp={1} style={{ maxWidth: 200 }}>
            {label}
          </Text>
        </Box>
      </Tooltip>
    );
  }

  return (
    <Text size="sm">
      {label}
    </Text>
  );
}

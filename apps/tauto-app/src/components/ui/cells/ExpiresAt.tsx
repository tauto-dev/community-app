"use client";

import { Text, Badge, Tooltip } from "@mantine/core";
import { HiOutlineClock, HiOutlineExclamationCircle, HiOutlineCheckCircle } from "react-icons/hi";

function formatRelative(ms: number): string {
  const abs = Math.abs(ms);
  const minute = 60_000;
  const hour = 60 * minute;
  const day = 24 * hour;

  if (abs >= day) {
    const d = Math.round(abs / day);
    return `${d}d`;
  }
  if (abs >= hour) {
    const h = Math.round(abs / hour);
    return `${h}h`;
  }
  const m = Math.round(abs / minute);
  return `${m}m`;
}

export default function ExpiresAtCell({ value }: { value?: string | null }) {
  if (!value) {
    return (
      <Text size="sm" c="dimmed" fs="italic">
        Never expires
      </Text>
    );
  }

  const date = new Date(value);
  if (isNaN(date.getTime())) {
    return (
      <Text size="sm" c="dimmed" fs="italic">
        Invalid date
      </Text>
    );
  }

  const now = new Date();
  const diff = date.getTime() - now.getTime();
  const expired = diff <= 0;
  const soonThreshold = 15 * 60 * 1000; // 15 minutes
  const expiresSoon = !expired && diff <= soonThreshold;

  const relative = formatRelative(diff);
  const tooltipText = date.toLocaleString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const getConfig = () => {
    if (expired) {
      return {
        color: "red" as const,
        icon: <HiOutlineExclamationCircle size={14} />,
        label: `Expired ${relative} ago`,
      };
    }
    if (expiresSoon) {
      return {
        color: "yellow" as const,
        icon: <HiOutlineClock size={14} />,
        label: `Expires in ${relative}`,
      };
    }
    return {
      color: "teal" as const,
      icon: <HiOutlineCheckCircle size={14} />,
      label: `Expires in ${relative}`,
    };
  };

  const config = getConfig();

  return (
    <Tooltip
      label={tooltipText}
      withArrow
      position="top"
      transitionProps={{ transition: "pop", duration: 200 }}
    >
      <Badge
        variant="light"
        color={config.color}
        size="md"
        radius="md"
        leftSection={config.icon}
      >
        {config.label}
      </Badge>
    </Tooltip>
  );
}

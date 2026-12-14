"use client";

import { Anchor, Text, Tooltip, Badge } from "@mantine/core";
import { HiOutlineExternalLink, HiOutlineGlobe } from "react-icons/hi";

export default function UrlCell({ value }: { value: string }) {
  if (!value) {
    return (
      <Text size="sm" c="dimmed" fs="italic">
        Not set
      </Text>
    );
  }

  const displayUrl = value.replace(/^https?:\/\//, "").replace(/\/$/, "");
  const isLong = displayUrl.length > 40;

  return (
    <Tooltip
      label={value}
      withArrow
      position="top"
      multiline
      maw={400}
      disabled={!isLong}
      transitionProps={{ transition: "pop", duration: 200 }}
    >
      <Anchor
        href={value}
        target="_blank"
        rel="noopener noreferrer"
        underline="never"
        className="group"
      >
        <Badge
          variant="light"
          color="blue"
          size="lg"
          radius="md"
          leftSection={<HiOutlineGlobe size={14} />}
          rightSection={
            <HiOutlineExternalLink
              size={12}
              className="opacity-60 group-hover:opacity-100 transition-opacity"
            />
          }
          className="cursor-pointer hover:shadow-sm transition-shadow"
        >
          <Text size="xs" lineClamp={1} maw={200}>
            {displayUrl}
          </Text>
        </Badge>
      </Anchor>
    </Tooltip>
  );
}

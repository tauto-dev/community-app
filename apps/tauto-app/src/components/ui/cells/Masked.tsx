"use client";

import { Badge, Tooltip } from "@mantine/core";
import { HiOutlineLockClosed, HiOutlineShieldCheck } from "react-icons/hi";

export default function MaskedCell({ value }: { value: string }) {
  const hasValue = !!value;

  return (
    <Tooltip
      label={hasValue ? "Sensitive data hidden" : "No value set"}
      withArrow
      position="top"
      transitionProps={{ transition: "pop", duration: 200 }}
    >
      <Badge
        variant="outline"
        color="gray"
        size="md"
        radius="md"
        leftSection={
          hasValue ? (
            <HiOutlineShieldCheck size={14} />
          ) : (
            <HiOutlineLockClosed size={14} />
          )
        }
      >
        {hasValue ? "••••••••" : "Not set"}
      </Badge>
    </Tooltip>
  );
}

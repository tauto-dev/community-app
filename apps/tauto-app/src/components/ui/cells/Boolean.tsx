"use client";

import { Badge } from "@mantine/core";
import { HiOutlineCheck, HiOutlineX, HiOutlineMinus } from "react-icons/hi";

export default function BooleanCell({ value }: { value?: boolean | null }) {
  if (value === true) {
    return (
      <Badge
        variant="light"
        color="teal"
        size="md"
        radius="md"
        leftSection={<HiOutlineCheck size={14} />}
      >
        True
      </Badge>
    );
  }

  if (value === false) {
    return (
      <Badge
        variant="light"
        color="red"
        size="md"
        radius="md"
        leftSection={<HiOutlineX size={14} />}
      >
        False
      </Badge>
    );
  }

  return (
    <Badge
      variant="light"
      color="gray"
      size="md"
      radius="md"
      leftSection={<HiOutlineMinus size={14} />}
    >
      Not set
    </Badge>
  );
}

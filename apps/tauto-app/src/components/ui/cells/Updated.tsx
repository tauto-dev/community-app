"use client";

import { HiOutlineClock } from "react-icons/hi";
import { DateCell, UserCell } from "@/components/ui/data-display/DateCell";

function UpdatedAtCell({ value }: { value: string }) {
  return (
    <DateCell
      value={value}
      icon={<HiOutlineClock size={12} />}
      color="blue"
      emptyLabel="Never updated"
    />
  );
}

function ShortUpdatedAtCell({ value }: { value: string }) {
  return (
    <DateCell
      value={value}
      icon={<HiOutlineClock size={12} />}
      color="blue"
      emptyLabel="Never updated"
    />
  );
}

function UpdatedByCell({ value }: { value: string }) {
  return <UserCell value={value} color="blue" emptyLabel="Never updated" />;
}

export { UpdatedAtCell, UpdatedByCell, ShortUpdatedAtCell };
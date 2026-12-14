import type { UseFormReturnType } from "@mantine/form";

export type InventoryFormValues = {
  name: string;
  description: string;
  environment: string;
  hosts: string[];
  /** Inventory groups as YAML (see canvas/builder/inventory/groups-yaml.ts) */
  groups: string;
  known_hosts: string;
};

export type InventoryBuilderNodeData = {
  form: UseFormReturnType<InventoryFormValues>;
  hosts: string[];
  namespace: string;
  isUpdateForm: boolean;
};

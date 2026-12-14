import type { UseFormReturnType } from "@mantine/form";
import type { ConnectedNetwork } from "./entities";
import type { SurveyQuestion } from "./entities/run.types";

export type PlayFormValues = {
  name: string;
  description: string;
  inventory: string;
  project: string;
  environment: string;
  run_on: 'auto' | 'customer' | 'tauto';
  /** Pinned external runner name; "" = any available (least busy) */
  runner: string;
  connected_network: string;
  vault_credentials: string[];
  locked_launch_options: string[];
  survey: SurveyQuestion[];
  // Ansible execution options
  verbosity: number;
  check_mode: boolean;
  diff_mode: boolean;
  tags: string;
  skip_tags: string;
  limit: string;
  forks: number;
  become: boolean;
  connection_timeout: number;
  ansible_version: string;
};

export type PlayBuilderNodeData = {
  form: UseFormReturnType<PlayFormValues>;
  inventories: string[];
  projects: string[];
  namespace: string;
  isUpdateForm: boolean;
  yamlError: string | null;
  setYamlError: (error: string | null) => void;
  /** Runner version labels from ANSIBLE_IMAGES; first entry is the default */
  ansibleVersions?: string[];
  /** Choices for the Infrastructure node's editor */
  connectedNetworks?: ConnectedNetwork[];
  runners?: string[];
  vaultCredentials?: string[];
};

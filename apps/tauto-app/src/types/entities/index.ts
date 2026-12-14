/**
 * Entity Types - Consolidated type definitions for all entities
 * This file exports all entity types from a single location
 */

import type { BaseEntity } from '../common.types';
import type { components } from '../generated/tenant';
import type { components as RootComponents } from '../generated/root';

type Tenant = components['schemas'];
type RootSchemas = RootComponents['schemas'];

// Re-export base types
export type { BaseEntity } from '../common.types';

// Import Project type first since it's used in PlayFormProps
export type { Project, ProjectFormData, ProjectFormProps } from './project.types';
export type * from './run.types';
export type * from './statistics.types';

/**
 * Credential Types
 */
export type CredentialType = Tenant['CredentialType'];

/**
 * Credential Entity
 */
/** List rows carry the summary; the rest (secrets masked) only comes from the detail endpoint. */
export type Credential = BaseEntity &
  Tenant['CredentialSummary'] &
  Partial<Omit<Tenant['CredentialOut'], keyof Tenant['CredentialSummary']>>;

export interface CredentialFormData {
  name: string;
  type: CredentialType;
  description?: string;
  username?: string;
  // Server (SSH) specific fields
  password?: string;
  root_password?: string;
  key?: string;
  // Git specific field
  token?: string;
}

/**
 * Host Entity
 */
/** List rows carry the summary; description/environment/inventories only come from the detail endpoint. */
export type Host = BaseEntity &
  Tenant['HostSummary'] &
  Partial<Pick<Tenant['HostOut'], 'description' | 'environment' | 'inventories'>>;

export type OsEolStatus = NonNullable<Tenant['HostFactOut']['eol_status']>;

/**
 * Full gathered-fact snapshot for one host (GET /api/v1/hosts/{name}/facts).
 */
export type HostFacts = Tenant['HostFactOut'];

/** One entry of a host's fact history (GET /api/v1/hosts/{name}/facts/history). */
export type HostFactChange = Tenant['HostFactChangeOut'];

export interface HostFormData {
  name: string;
  description?: string;
  hostname?: string;
  ip?: string;
  credential?: string;
  environment?: string;
}

/**
 * Inventory Entity
 */
export type Inventory = BaseEntity &
  Tenant['InventorySummary'] &
  Partial<Pick<Tenant['InventoryOut'], 'description' | 'environment' | 'groups' | 'known_hosts' | 'plays'>>;

export interface InventoryFormData {
  name: string;
  description?: string;
  environment?: string;
  groups?: string;
  known_hosts?: string;
  hosts?: string[];
}

/**
 * Invitation Entity
 */
/** Admin list rows carry roles/createdAt; the invitee's pending list adds token/namespace_name. */
export type Invitation = RootSchemas['InvitationListItem'] &
  Partial<Omit<RootSchemas['PendingInvitation'], keyof RootSchemas['InvitationListItem']>> & {
    disableActions?: boolean;
  };

/**
 * Play Entity
 */
export type ConnectedNetworkType = Tenant['ConnectedNetworkType'];

export type ConnectedNetwork = BaseEntity & Tenant['ConnectedNetworkOut'];

export interface ConnectedNetworkFormData {
  name: string;
  type: ConnectedNetworkType;
  description?: string;
  config: string;
}

export type PlayRunOn = 'auto' | 'customer' | 'tauto';

/** List rows carry the summary; description/environment only come from the detail endpoint. */
export type Play = BaseEntity &
  Omit<Tenant['PlaySummary'], 'run_on'> &
  Partial<Pick<Tenant['PlayOut'], 'description' | 'environment'>> & {
    // Where runs go: "auto" = least busy enabled external runner, else the managed
    // cluster; "customer" = an external runner (optionally pinned); "tauto" = managed cluster
    run_on: PlayRunOn;
  };

export interface PlayFormData {
  name: string;
  description?: string;
  inventory?: string;
  project?: string;
  environment?: string;
  run_on?: PlayRunOn;
  ansible_version?: string;
  // Ansible execution options
  verbosity?: number;
  check_mode?: boolean;
  diff_mode?: boolean;
  tags?: string;
  skip_tags?: string;
  limit?: string;
  forks?: number;
  become?: boolean;
  connection_timeout?: number;
}

/**
 * IAM Role Entity
 */
export type IAMRole = BaseEntity &
  Tenant['RoleSummary'] &
  Partial<Pick<Tenant['RoleOut'], 'description'>> & {
    // The form edits endpoints as a JSON string; the API returns the object.
    endpoints?: string | Tenant['RoleOut']['endpoints'];
  };

/** @deprecated Use IAMRole */
export type Role = IAMRole;

export interface IAMRoleFormData {
  name: string;
  description?: string;
  endpoints?: string;
}

/** @deprecated Use IAMRoleFormData */
export type RoleFormData = IAMRoleFormData;

/**
 * NamespaceUser Entity
 */
export type NamespaceUser = Omit<BaseEntity, 'createdAt' | 'createdBy' | 'updatedAt' | 'updatedBy'> &
  Tenant['NamespaceUserSummary'];

export interface NamespaceUserFormData {
  name: string;
  roles: string[];
}

/**
 * Form Props (generic interface for entity forms)
 */
export interface EntityFormProps<T, F> {
  namespace: string;
  initialData?: T;
  entityName?: string;
  onSuccess?: () => void;
}

// Specific form props that need additional data
export interface CredentialFormProps extends EntityFormProps<Credential, CredentialFormData> {}

export interface HostFormProps extends EntityFormProps<Host, HostFormData> {
  credentials?: Credential[];
}

export interface InventoryFormProps extends EntityFormProps<Inventory, InventoryFormData> {
  hosts?: Host[];
}

import type { Project } from './project.types';

export interface PlayFormProps extends EntityFormProps<Play, PlayFormData> {
  inventories?: Inventory[];
  projects?: Project[];
  connectedNetworks?: ConnectedNetwork[];
  /** External runner names a "customer" play can pin */
  runners?: string[];
  /** Vault credential names a play can use to decrypt ansible-vault content */
  vaultCredentials?: string[];
  /** Runner version labels from ANSIBLE_IMAGES; first entry is the default */
  ansibleVersions?: string[];
}

export interface IAMRoleFormProps extends EntityFormProps<IAMRole, IAMRoleFormData> {}

/** @deprecated Use IAMRoleFormProps */
export type RoleFormProps = IAMRoleFormProps;

export interface NamespaceUserFormProps extends EntityFormProps<NamespaceUser, NamespaceUserFormData> {
  roles?: IAMRole[];
  /** The editor's own flags in this namespace: roles granting more can't be assigned. */
  grantable: Record<string, string>;
  ssoManagesRoles?: boolean;
  ssoProviderName?: string;
}

// Re-export from other type files (Project already exported above)
export type { NamespaceFormData, NamespaceContextValue } from './namespace.types';
export type { InvitationContextValue } from './invitation.types';
export type { SSOConnection, SSOConnectionFormData, SSOTestResult, SSOSyncResult, SSOSyncSummary, SSOScimTokenResponse, SSOProviderType, RoleSyncMode } from './sso.types';
export type { KubernetesCluster, KubernetesClusterDefault, RunnersList, KubernetesClusterFormData, KubernetesTestResult } from './kubernetes.types';

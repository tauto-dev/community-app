/**
 * Entity schemas
 * Validation for all tenant entity CRUD forms
 */

import * as z from 'zod';
import { isValidGitRepositoryURL, GIT_REPOSITORY_URL_MESSAGE } from '../git-url';
import { FIELD_LIMITS } from '../field-limits';

/**
 * Common field validators
 */
const entityName = z
  .string()
  .min(1, 'Name is required')
  .max(FIELD_LIMITS.NAME, 'Name must be 64 characters or fewer');

const optionalDescription = z
  .string()
  .max(FIELD_LIMITS.DESCRIPTION, 'Description must be 1024 characters or fewer')
  .optional()
  .or(z.literal(''));

/**
 * Host form schema
 */
export const hostSchema = z.object({
  name: entityName,
  description: optionalDescription,
  hostname: z
    .string()
    .max(FIELD_LIMITS.HOSTNAME, 'Hostname must be 64 characters or fewer')
    .optional()
    .or(z.literal('')),
  ip: z
    .union([z.literal(''), z.ipv4(), z.ipv6()], {
      error: 'Please enter a valid IPv4 or IPv6 address',
    })
    .optional(),
  credential: z
    .string()
    .min(1, 'Credential is required'),
});

export type HostFormData = z.infer<typeof hostSchema>;

/**
 * Credential form schemas (server, git, vault, galaxy)
 */
const credentialBase = z.object({
  name: entityName,
  description: optionalDescription,
  username: z
    .string()
    .max(FIELD_LIMITS.CREDENTIAL_USERNAME, 'Username must be 64 characters or fewer')
    .optional()
    .or(z.literal('')),
});

export const credentialServerSchema = credentialBase.extend({
  type: z.literal('server'),
  password: z
    .string()
    .max(256, 'Password must be 256 characters or fewer')
    .optional()
    .or(z.literal('')),
  root_password: z
    .string()
    .max(256, 'Root password must be 256 characters or fewer')
    .optional()
    .or(z.literal('')),
  key: z
    .string()
    .max(FIELD_LIMITS.CREDENTIAL_KEY, 'SSH key is too long')
    .optional()
    .or(z.literal('')),
});

export const credentialGitSchema = credentialBase.extend({
  type: z.literal('git'),
  token: z
    .string()
    .max(512, 'Token must be 512 characters or fewer')
    .optional()
    .or(z.literal('')),
});

export const credentialVaultSchema = credentialBase.extend({
  type: z.literal('vault'),
  username: z
    .string()
    .regex(/^[A-Za-z0-9_.-]*$/, "Vault ID: letters, digits, '.', '_' and '-' only")
    .max(FIELD_LIMITS.CREDENTIAL_USERNAME, 'Vault ID must be 64 characters or fewer')
    .optional()
    .or(z.literal('')),
  password: z.string().min(1, 'Vault password is required').max(256, 'Password must be 256 characters or fewer'),
});

const cloudSetting = z
  .string()
  .regex(/^[A-Za-z0-9._:-]*$/, "Letters, digits, '.', '_', ':' and '-' only")
  .max(128, 'Must be 128 characters or fewer');

/** aws / azure / gcp / vmware; required fields mirror api/tenant/services/cloud_credentials.py. */
export const credentialCloudSchema = credentialBase
  .extend({
    type: z.enum(['aws', 'azure', 'gcp', 'vmware', 'hashicorp_vault', 'aws_secrets_manager']),
    token: z.string().max(319, 'Token must be 319 bytes or fewer').optional().or(z.literal('')),
    url: z
      .string()
      .regex(/^(https:\/\/\S+)?$/, 'Use an https:// address')
      .max(512)
      .optional(),
    namespace: z.string().regex(/^[A-Za-z0-9._:/-]*$/).max(128).optional(),
    kv_mount: z.string().regex(/^[A-Za-z0-9._:/-]*$/).max(128).optional(),
    auth_mount: z.string().regex(/^[A-Za-z0-9._:/-]*$/).max(128).optional(),
    region: z.string().regex(/^[a-z0-9-]*$/, 'An AWS region, e.g. eu-west-3').max(32).optional(),
    password: z.string().max(127, 'Secret must be 127 bytes or fewer').optional().or(z.literal('')),
    key: z.string().max(FIELD_LIMITS.CREDENTIAL_KEY, 'Key is too long').optional().or(z.literal('')),
    tenant: cloudSetting.optional(),
    subscription: cloudSetting.optional(),
    project: cloudSetting.optional(),
    host: z
      .string()
      .regex(/^[A-Za-z0-9._:-]*$/, 'Use a host name or address')
      .max(255)
      .optional(),
    validate_certs: z.boolean().optional(),
  })
  .superRefine((value, ctx) => {
    if (value.type === 'azure' && !value.tenant) {
      ctx.addIssue({ code: 'custom', path: ['tenant'], message: 'Tenant ID is required' });
    }
    if (value.type === 'hashicorp_vault' && !value.url) {
      ctx.addIssue({ code: 'custom', path: ['url'], message: 'The Vault address is required' });
    }
    if (value.type === 'aws_secrets_manager' && !value.region) {
      ctx.addIssue({ code: 'custom', path: ['region'], message: 'The region is required' });
    }
    if (value.type === 'vmware' && !value.host) {
      ctx.addIssue({ code: 'custom', path: ['host'], message: 'vCenter host is required' });
    }
  });

export const credentialGalaxySchema = credentialBase.extend({
  type: z.literal('galaxy'),
  url: z
    .string()
    .regex(/^https:\/\/\S+$/, 'Use the https:// address of the server')
    .max(512, 'URL must be 512 characters or fewer'),
  auth_url: z
    .string()
    .regex(/^https:\/\/\S+$/, 'Use the https:// address of the SSO token endpoint')
    .max(512, 'URL must be 512 characters or fewer')
    .optional()
    .or(z.literal('')),
  token: z
    .string()
    .max(512, 'Token must be 512 characters or fewer')
    .optional()
    .or(z.literal('')),
});

export type CredentialServerFormData = z.infer<typeof credentialServerSchema>;
export type CredentialGitFormData = z.infer<typeof credentialGitSchema>;

/**
 * Inventory form schema
 */
export const inventorySchema = z.object({
  name: entityName,
  description: optionalDescription,
  hosts: z.array(z.string()).optional(),
});

export type InventoryFormData = z.infer<typeof inventorySchema>;

/**
 * Project form schema
 */
export const projectSchema = z.object({
  name: entityName.min(2, 'Name must be at least 2 characters'),
  description: optionalDescription,
  url: z
    .string()
    .min(1, 'Repository URL is required')
    .max(FIELD_LIMITS.PROJECT_URL, 'URL must be 128 characters or fewer')
    .refine(
      (val) => isValidGitRepositoryURL(val),
      { message: GIT_REPOSITORY_URL_MESSAGE },
    ),
  branch: z
    .string()
    .max(128, 'Branch name must be 128 characters or fewer')
    .optional()
    .or(z.literal('')),
  path: z
    .string()
    .max(FIELD_LIMITS.PROJECT_PATH, 'Path must be 128 characters or fewer')
    .optional()
    .or(z.literal('')),
  credential: z
    .string()
    .optional()
    .or(z.literal('')),
});

export type ProjectFormData = z.infer<typeof projectSchema>;

/**
 * Play form schema
 */
export const playSchema = z.object({
  name: entityName,
  description: optionalDescription,
  project: z.string().optional().or(z.literal('')),
  inventory: z.string().optional().or(z.literal('')),
  environment: z.string().optional().or(z.literal('')),
  ansible_version: z.string().max(64, 'Ansible version must be 64 characters or fewer').optional().or(z.literal('')),
  // Ansible execution options
  verbosity: z.coerce.number().int().min(0).max(4).optional().default(0),
  check_mode: z.coerce.boolean().optional().default(false),
  diff_mode: z.coerce.boolean().optional().default(false),
  tags: z.string().max(1024, 'Tags must be 1024 characters or fewer').optional().or(z.literal('')),
  skip_tags: z.string().max(1024, 'Skip tags must be 1024 characters or fewer').optional().or(z.literal('')),
  limit: z.string().max(512, 'Limit must be 512 characters or fewer').optional().or(z.literal('')),
  forks: z.coerce.number().int().min(1).max(100).optional().default(5),
  become: z.coerce.boolean().optional().default(false),
  connection_timeout: z.coerce.number().int().min(1).max(3600).optional().default(30),
});

export type PlayFormData = z.infer<typeof playSchema>;

/**
 * Role form schema
 */
export const roleSchema = z.object({
  name: entityName.regex(
    /^[a-z0-9_-]+$/,
    'Role name must be lowercase alphanumeric with optional hyphens or underscores',
  ),
  description: optionalDescription,
  endpoints: z.string().optional().or(z.literal('')),
});

export type RoleFormData = z.infer<typeof roleSchema>;

/**
 * Namespace user form schema
 */
export const namespaceUserSchema = z.object({
  name: z.string().min(1, 'User name is required').max(FIELD_LIMITS.NAME, 'Name must be 64 characters or fewer'),
  roles: z.array(z.string()).optional(),
});

export type NamespaceUserFormData = z.infer<typeof namespaceUserSchema>;

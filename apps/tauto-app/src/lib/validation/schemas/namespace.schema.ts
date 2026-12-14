/**
 * Namespace schemas
 * Validation for namespace creation forms
 */

import * as z from 'zod';

/**
 * Namespace name validation (reusable)
 */
// Mirrors the API (root/services/namespace_lifecycle.py): the name becomes a
// database name, a Kubernetes namespace and Redis keys, so letters and digits only.
const namespaceName = z
  .string()
  .min(1, 'Namespace name is required')
  .regex(/^[a-z0-9]{2,32}$/, 'Name must be 2 to 32 lowercase letters or digits');

/**
 * Namespace creation schema (simple form)
 */
export const namespaceCreateSchema = z.object({
  name: namespaceName,
});

export type NamespaceCreateFormData = z.infer<typeof namespaceCreateSchema>;

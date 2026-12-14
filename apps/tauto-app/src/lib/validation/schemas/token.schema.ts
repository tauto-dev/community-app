/**
 * API Token schemas
 * Validation for token creation and update forms
 */

import * as z from 'zod';
import { FIELD_LIMITS } from '../field-limits';

/**
 * Token creation schema
 */
export const tokenCreateSchema = z.object({
  name: z
    .string()
    .min(1, 'Token name is required')
    .max(FIELD_LIMITS.TOKEN_NAME, 'Name must be 128 characters or fewer'),
  description: z
    .string()
    .max(FIELD_LIMITS.TOKEN_DESCRIPTION, 'Description must be 1024 characters or fewer')
    .optional()
    .or(z.literal('')),
  namespace_id: z
    .string()
    .min(1, 'Please select a namespace'),
  permissions: z
    .string()
    .min(1, 'At least one permission is required')
    .refine(
      (val) => {
        try {
          const parsed = JSON.parse(val);
          return Object.keys(parsed).length > 0;
        } catch {
          return false;
        }
      },
      { message: 'At least one permission must be selected' },
    ),
  expires_in_days: z
    .number()
    .int('Must be a whole number')
    .min(1, 'Minimum 1 day')
    .max(365, 'Maximum 365 days')
    .optional(),
});

export type TokenCreateFormData = z.infer<typeof tokenCreateSchema>;

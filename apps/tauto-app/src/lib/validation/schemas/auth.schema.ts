/**
 * Authentication schemas
 * Validation for login and registration forms
 */

import * as z from 'zod';
import { FIELD_LIMITS } from '../field-limits';

/**
 * Login form schema
 */
export const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'Email is required')
    .max(FIELD_LIMITS.EMAIL, 'Email must be 128 characters or fewer')
    .check(z.email('Please enter a valid email address')),
  password: z
    .string()
    .min(1, 'Password is required'),
});

export type LoginFormData = z.infer<typeof loginSchema>;

/**
 * Registration form schema
 */
export const registerSchema = z
  .object({
    name: z
      .string()
      .min(2, 'Full name must be at least 2 characters')
      .max(FIELD_LIMITS.USER_NAME, 'Name must be 64 characters or fewer'),
    email: z
      .string()
      .min(1, 'Email is required')
      .max(FIELD_LIMITS.EMAIL, 'Email must be 128 characters or fewer')
      .check(z.email('Please enter a valid email address')),
    // Password is optional — empty string or absent means passwordless account
    password: z
      .string()
      .max(128, 'Password must be 128 characters or fewer')
      .refine(
        (v) => !v || v.length >= 8,
        'Password must be at least 8 characters',
      )
      .refine(
        (v) => !v || /[0-9]/.test(v),
        'Password must include a number',
      )
      .refine(
        (v) => !v || /[a-z]/.test(v),
        'Password must include a lowercase letter',
      )
      .refine(
        (v) => !v || /[A-Z]/.test(v),
        'Password must include an uppercase letter',
      )
      .refine(
        (v) => !v || /[$&+,:;=?@#|'<>.^*()%!-]/.test(v),
        'Password must include a special character',
      )
      .optional()
      .or(z.literal('')),
    confirmPassword: z
      .string()
      .optional()
      .or(z.literal('')),
    terms: z
      .literal(true, { error: 'You must accept the terms and conditions' }),
  })
  .refine(
    (data) => {
      const pw = data.password ?? '';
      const confirm = data.confirmPassword ?? '';
      // Only require match when a password was actually typed
      return !pw || pw === confirm;
    },
    {
      message: 'Passwords do not match',
      path: ['confirmPassword'],
    },
  );

export type RegisterFormData = z.infer<typeof registerSchema>;

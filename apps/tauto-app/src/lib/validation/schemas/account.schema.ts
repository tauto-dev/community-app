/**
 * Account management validation schemas
 * OTP verification, password change, and email change
 */

import * as z from 'zod';
import { FIELD_LIMITS } from '../field-limits';

/** 6-digit OTP code */
export const otpCodeSchema = z
  .string()
  .min(1, 'Verification code is required')
  .regex(/^\d{6}$/, 'Code must be exactly 6 digits');

/** OTP login — step 1: email only */
export const otpEmailSchema = z.object({
  email: z
    .string()
    .min(1, 'Email is required')
    .max(FIELD_LIMITS.EMAIL, 'Email must be 128 characters or fewer')
    .check(z.email('Please enter a valid email address')),
});

/** OTP login — step 2: email + code */
export const otpVerifySchema = z.object({
  email: z
    .string()
    .min(1, 'Email is required')
    .check(z.email()),
  code: otpCodeSchema,
});

/** Password change — step 1 */
export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(128, 'Password must be 128 characters or fewer')
      .regex(/[0-9]/, 'Password must include a number')
      .regex(/[a-z]/, 'Password must include a lowercase letter')
      .regex(/[A-Z]/, 'Password must include an uppercase letter')
      .regex(/[$&+,:;=?@#|'<>.^*()%!-]/, 'Password must include a special character'),
    confirmNewPassword: z.string().min(1, 'Please confirm your new password'),
  })
  .refine((data) => data.newPassword === data.confirmNewPassword, {
    message: 'Passwords do not match',
    path: ['confirmNewPassword'],
  });

/** Set password (OAuth users without a local password) — step 1 */
export const setPasswordSchema = z
  .object({
    newPassword: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(128, 'Password must be 128 characters or fewer')
      .regex(/[0-9]/, 'Password must include a number')
      .regex(/[a-z]/, 'Password must include a lowercase letter')
      .regex(/[A-Z]/, 'Password must include an uppercase letter')
      .regex(/[$&+,:;=?@#|'<>.^*()%!-]/, 'Password must include a special character'),
    confirmNewPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.newPassword === data.confirmNewPassword, {
    message: 'Passwords do not match',
    path: ['confirmNewPassword'],
  });

/** Email change — step 1 */
export const changeEmailSchema = z.object({
  newEmail: z
    .string()
    .min(1, 'Email is required')
    .max(FIELD_LIMITS.EMAIL, 'Email must be 128 characters or fewer')
    .check(z.email('Please enter a valid email address')),
});

export type OtpEmailData = z.infer<typeof otpEmailSchema>;
export type OtpVerifyData = z.infer<typeof otpVerifySchema>;
export type ChangePasswordData = z.infer<typeof changePasswordSchema>;
export type SetPasswordData = z.infer<typeof setPasswordSchema>;
export type ChangeEmailData = z.infer<typeof changeEmailSchema>;

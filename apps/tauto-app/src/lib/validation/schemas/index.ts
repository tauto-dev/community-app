/**
 * Zod Validation Schemas - Central export
 * All form validation schemas for the application
 */

export { FIELD_LIMITS, charCount, INPUT_WRAPPER_ORDER } from '../field-limits';
export { loginSchema, registerSchema } from './auth.schema';
export {
  namespaceCreateSchema,
} from './namespace.schema';
export {
  hostSchema,
  credentialServerSchema,
  credentialGitSchema,
  credentialVaultSchema,
  credentialGalaxySchema,
  credentialCloudSchema,
  inventorySchema,
  projectSchema,
  playSchema,
  roleSchema,
  namespaceUserSchema,
} from './entity.schema';
export {
  tokenCreateSchema,
} from './token.schema';
export {
  otpCodeSchema,
  otpEmailSchema,
  otpVerifySchema,
  changePasswordSchema,
  setPasswordSchema,
  changeEmailSchema,
} from './account.schema';
export type {
  OtpEmailData,
  OtpVerifyData,
  ChangePasswordData,
  SetPasswordData,
  ChangeEmailData,
} from './account.schema';
export { zodResolver, validateFormData } from './resolver';

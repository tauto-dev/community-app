/**
 * Zod → Mantine form resolver
 * Bridges Zod schemas with Mantine's useForm validate option
 */

import type * as z from 'zod';

type FormErrors = Record<string, string>;

/**
 * Creates a Mantine-compatible validate function from a Zod schema.
 * Use with `useForm({ validate: zodResolver(schema) })`.
 *
 * @example
 * ```ts
 * const form = useForm({
 *   initialValues: { name: '', email: '' },
 *   validate: zodResolver(loginSchema),
 * });
 * ```
 */
export function zodResolver<T extends z.ZodType>(
  schema: T,
): (values: Record<string, unknown>) => FormErrors {
  return (values) => {
    const result = schema.safeParse(values);
    const errors: FormErrors = {};

    if (!result.success) {
      for (const issue of result.error.issues) {
        const path = issue.path.join('.');
        if (path && !errors[path]) {
          errors[path] = issue.message;
        }
      }
    }

    return errors;
  };
}

/**
 * Validates FormData against a Zod schema.
 * Returns either the parsed data or a fieldErrors map.
 * Useful in server actions.
 *
 * @example
 * ```ts
 * const result = validateFormData(loginSchema, formData);
 * if (!result.success) return { success: false, error: 'Validation failed', fieldErrors: result.errors };
 * const { email, password } = result.data;
 * ```
 */
export function validateFormData<T extends z.ZodType>(
  schema: T,
  formData: FormData,
): { success: true; data: z.infer<T> } | { success: false; errors: FormErrors; message: string } {
  const raw: Record<string, unknown> = {};

  formData.forEach((value, key) => {
    // Handle multiple values for the same key (e.g., MultiSelect)
    if (raw[key] !== undefined) {
      if (Array.isArray(raw[key])) {
        (raw[key] as unknown[]).push(value);
      } else {
        raw[key] = [raw[key], value];
      }
    } else {
      raw[key] = value;
    }
  });

  const result = schema.safeParse(raw);

  if (result.success) {
    return { success: true, data: result.data };
  }

  const errors: FormErrors = {};
  const messages: string[] = [];

  for (const issue of result.error.issues) {
    const path = issue.path.join('.');
    if (path && !errors[path]) {
      errors[path] = issue.message;
    }
    messages.push(issue.message);
  }

  return {
    success: false,
    errors,
    message: messages[0] || 'Validation failed',
  };
}

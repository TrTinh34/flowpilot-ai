import { z } from 'zod';

const emailField = z.string().min(1, 'Email is required').email('Enter a valid email address');

const passwordField = z
  .string()
  .min(1, 'Password is required')
  .refine(
    (v) => new TextEncoder().encode(v).length <= 72,
    'Password must be 72 bytes or fewer (UTF-8)',
  );

export const loginSchema = z.object({
  email: emailField,
  password: passwordField,
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    displayName: z.string().trim().min(1, 'Display name is required'),
    email: emailField,
    password: passwordField,
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

export type RegisterFormValues = z.infer<typeof registerSchema>;
export type RegisterApiPayload = Omit<RegisterFormValues, 'confirmPassword'>;

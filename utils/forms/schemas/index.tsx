import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().min(1, 'Log in ID is required'),
  password: z.string().min(1, 'Password is required'),
});

export type TLoginForm = z.infer<typeof loginSchema>;

import type { z } from 'zod';
import type { loginSchema } from '@/utils/forms/schemas';

export type TLoginForm = z.infer<typeof loginSchema>;

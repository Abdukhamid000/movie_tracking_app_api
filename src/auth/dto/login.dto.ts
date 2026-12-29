import { z } from 'zod';

export const loginSchema = z.object({
  phone: z.e164(),
  // No minimum length here: a password that is too short is just wrong.
  password: z.string().min(1).max(255),
});

export type LoginDto = z.infer<typeof loginSchema>;

import { createInsertSchema } from 'drizzle-orm/zod';
import { z } from 'zod';
import { users } from '../../database/schema.js';

export const createUserSchema = createInsertSchema(users, {
  name: (schema) => schema.trim().min(1),
  phone: z.e164(),
  password: (schema) => schema.min(8),
}).pick({ name: true, phone: true, password: true });

export type CreateUserDto = z.infer<typeof createUserSchema>;

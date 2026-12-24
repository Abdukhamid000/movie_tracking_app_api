import { createInsertSchema } from 'drizzle-orm/zod';
import { z } from 'zod';
import { directors } from '../../database/schema.js';

export const createDirectorSchema = createInsertSchema(directors, {
  name: (schema) => schema.trim().min(1),
}).pick({ name: true });

export type CreateDirectorDto = z.infer<typeof createDirectorSchema>;

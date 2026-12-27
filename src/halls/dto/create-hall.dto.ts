import { createInsertSchema } from 'drizzle-orm/zod';
import { z } from 'zod';
import { halls } from '../../database/schema.js';

export const createHallSchema = createInsertSchema(halls, {
  name: (schema) => schema.trim().min(1),
  // Rows are lettered A-Z.
  rowCount: (schema) => schema.min(1).max(26),
  // Seats in each row, not in the whole hall.
  seatCount: (schema) => schema.min(1).max(50),
}).pick({ name: true, rowCount: true, seatCount: true });

export type CreateHallDto = z.infer<typeof createHallSchema>;

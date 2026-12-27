import { createInsertSchema } from 'drizzle-orm/zod';
import { z } from 'zod';
import { seats } from '../../database/schema.js';

// hallId is not here: it comes from the URL, POST /halls/:id/seats.
export const createSeatSchema = createInsertSchema(seats, {
  row: (schema) =>
    schema.toUpperCase().regex(/^[A-Z]$/, 'Row must be a single letter A-Z'),
  seatNumber: (schema) => schema.min(1).max(50),
}).pick({ row: true, seatNumber: true });

export type CreateSeatDto = z.infer<typeof createSeatSchema>;

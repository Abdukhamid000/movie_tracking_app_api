import { createInsertSchema } from 'drizzle-orm/zod';
import { z } from 'zod';
import { bookings } from '../../database/schema.js';

// totalPrice, status and expiresAt are not here: the server sets them.
export const createBookingSchema = createInsertSchema(bookings, {
  userId: (schema) => schema.positive(),
  showtimeId: (schema) => schema.positive(),
})
  .pick({ userId: true, showtimeId: true })
  .extend({
    // Not a column in bookings: each id becomes a row in booking_seats.
    seatIds: z
      .array(z.int32().positive())
      .min(1, 'Choose at least one seat')
      .refine(
        (ids) => new Set(ids).size === ids.length,
        'Each seat can be chosen only once',
      ),
  });

export type CreateBookingDto = z.infer<typeof createBookingSchema>;

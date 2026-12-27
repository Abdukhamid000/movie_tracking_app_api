import { createInsertSchema } from 'drizzle-orm/zod';
import { z } from 'zod';
import { showtimes } from '../../database/schema.js';

// endsAt is not here: the server calculates it from the movie's duration.
export const createShowtimeSchema = createInsertSchema(showtimes, {
  hallId: (schema) => schema.positive(),
  movieId: (schema) => schema.positive(),
  // Sent as a decimal number, passed on as a string because Drizzle uses strings
  // for numeric(10, 2) columns.
  price: z
    .number()
    .min(0)
    .max(99_999_999.99)
    .multipleOf(0.01, 'Price can have at most 2 decimal places')
    .transform((value) => value.toFixed(2)),
  // JSON has no dates, so this takes an ISO string with a time zone.
  startsAt: z.iso
    .datetime({ offset: true })
    .transform((value) => new Date(value))
    .refine((date) => date > new Date(), 'Showtime must start in the future'),
}).pick({ hallId: true, movieId: true, price: true, startsAt: true });

export type CreateShowtimeDto = z.infer<typeof createShowtimeSchema>;

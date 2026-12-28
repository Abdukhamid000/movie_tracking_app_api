import { z } from 'zod';
import { createBookingSchema } from './create-booking.dto.js';

export const updateBookingSchema = createBookingSchema.partial();

export type UpdateBookingDto = z.infer<typeof updateBookingSchema>;

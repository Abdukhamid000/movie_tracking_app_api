import { z } from 'zod';
import { createShowtimeSchema } from './create-showtime.dto.js';

export const updateShowtimeSchema = createShowtimeSchema.partial();

export type UpdateShowtimeDto = z.infer<typeof updateShowtimeSchema>;

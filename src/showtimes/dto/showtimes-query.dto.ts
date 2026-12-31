import { z } from 'zod';

export const showtimesQuerySchema = z.object({
  // Query values are text. The maximum is the largest Postgres integer.
  movieId: z.coerce.number().int().min(1).max(2_147_483_647).optional(),
});

export type ShowtimesQueryDto = z.infer<typeof showtimesQuerySchema>;

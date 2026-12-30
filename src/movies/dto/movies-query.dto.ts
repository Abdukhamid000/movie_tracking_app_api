import z from 'zod';

export const moviesQuerySchema = z.object({
  title: z.string().trim().min(1).max(255).optional(),
});

export type MoviesQueryDto = z.infer<typeof moviesQuerySchema>;

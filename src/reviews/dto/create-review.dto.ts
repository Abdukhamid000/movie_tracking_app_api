import { createInsertSchema } from 'drizzle-orm/zod';
import { z } from 'zod';
import { reviews } from '../../database/schema.js';

// userId is not here: it comes from the token.
export const createReviewSchema = createInsertSchema(reviews, {
  title: (schema) => schema.trim().min(1),
  body: (schema) => schema.trim().min(1),
  movieId: (schema) => schema.positive(),
  rating: (schema) => schema.min(1).max(10),
}).pick({ title: true, body: true, movieId: true, rating: true });

export type CreateReviewDto = z.infer<typeof createReviewSchema>;

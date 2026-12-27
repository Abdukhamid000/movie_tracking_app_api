import { createInsertSchema } from 'drizzle-orm/zod';
import { z } from 'zod';
import { reviews } from '../../database/schema.js';

export const createReviewSchema = createInsertSchema(reviews, {
  title: (schema) => schema.trim().min(1),
  body: (schema) => schema.trim().min(1),
  // The column is nullable only to keep reviews of deleted users, so a new
  // review still requires a user.
  userId: z.int32().positive(),
  movieId: (schema) => schema.positive(),
  rating: (schema) => schema.min(1).max(10),
}).pick({ title: true, body: true, userId: true, movieId: true, rating: true });

export type CreateReviewDto = z.infer<typeof createReviewSchema>;

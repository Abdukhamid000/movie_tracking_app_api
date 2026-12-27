import { z } from 'zod';
import { createReviewSchema } from './create-review.dto.js';

export const updateReviewSchema = createReviewSchema.partial();

export type UpdateReviewDto = z.infer<typeof updateReviewSchema>;

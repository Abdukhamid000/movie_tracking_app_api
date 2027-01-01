import { z } from 'zod';
import { createReviewSchema } from './create-review.dto.js';

// movieId and rating are not here: only the text of a review can be edited.
export const updateReviewSchema = createReviewSchema
  .pick({ title: true, body: true })
  .partial()
  .refine(
    (dto) => Object.keys(dto).length > 0,
    'Send a title or a body to update',
  );

export type UpdateReviewDto = z.infer<typeof updateReviewSchema>;

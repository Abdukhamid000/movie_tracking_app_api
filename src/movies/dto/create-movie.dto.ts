import type { SchemaObject } from '@nestjs/swagger';
import { createSchemaFactory } from 'drizzle-orm/zod';
import { z } from 'zod';
import { movies } from '../../database/schema.js';

// The form is multipart (it carries the image), so numbers arrive as text.
const { createInsertSchema } = createSchemaFactory({
  coerce: { number: true },
});

export const createMovieSchema = createInsertSchema(movies, {
  directorId: (schema) => schema.positive(),
  title: (schema) => schema.trim().min(1),
  duration: (schema) => schema.positive(),
  // 1888 is the year of the oldest surviving film.
  releaseYear: (schema) => schema.min(1888).max(2100),
}).pick({
  directorId: true,
  title: true,
  description: true,
  releaseYear: true,
  duration: true,
});

export type CreateMovieDto = z.infer<typeof createMovieSchema>;

/** Only for Swagger: the form's fields plus the image, which Multer handles. */
export const createMovieFormSchema = z.toJSONSchema(
  createMovieSchema.extend({ image: z.file() }),
  { target: 'openapi-3.0', io: 'input' },
) as SchemaObject;

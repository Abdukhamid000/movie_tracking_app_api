import { z } from 'zod';
import { createDirectorSchema } from './create-director.dto.js';

export const updateDirectorSchema = createDirectorSchema.partial();

export type UpdateDirectorDto = z.infer<typeof updateDirectorSchema>;

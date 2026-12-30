import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { ilike } from 'drizzle-orm';
import { type NodePgDatabase } from 'drizzle-orm/node-postgres';
import {
  isForeignKeyViolation,
  isUniqueViolation,
} from '../database/errors.js';
import { movies } from '../database/schema.js';
import type { CreateMovieDto } from './dto/create-movie.dto.js';
import type { UpdateMovieDto } from './dto/update-movie.dto.js';

@Injectable()
export class MoviesService {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase) {}

  async create(createMovieDto: CreateMovieDto) {
    try {
      const [movie] = await this.db
        .insert(movies)
        .values(createMovieDto)
        .returning();
      return movie;
    } catch (e) {
      if (isForeignKeyViolation(e)) {
        throw new NotFoundException('Director not found');
      }

      if (isUniqueViolation(e)) {
        throw new ConflictException(
          'This director already has a movie with this title and release year',
        );
      }
      throw e;
    }
  }

  async findAll(title?: string) {
    return this.db
      .select()
      .from(movies)
      .where(title ? ilike(movies.title, `\%${title}\%`) : undefined)
      .orderBy(movies.title, movies.id);
  }

  findOne(id: number) {
    return `This action returns a #${id} movie`;
  }

  update(id: number, updateMovieDto: UpdateMovieDto) {
    return `This action updates a #${id} movie`;
  }

  remove(id: number) {
    return `This action removes a #${id} movie`;
  }
}

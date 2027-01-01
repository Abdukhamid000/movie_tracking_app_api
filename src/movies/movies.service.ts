import {
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { InjectDisk, StorageDisk } from '@nestjs/storage';
import { desc, eq, ilike } from 'drizzle-orm';
import { type NodePgDatabase } from 'drizzle-orm/node-postgres';
import {
  isForeignKeyViolation,
  isRestrictViolation,
  isUniqueViolation,
} from '../database/errors.js';
import { movies, reviews, users } from '../database/schema.js';
import type { CreateMovieDto } from './dto/create-movie.dto.js';
import type { UpdateMovieDto } from './dto/update-movie.dto.js';

@Injectable()
export class MoviesService {
  private readonly logger = new Logger(MoviesService.name);
  constructor(
    @InjectDrizzle() private readonly db: NodePgDatabase,
    @InjectDisk('images') private readonly images: StorageDisk,
  ) {}

  async create(createMovieDto: CreateMovieDto, imageKey: string) {
    try {
      const [movie] = await this.db
        .insert(movies)
        .values({ ...createMovieDto, imageKey })
        .returning();
      // An insert that doesn't throw always returns its row.
      return this.withImageUrl(movie!);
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
    const rows = await this.db
      .select()
      .from(movies)
      .where(title ? ilike(movies.title, `%${title}%`) : undefined)
      .orderBy(movies.title, movies.id);
    return rows.map((movie) => this.withImageUrl(movie));
  }

  async findOne(id: number) {
    const [movie] = await this.db
      .select()
      .from(movies)
      .where(eq(movies.id, id));
    if (!movie) throw new NotFoundException('Movie not found');
    return this.withImageUrl(movie);
  }

  update(id: number, updateMovieDto: UpdateMovieDto) {
    return `This action updates a #${id} movie`;
  }

  async findMovieReviews(id: number) {
    await this.findOne(id);

    return await this.db
      .select({
        review: reviews,
        user: { id: users.id, name: users.name },
      })
      .from(reviews)
      .where(eq(reviews.movieId, id))
      .leftJoin(users, eq(reviews.userId, users.id))
      .orderBy(desc(reviews.createdAt), desc(reviews.id));
  }

  async remove(id: number) {
    try {
      const [movie] = await this.db
        .delete(movies)
        .where(eq(movies.id, id))
        .returning();

      if (!movie) throw new NotFoundException('Movie not found');
      try {
        await this.images.delete(movie.imageKey);
      } catch (e) {
        this.logger.error(`Could not delete image ${movie.imageKey}`, e);
      }
    } catch (e) {
      if (isRestrictViolation(e)) {
        throw new ConflictException(
          'This movie has showtimes, so it cannot be deleted',
        );
      }

      throw e;
    }
  }

  private withImageUrl({ imageKey, ...movie }: typeof movies.$inferSelect) {
    return { ...movie, imageUrl: this.images.url(imageKey) };
  }
}

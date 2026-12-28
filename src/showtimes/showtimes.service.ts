import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { eq } from 'drizzle-orm';
import { type NodePgDatabase } from 'drizzle-orm/node-postgres';
import {
  isExclusionViolation,
  isForeignKeyViolation,
  isUniqueViolation,
} from '../database/errors.js';
import { movies, showtimes } from '../database/schema.js';
import type { CreateShowtimeDto } from './dto/create-showtime.dto.js';
import type { UpdateShowtimeDto } from './dto/update-showtime.dto.js';

const MS_PER_MINUTE = 60_000;

@Injectable()
export class ShowtimesService {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase) {}

  async create(createShowtimeDto: CreateShowtimeDto) {
    const [movie] = await this.db
      .select({ duration: movies.duration })
      .from(movies)
      .where(eq(movies.id, createShowtimeDto.movieId));

    if (!movie) throw new NotFoundException('Movie not found');

    const showtime = {
      ...createShowtimeDto,
      endsAt: new Date(
        createShowtimeDto.startsAt.getTime() + movie.duration * MS_PER_MINUTE,
      ),
    };

    try {
      const [created] = await this.db
        .insert(showtimes)
        .values(showtime)
        .returning();
      return created;
    } catch (e) {
      if (isUniqueViolation(e) || isExclusionViolation(e)) {
        throw new ConflictException(
          'This hall already has a showtime at that time',
        );
      }

      if (isForeignKeyViolation(e)) {
        throw new NotFoundException('Hall not found');
      }

      throw e;
    }
  }

  findAll() {
    return `This action returns all showtimes`;
  }

  findOne(id: number) {
    return `This action returns a #${id} showtime`;
  }

  update(id: number, updateShowtimeDto: UpdateShowtimeDto) {
    return `This action updates a #${id} showtime`;
  }

  remove(id: number) {
    return `This action removes a #${id} showtime`;
  }
}

import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, asc, eq, gt, sql } from 'drizzle-orm';
import { type NodePgDatabase } from 'drizzle-orm/node-postgres';
import {
  isExclusionViolation,
  isForeignKeyViolation,
  isUniqueViolation,
} from '../database/errors.js';
import {
  bookingSeats,
  halls,
  movies,
  seats,
  showtimes,
} from '../database/schema.js';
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

  async findUpcoming(movieId?: number) {
    return await this.db
      .select()
      .from(showtimes)
      .where(
        and(
          movieId ? eq(showtimes.movieId, movieId) : undefined,
          gt(showtimes.startsAt, new Date()),
        ),
      )
      .innerJoin(halls, eq(showtimes.hallId, halls.id))
      .orderBy(asc(showtimes.startsAt));
  }

  /** Returns every seat of the showtime's hall, marked as booked or not. */
  async findAllSeats(showtimeId: number) {
    const [foundShowtime] = await this.db
      .select({ hallId: showtimes.hallId })
      .from(showtimes)
      .where(eq(showtimes.id, showtimeId));

    if (!foundShowtime) throw new NotFoundException('Showtime not found');

    return await this.db
      .select({
        id: seats.id,
        row: seats.row,
        seatNumber: seats.seatNumber,
        active: seats.active,
        isBooked: sql<boolean>`${bookingSeats.seatId} is not null`,
      })
      .from(seats)
      .leftJoin(
        bookingSeats,
        and(
          eq(bookingSeats.seatId, seats.id),
          // Must stay in the join: in `where` it would remove the free seats.
          eq(bookingSeats.showtimeId, showtimeId),
        ),
      )
      .where(eq(seats.hallId, foundShowtime.hallId))
      .orderBy(asc(seats.row), asc(seats.seatNumber));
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

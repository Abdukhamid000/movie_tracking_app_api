import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { Cron, CronExpression } from '@nestjs/schedule';
import { and, desc, eq, inArray, lt } from 'drizzle-orm';
import { type NodePgDatabase } from 'drizzle-orm/node-postgres';
import type { PaginationDto } from '../common/pagination.dto.js';
import {
  isForeignKeyViolation,
  isUniqueViolation,
} from '../database/errors.js';
import {
  bookings,
  bookingSeats,
  seats,
  showtimes,
  users,
} from '../database/schema.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';
import { UpdateBookingDto } from './dto/update-booking.dto.js';

@Injectable()
export class BookingsService {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase) {}

  async create(userId: number, createBookingDto: CreateBookingDto) {
    const [foundShowtime] = await this.db
      .select()
      .from(showtimes)
      .where(eq(showtimes.id, createBookingDto.showtimeId));

    if (!foundShowtime) throw new NotFoundException('Showtime not found');
    if (foundShowtime.startsAt.getTime() < Date.now()) {
      throw new ConflictException('Cannot book for old showtime');
    }

    const [user] = await this.db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.id, userId));

    if (!user) throw new NotFoundException('User not found');

    const foundSeats = await this.db
      .select()
      .from(seats)
      .where(
        and(
          inArray(seats.id, createBookingDto.seatIds),
          eq(seats.active, true),
          eq(seats.hallId, foundShowtime.hallId),
        ),
      );

    if (foundSeats.length !== createBookingDto.seatIds.length) {
      throw new NotFoundException(
        'One or more seats are not available in this hall',
      );
    }

    const totalCents =
      foundSeats.length * Math.round(Number(foundShowtime.price) * 100);

    const newBooking = {
      ...createBookingDto,
      userId,
      expiresAt: new Date(Date.now() + 5 * 60_000),
      totalPrice: (totalCents / 100).toFixed(2),
    };

    try {
      return await this.db.transaction(async (tx) => {
        const [booking] = await tx
          .insert(bookings)
          .values(newBooking)
          .returning({ id: bookings.id });

        if (!booking) throw new Error('Booking was not created');

        const newBookingSeats = foundSeats.map((item) => ({
          bookingId: booking.id,
          seatId: item.id,
          showtimeId: foundShowtime.id,
        }));

        await tx.insert(bookingSeats).values(newBookingSeats);

        return {
          id: booking.id,
          totalPrice: newBooking.totalPrice,
          expiresAt: newBooking.expiresAt,
        };
      });
    } catch (e) {
      if (isForeignKeyViolation(e))
        throw new NotFoundException('Showtime or user not found');

      if (isUniqueViolation(e)) {
        throw new ConflictException('One of these seats is already booked');
      }
      throw e;
    }
  }

  @Cron(CronExpression.EVERY_MINUTE)
  async expireBookings() {
    await this.db.transaction(async (tx) => {
      // 1. update the expired bookings, and return their ids
      const expiredBookings = await tx
        .update(bookings)
        .set({ status: 'expired' })
        .where(
          and(
            eq(bookings.status, 'pending'),
            lt(bookings.expiresAt, new Date()),
          ),
        )
        .returning({ id: bookings.id });

      if (expiredBookings.length === 0) return;

      await tx.delete(bookingSeats).where(
        inArray(
          bookingSeats.bookingId,
          expiredBookings.map((item) => item.id),
        ),
      );
    });
  }

  findAll(userId: number) {
    return this.db.select().from(bookings).where(eq(bookings.userId, userId));
  }

  /** Returns the bookings of all users, newest first. */
  findAllForAdmin({ page, limit }: PaginationDto) {
    return this.db
      .select()
      .from(bookings)
      .orderBy(desc(bookings.id))
      .limit(limit)
      .offset((page - 1) * limit);
  }

  findOne(id: number) {
    return `This action returns a #${id} booking`;
  }

  update(id: number, updateBookingDto: UpdateBookingDto) {
    return `This action updates a #${id} booking`;
  }

  remove(id: number) {
    return `This action removes a #${id} booking`;
  }
}

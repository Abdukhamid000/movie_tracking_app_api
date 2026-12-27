import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { type NodePgDatabase } from 'drizzle-orm/node-postgres';
import {
  isForeignKeyViolation,
  isUniqueViolation,
} from '../database/errors.js';
import { halls, seats } from '../database/schema.js';
import type { CreateHallDto } from './dto/create-hall.dto.js';
import type { CreateSeatDto } from './dto/create-seat.dto.js';

@Injectable()
export class HallsService {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase) {}

  async create(createHallDto: CreateHallDto) {
    const [hall] = await this.db
      .insert(halls)
      .values(createHallDto)
      .returning();
    return hall;
  }

  async createSeat(hallId: number, createSeatDto: CreateSeatDto) {
    try {
      const [seat] = await this.db
        .insert(seats)
        .values({ ...createSeatDto, hallId: hallId })
        .returning();
      return seat;
    } catch (e) {
      if (isForeignKeyViolation(e)) {
        throw new NotFoundException('Hall not found');
      }

      if (isUniqueViolation(e)) {
        throw new ConflictException('This seat already exists in this hall');
      }

      throw e;
    }
  }
}

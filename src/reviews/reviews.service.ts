import { ConflictException, Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { isUniqueViolation } from '../database/errors.js';
import { reviews } from '../database/schema.js';
import type { CreateReviewDto } from './dto/create-review.dto.js';
import type { UpdateReviewDto } from './dto/update-review.dto.js';

@Injectable()
export class ReviewsService {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase) {}

  async create(userId: number, createReviewDto: CreateReviewDto) {
    try {
      return await this.db
        .insert(reviews)
        .values({ ...createReviewDto, userId })
        .returning();
    } catch (e) {
      if (isUniqueViolation(e)) {
        throw new ConflictException('User and movie should be unique');
      }
      throw e;
    }
  }

  findAll() {
    return `This action returns all reviews`;
  }

  findOne(id: number) {
    return `This action returns a #${id} review`;
  }

  update(id: number, updateReviewDto: UpdateReviewDto) {
    return `This action updates a #${id} review`;
  }

  remove(id: number) {
    return `This action removes a #${id} review`;
  }
}

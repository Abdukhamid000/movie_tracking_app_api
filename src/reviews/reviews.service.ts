import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, eq } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import {
  isForeignKeyViolation,
  isUniqueViolation,
} from '../database/errors.js';
import { reviews } from '../database/schema.js';
import type { CreateReviewDto } from './dto/create-review.dto.js';
import type { UpdateReviewDto } from './dto/update-review.dto.js';

@Injectable()
export class ReviewsService {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase) {}

  async create(userId: number, createReviewDto: CreateReviewDto) {
    try {
      const [review] = await this.db
        .insert(reviews)
        .values({ ...createReviewDto, userId })
        .returning();
      return review;
    } catch (e) {
      if (isUniqueViolation(e)) {
        throw new ConflictException('User has already reviewed this movie');
      }

      if (isForeignKeyViolation(e)) {
        throw new NotFoundException('User or movie not found');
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

  async update(id: number, userId: number, updateReviewDto: UpdateReviewDto) {
    const [updatedReview] = await this.db
      .update(reviews)
      .set(updateReviewDto)
      .where(and(eq(reviews.id, id), eq(reviews.userId, userId)))
      .returning();

    if (!updatedReview) {
      throw new NotFoundException('Review not found');
    }

    return updatedReview;
  }

  async remove(id: number, userId: number) {
    const [deletedReview] = await this.db
      .delete(reviews)
      .where(and(eq(reviews.id, id), eq(reviews.userId, userId)))
      .returning();

    if (!deletedReview) {
      throw new NotFoundException('Review not found');
    }
  }
}

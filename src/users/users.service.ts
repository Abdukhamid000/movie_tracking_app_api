import { ConflictException, Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { DrizzleQueryError } from 'drizzle-orm/errors';
import { type NodePgDatabase } from 'drizzle-orm/node-postgres';
import { DatabaseError } from 'pg';
import { users } from '../database/schema.js';
import type { CreateUserDto } from './dto/create-user.dto.js';
import type { UpdateUserDto } from './dto/update-user.dto.js';

@Injectable()
export class UsersService {
  constructor(
    @InjectDrizzle()
    private readonly db: NodePgDatabase,
  ) {}
  async create(createUserDto: CreateUserDto) {
    try {
      const [user] = await this.db
        .insert(users)
        .values(createUserDto)
        .returning();
      return user;
    } catch (e) {
      if (
        e instanceof DrizzleQueryError &&
        e.cause instanceof DatabaseError &&
        e.cause.code === '23505'
      ) {
        throw new ConflictException('Phone number is already registered');
      }
      throw e;
    }
  }

  findAll() {
    return this.db.select().from(users);
  }

  findOne(id: number) {
    return `This action returns a #${id} user`;
  }

  update(id: number, updateUserDto: UpdateUserDto) {
    return `This action updates a #${id} user`;
  }

  remove(id: number) {
    return `This action removes a #${id} user`;
  }
}

import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { directors } from '../database/schema.js';
import type { CreateDirectorDto } from './dto/create-director.dto.js';
import type { UpdateDirectorDto } from './dto/update-director.dto.js';

@Injectable()
export class DirectorsService {
  constructor(
    @InjectDrizzle()
    private readonly db: NodePgDatabase,
  ) {}

  async create(createDirectorDto: CreateDirectorDto) {
    const [director] = await this.db
      .insert(directors)
      .values(createDirectorDto)
      .returning();
    return director;
  }

  findAll() {
    return this.db.select().from(directors);
  }

  findOne(id: number) {
    return `This action returns a #${id} director`;
  }

  update(id: number, updateDirectorDto: UpdateDirectorDto) {
    return `This action updates a #${id} director`;
  }

  remove(id: number) {
    return `This action removes a #${id} director`;
  }
}

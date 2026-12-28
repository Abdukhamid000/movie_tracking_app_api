import { ConflictException, Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { hash } from 'argon2';
import { type NodePgDatabase } from 'drizzle-orm/node-postgres';
import { isUniqueViolation } from '../database/errors.js';
import { users } from '../database/schema.js';
import type { CreateUserDto } from './dto/create-user.dto.js';
import type { UpdateUserDto } from './dto/update-user.dto.js';

// The columns that are safe to return. The password is left out on purpose.
const publicUserColumns = {
  id: users.id,
  name: users.name,
  role: users.role,
  phone: users.phone,
  createdAt: users.createdAt,
  updatedAt: users.updatedAt,
};

@Injectable()
export class UsersService {
  constructor(
    @InjectDrizzle()
    private readonly db: NodePgDatabase,
  ) {}
  async create(createUserDto: CreateUserDto) {
    const password = await hash(createUserDto.password);

    try {
      const [user] = await this.db
        .insert(users)
        .values({ ...createUserDto, password })
        .returning(publicUserColumns);
      return user;
    } catch (e) {
      if (isUniqueViolation(e)) {
        throw new ConflictException('Phone number is already registered');
      }
      throw e;
    }
  }

  findAll() {
    return this.db.select(publicUserColumns).from(users);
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

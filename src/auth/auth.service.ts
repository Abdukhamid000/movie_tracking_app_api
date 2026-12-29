import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectDrizzle } from '@nestjs/drizzle';
import { hash, verify } from 'argon2';
import { eq } from 'drizzle-orm';
import { type NodePgDatabase } from 'drizzle-orm/node-postgres';
import { SignJWT } from 'jose';
import type { Env } from '../config/env.schema.js';
import { users } from '../database/schema.js';
import type { LoginDto } from './dto/login.dto.js';

const TOKEN_LIFETIME = '1h';

@Injectable()
export class AuthService {
  private readonly secret: Uint8Array;
  private readonly dummyHash = hash('dummy password');

  constructor(
    @InjectDrizzle() private readonly db: NodePgDatabase,
    config: ConfigService<Env, true>,
  ) {
    this.secret = new TextEncoder().encode(
      config.get('JWT_SECRET', { infer: true }),
    );
  }

  async login({ phone, password }: LoginDto) {
    const [user] = await this.db
      .select({ id: users.id, password: users.password })
      .from(users)
      .where(eq(users.phone, phone));

    const isValid = await verify(
      user?.password ?? (await this.dummyHash),
      password,
    );
    if (!user || !isValid) {
      throw new UnauthorizedException('Wrong phone or password');
    }

    return { accessToken: await this.createToken(user.id) };
  }

  private createToken(userId: number) {
    return new SignJWT()
      .setProtectedHeader({ alg: 'HS256' })
      .setSubject(String(userId))
      .setIssuedAt()
      .setExpirationTime(TOKEN_LIFETIME)
      .sign(this.secret);
  }
}

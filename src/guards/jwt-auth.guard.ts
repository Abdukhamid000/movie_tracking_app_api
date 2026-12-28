import {
  Injectable,
  UnauthorizedException,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { jwtVerify } from 'jose';
import type { Env } from '../config/env.schema.js';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator.js';

export type AuthenticatedRequest = Request & { user: { id: number } };

@Injectable()
export class AuthGuard implements CanActivate {
  private readonly secret: Uint8Array;

  constructor(
    private readonly reflector: Reflector,
    config: ConfigService<Env, true>,
  ) {
    // jose needs the secret as bytes, not as a string.
    this.secret = new TextEncoder().encode(
      config.get('JWT_SECRET', { infer: true }),
    );
  }

  async canActivate(ctx: ExecutionContext) {
    const isPublic = this.reflector.getAllAndOverride<boolean | undefined>(
      IS_PUBLIC_KEY,
      [ctx.getHandler(), ctx.getClass()],
    );
    if (isPublic) return true;

    const req = ctx.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = this.getToken(req);
    if (!token) throw new UnauthorizedException('Token is missing');

    req.user = { id: await this.getUserId(token) };
    return true;
  }

  /** Reads the token from the `Authorization: Bearer <token>` header. */
  private getToken(req: Request) {
    const [type, token] = req.headers.authorization?.split(' ') ?? [];
    return type?.toLowerCase() === 'bearer' ? token : undefined;
  }

  private async getUserId(token: string) {
    try {
      const { payload } = await jwtVerify(token, this.secret, {
        algorithms: ['HS256'],
        // Without this, a token that has no expiry would be valid forever.
        requiredClaims: ['sub', 'exp'],
      });
      const id = Number(payload.sub);
      if (!Number.isInteger(id) || id < 1) throw new Error('Invalid user id');
      return id;
    } catch {
      throw new UnauthorizedException('Token is invalid or expired');
    }
  }
}

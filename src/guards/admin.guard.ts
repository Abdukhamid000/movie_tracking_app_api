import {
  ForbiddenException,
  Injectable,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { eq } from 'drizzle-orm';
import { type NodePgDatabase } from 'drizzle-orm/node-postgres';
import { users } from '../database/schema.js';
import type { AuthenticatedRequest } from './jwt-auth.guard.js';

/** Allows only admins. AuthGuard is global, so it has already set `req.user`. */
@Injectable()
export class AdminGuard implements CanActivate {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase) {}

  async canActivate(ctx: ExecutionContext) {
    const req = ctx.switchToHttp().getRequest<Partial<AuthenticatedRequest>>();
    // AuthGuard skips public routes, so they have no user.
    if (!req.user)
      throw new Error('AdminGuard cannot be used on a public route');

    // Read from the database, not the token, so a role change works immediately.
    const [user] = await this.db
      .select({ role: users.role })
      .from(users)
      .where(eq(users.id, req.user.id));

    if (user?.role !== 'admin') {
      throw new ForbiddenException('Only admins can do this');
    }
    return true;
  }
}

import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { AuthenticatedRequest } from '../guards/jwt-auth.guard.js';

export const UserId = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext) => {
    const req = ctx.switchToHttp().getRequest<Partial<AuthenticatedRequest>>();
    if (!req.user)
      throw new Error('@UserId() cannot be used on a public route');
    return req.user.id;
  },
);

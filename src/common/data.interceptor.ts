import {
  Injectable,
  StreamableFile,
  type CallHandler,
  type ExecutionContext,
  type NestInterceptor,
} from '@nestjs/common';
import { map } from 'rxjs';

@Injectable()
export class DataInterceptor implements NestInterceptor {
  intercept(_context: ExecutionContext, next: CallHandler) {
    return next.handle().pipe(
      // Files are sent as they are, not as JSON.
      map((data: unknown) =>
        data instanceof StreamableFile ? data : { data },
      ),
    );
  }
}

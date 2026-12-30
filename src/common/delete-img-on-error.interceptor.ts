import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { InjectDisk, StorageDisk, type StoredUpload } from '@nestjs/storage';
import { catchError } from 'rxjs';

@Injectable()
export class DeleteImageOnErrorInterceptor implements NestInterceptor {
  private readonly logger = new Logger(DeleteImageOnErrorInterceptor.name);
  constructor(@InjectDisk('images') private readonly images: StorageDisk) {}

  intercept(ctx: ExecutionContext, next: CallHandler) {
    const req = ctx.switchToHttp().getRequest<{ file?: StoredUpload }>();

    return next.handle().pipe(
      catchError(async (e: unknown) => {
        if (req.file) {
          try {
            await this.images.delete(req.file.key);
          } catch (e) {
            this.logger.error(`Could not delete image ${req.file.key}`, e);
          }
        }
        throw e;
      }),
    );
  }
}

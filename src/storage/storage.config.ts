import { ConfigService } from '@nestjs/config';
import { LocalDisk, S3Disk, StorageModuleOptions } from '@nestjs/storage';

export function createStorageOptions(cfg: ConfigService): StorageModuleOptions {
  const publicUrl = cfg.getOrThrow('IMAGES_URL');

  const images =
    cfg.get('STORAGE_DRIVER') === 's3'
      ? new S3Disk({
          endpoint: cfg.get<string>('S3_ENDPOINT'),
          region: cfg.getOrThrow<string>('S3_REGION'),
          bucket: cfg.getOrThrow<string>('S3_BUCKET'),
          publicUrl,
        })
      : new LocalDisk({ root: 'storage/images', publicUrl });

  return { default: 'images', disks: { images } };
}

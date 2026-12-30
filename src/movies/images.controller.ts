import { Controller, Get, Header, Param, Req, Res } from '@nestjs/common';
import { InjectDisk, serveFile, StorageDisk } from '@nestjs/storage';
import type { Request, Response } from 'express';
import { Public } from '../decorators/public.decorator.js';

/** Serves local images in development. In production, `IMAGES_URL` points to the bucket. */
@Controller('images')
export class ImagesController {
  constructor(@InjectDisk('images') private readonly images: StorageDisk) {}

  @Public()
  @Get(':file')
  // Lets a frontend on another origin show the images.
  @Header('Cross-Origin-Resource-Policy', 'cross-origin')
  serve(
    @Param('file') file: string,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return serveFile(this.images, file, { req, res, disposition: 'inline' });
  }
}

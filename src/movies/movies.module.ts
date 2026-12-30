import { Module } from '@nestjs/common';
import { MoviesService } from './movies.service.js';
import { ImagesController } from './images.controller.js';
import { MoviesController } from './movies.controller.js';

@Module({
  controllers: [MoviesController, ImagesController],
  providers: [MoviesService],
})
export class MoviesModule {}

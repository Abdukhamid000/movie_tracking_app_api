import { Module } from '@nestjs/common';
import { DirectorsService } from './directors.service.js';
import { DirectorsController } from './directors.controller.js';

@Module({
  controllers: [DirectorsController],
  providers: [DirectorsService],
})
export class DirectorsModule {}

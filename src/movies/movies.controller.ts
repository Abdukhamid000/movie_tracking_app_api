import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { Public } from '../decorators/public.decorator.js';
import { AdminGuard } from '../guards/admin.guard.js';
import {
  createMovieSchema,
  type CreateMovieDto,
} from './dto/create-movie.dto.js';
import {
  moviesQuerySchema,
  type MoviesQueryDto,
} from './dto/movies-query.dto.js';
import type { UpdateMovieDto } from './dto/update-movie.dto.js';
import { MoviesService } from './movies.service.js';

@Controller('movies')
export class MoviesController {
  constructor(private readonly moviesService: MoviesService) {}

  @UseGuards(AdminGuard)
  @Post()
  create(@Body({ schema: createMovieSchema }) createMovieDto: CreateMovieDto) {
    return this.moviesService.create(createMovieDto);
  }

  @Public()
  @Get()
  findAll(@Query({ schema: moviesQuerySchema }) { title }: MoviesQueryDto) {
    return this.moviesService.findAll(title);
  }

  @Public()
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.moviesService.findOne(+id);
  }

  @UseGuards(AdminGuard)
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateMovieDto: UpdateMovieDto) {
    return this.moviesService.update(+id, updateMovieDto);
  }

  @UseGuards(AdminGuard)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.moviesService.remove(+id);
  }
}

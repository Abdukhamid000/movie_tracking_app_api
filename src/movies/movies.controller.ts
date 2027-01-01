import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { uploadToDisk, type StoredUpload } from '@nestjs/storage';
import { ApiBody, ApiConsumes } from '@nestjs/swagger';
import { DeleteImageOnErrorInterceptor } from '../common/delete-img-on-error.interceptor.js';
import { SchemaPipe } from '../common/schema.pipe.js';
import { Public } from '../decorators/public.decorator.js';
import { AdminGuard } from '../guards/admin.guard.js';
import {
  createMovieFormSchema,
  createMovieSchema,
  type CreateMovieDto,
} from './dto/create-movie.dto.js';
import {
  moviesQuerySchema,
  type MoviesQueryDto,
} from './dto/movies-query.dto.js';
import type { UpdateMovieDto } from './dto/update-movie.dto.js';
import { MoviesService } from './movies.service.js';

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MiB

@Controller('movies')
export class MoviesController {
  constructor(private readonly moviesService: MoviesService) {}

  @UseGuards(AdminGuard)
  @Post()
  @ApiConsumes('multipart/form-data')
  @ApiBody({ schema: createMovieFormSchema })
  @UseInterceptors(
    FileInterceptor('image', {
      storage: uploadToDisk({ disk: 'images', contentTypes: IMAGE_TYPES }),
      limits: { fileSize: MAX_IMAGE_SIZE, files: 1 },
    }),
    DeleteImageOnErrorInterceptor,
  )
  create(
    @Body(new SchemaPipe(createMovieSchema)) createMovieDto: CreateMovieDto,
    @UploadedFile() image: StoredUpload | undefined,
  ) {
    if (!image) throw new BadRequestException('Image is required');
    return this.moviesService.create(createMovieDto, image.key);
  }

  @Public()
  @Get()
  findAll(@Query({ schema: moviesQuerySchema }) { title }: MoviesQueryDto) {
    return this.moviesService.findAll(title);
  }

  @Public()
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.moviesService.findOne(id);
  }

  @Public()
  @Get(':id/reviews')
  findMovieReviews(@Param('id', ParseIntPipe) id: number) {
    return this.moviesService.findMovieReviews(id);
  }

  @UseGuards(AdminGuard)
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateMovieDto: UpdateMovieDto,
  ) {
    return this.moviesService.update(id, updateMovieDto);
  }

  @UseGuards(AdminGuard)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.moviesService.remove(id);
  }
}

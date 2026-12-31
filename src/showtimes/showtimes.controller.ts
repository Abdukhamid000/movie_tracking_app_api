import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { Public } from '../decorators/public.decorator.js';
import { AdminGuard } from '../guards/admin.guard.js';
import {
  createShowtimeSchema,
  type CreateShowtimeDto,
} from './dto/create-showtime.dto.js';
import {
  showtimesQuerySchema,
  type ShowtimesQueryDto,
} from './dto/showtimes-query.dto.js';
import type { UpdateShowtimeDto } from './dto/update-showtime.dto.js';
import { ShowtimesService } from './showtimes.service.js';

@Controller('showtimes')
export class ShowtimesController {
  constructor(private readonly showtimesService: ShowtimesService) {}

  @UseGuards(AdminGuard)
  @Post()
  create(
    @Body({ schema: createShowtimeSchema })
    createShowtimeDto: CreateShowtimeDto,
  ) {
    return this.showtimesService.create(createShowtimeDto);
  }

  @Public()
  @Get()
  findAll(
    @Query({ schema: showtimesQuerySchema }) { movieId }: ShowtimesQueryDto,
  ) {
    return this.showtimesService.findUpcoming(movieId);
  }

  @Public()
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.showtimesService.findOne(+id);
  }

  @Public()
  @Get(':id/seats')
  findSeats(@Param('id', ParseIntPipe) id: number) {
    return this.showtimesService.findAllSeats(id);
  }

  @UseGuards(AdminGuard)
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateShowtimeDto: UpdateShowtimeDto,
  ) {
    return this.showtimesService.update(+id, updateShowtimeDto);
  }

  @UseGuards(AdminGuard)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.showtimesService.remove(+id);
  }
}

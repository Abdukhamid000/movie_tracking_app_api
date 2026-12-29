import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { Public } from '../decorators/public.decorator.js';
import { AdminGuard } from '../guards/admin.guard.js';
import {
  createShowtimeSchema,
  type CreateShowtimeDto,
} from './dto/create-showtime.dto.js';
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
  findAll() {
    return this.showtimesService.findAll();
  }

  @Public()
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.showtimesService.findOne(+id);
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

import { Body, Controller, Param, ParseIntPipe, Post } from '@nestjs/common';
import { createHallSchema, type CreateHallDto } from './dto/create-hall.dto.js';
import { createSeatSchema, type CreateSeatDto } from './dto/create-seat.dto.js';
import { HallsService } from './halls.service.js';

@Controller('halls')
export class HallsController {
  constructor(private readonly hallsService: HallsService) {}

  @Post()
  create(@Body({ schema: createHallSchema }) createHallDto: CreateHallDto) {
    return this.hallsService.create(createHallDto);
  }

  @Post(':id/seats')
  createSeat(
    @Param('id', ParseIntPipe) hallId: number,
    @Body({ schema: createSeatSchema }) createSeatDto: CreateSeatDto,
  ) {
    return this.hallsService.createSeat(hallId, createSeatDto);
  }
}

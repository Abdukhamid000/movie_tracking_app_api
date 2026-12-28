import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import {
  paginationSchema,
  type PaginationDto,
} from '../common/pagination.dto.js';
import { AdminGuard } from '../guards/admin.guard.js';
import { BookingsService } from './bookings.service.js';

@UseGuards(AdminGuard)
@Controller('admin/bookings')
export class AdminBookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Get()
  findAll(@Query({ schema: paginationSchema }) pagination: PaginationDto) {
    return this.bookingsService.findAllForAdmin(pagination);
  }
}

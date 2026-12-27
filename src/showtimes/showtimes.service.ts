import { Injectable } from '@nestjs/common';
import type { CreateShowtimeDto } from './dto/create-showtime.dto.js';
import type { UpdateShowtimeDto } from './dto/update-showtime.dto.js';

@Injectable()
export class ShowtimesService {
  create(createShowtimeDto: CreateShowtimeDto) {
    return 'This action adds a new showtime';
  }

  findAll() {
    return `This action returns all showtimes`;
  }

  findOne(id: number) {
    return `This action returns a #${id} showtime`;
  }

  update(id: number, updateShowtimeDto: UpdateShowtimeDto) {
    return `This action updates a #${id} showtime`;
  }

  remove(id: number) {
    return `This action removes a #${id} showtime`;
  }
}

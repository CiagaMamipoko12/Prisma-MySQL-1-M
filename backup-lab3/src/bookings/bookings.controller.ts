
import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ParseIntPipe,
} from '@nestjs/common';

import { BookingsService } from './bookings.service.js';

import {
  CreateBookingSchema,
  UpdateBookingSchema,
  BookingQuerySchema,
  type CreateBookingDto,
  type UpdateBookingDto,
  type BookingQueryDto,
} from './schemas/booking.schema.js';

import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';

@Controller('v1/bookings')
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) { }

  // เพิ่มรายการจอง
  @Post()
  create(
    @Body(new ZodValidationPipe(CreateBookingSchema))
    createBookingDto: CreateBookingDto,
  ) {
    return this.bookingsService.create(createBookingDto);
  }

  // ค้นหาชื่อผู้จอง
  @Get('search')
  search(@Query('q') q: string) {
    return this.bookingsService.search(q || '');
  }

  // แสดงรายการจอง พร้อมกรองและแบ่งหน้า
  @Get()
  findAll(
    @Query(new ZodValidationPipe(BookingQuerySchema))
    query: BookingQueryDto,
  ) {
    return this.bookingsService.findAll(
      query.room,
      query.date,
      query.page,
      query.limit,
    );
  }

  // แสดงข้อมูลตาม ID
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.bookingsService.findOne(id);
  }

  // แก้ไขรายการจอง
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body(new ZodValidationPipe(UpdateBookingSchema))
    updateBookingDto: UpdateBookingDto,
  ) {
    return this.bookingsService.update(id, updateBookingDto);
  }

  // ลบรายการจอง
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.bookingsService.remove(id);
  }
}
